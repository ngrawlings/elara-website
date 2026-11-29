import "server-only";
import type { Lang } from "@/i18n/config";
import type { ForumUser } from "./auth";
import { categoryBySlug } from "./categories";
import { db } from "./db";

/** A member's posts and replies wait for an admin until this many of them have been approved. */
export const APPROVAL_THRESHOLD = 10;

export type PostStatus = "pending" | "published" | "rejected" | "removed";

export type TopicRow = {
  id: number;
  lang: Lang;
  has_poll: number;
  category: string;
  title: string;
  status: PostStatus;
  locked: number;
  solved_post_id: number | null;
  created_at: number;
  last_post_at: number;
  user_id: number;
  author: string;
  replies: number;
};

export type PostRow = {
  id: number;
  topic_id: number;
  user_id: number;
  author: string;
  author_role: "user" | "admin";
  body: string;
  is_opener: number;
  status: PostStatus;
  reject_reason: string | null;
  ai_assisted: number;
  created_at: number;
};

export const LIMITS = {
  username: { min: 3, max: 24, pattern: /^[A-Za-z0-9_-]+$/ },
  password: { min: 10, max: 200 },
  title: { min: 8, max: 140 },
  body: { min: 10, max: 20000 },
};

/* ---- members ---- */

/** Names nobody can register. "Elara" is the team's assistant account, created with scripts/forum-admin.mjs. */
const RESERVED = /^(elara|elara[-_]?team|elaracore|admin|administrator|moderator|mod|support|staff|system|root)$/i;
export const isReservedUsername = (name: string) => RESERVED.test(name);

export function approvedCount(userId: number): number {
  return (db().prepare("SELECT COUNT(*) n FROM posts WHERE user_id = ? AND status = 'published'").get(userId) as { n: number }).n;
}

/** Whether a new post by this user must wait for an admin. */
export function needsApproval(user: ForumUser): boolean {
  return user.role !== "admin" && approvedCount(user.id) < APPROVAL_THRESHOLD;
}

export function createUser(
  username: string,
  email: string,
  passwordHash: string,
  opts: { googleSub?: string; verified?: boolean } = {},
): number | "taken" {
  try {
    const now = Date.now();
    const r = db()
      .prepare("INSERT INTO users (username, email, password_hash, google_sub, email_verified_at, created_at) VALUES (?, ?, ?, ?, ?, ?)")
      .run(username, email, passwordHash, opts.googleSub ?? null, opts.verified ? now : null, now);
    return Number(r.lastInsertRowid);
  } catch (e) {
    if (String(e).includes("UNIQUE")) return "taken";
    throw e;
  }
}

export function userForLogin(login: string) {
  return db()
    .prepare("SELECT id, password_hash, status FROM users WHERE username = ? OR email = ?")
    .get(login, login) as { id: number; password_hash: string; status: string } | undefined;
}

/* ---- reading ---- */

const TOPIC_SELECT = `
  SELECT t.id, t.lang, EXISTS (SELECT 1 FROM polls pl WHERE pl.topic_id = t.id) AS has_poll, t.category, t.title, t.status, t.locked, t.solved_post_id, t.created_at, t.last_post_at,
         t.user_id, u.username AS author,
         (SELECT COUNT(*) FROM posts p WHERE p.topic_id = t.id AND p.is_opener = 0 AND p.status = 'published') AS replies
    FROM topics t JOIN users u ON u.id = t.user_id`;

export function listTopics(opts: { lang?: Lang; category?: string; q?: string; limit?: number; offset?: number }): TopicRow[] {
  const where = ["t.status = 'published'"];
  const args: (string | number)[] = [];
  if (opts.lang) {
    where.push("t.lang = ?");
    args.push(opts.lang);
  }
  if (opts.category) {
    where.push("t.category = ?");
    args.push(opts.category);
  }
  if (opts.q) {
    const like = `%${opts.q.replace(/[%_\\]/g, (c) => "\\" + c)}%`;
    where.push(
      `(t.title LIKE ? ESCAPE '\\' OR EXISTS (SELECT 1 FROM posts p WHERE p.topic_id = t.id AND p.status = 'published' AND p.body LIKE ? ESCAPE '\\'))`,
    );
    args.push(like, like);
  }
  args.push(opts.limit ?? 30, opts.offset ?? 0);
  return db()
    .prepare(`${TOPIC_SELECT} WHERE ${where.join(" AND ")} ORDER BY t.last_post_at DESC LIMIT ? OFFSET ?`)
    .all(...args) as TopicRow[];
}

export function categoryCounts(lang: Lang): Record<string, number> {
  const rows = db()
    .prepare("SELECT category, COUNT(*) n FROM topics WHERE status = 'published' AND lang = ? GROUP BY category")
    .all(lang) as { category: string; n: number }[];
  return Object.fromEntries(rows.map((r) => [r.category, r.n]));
}

/** A member's own topics that are not public yet (waiting or rejected). */
export function ownHiddenTopics(userId: number, lang: Lang): TopicRow[] {
  return db()
    .prepare(`${TOPIC_SELECT} WHERE t.user_id = ? AND t.lang = ? AND t.status IN ('pending','rejected') ORDER BY t.created_at DESC LIMIT 20`)
    .all(userId, lang) as TopicRow[];
}

const POST_SELECT = `
  SELECT p.id, p.topic_id, p.user_id, u.username AS author, u.role AS author_role, p.body, p.is_opener,
         p.status, p.reject_reason, p.ai_assisted, p.created_at
    FROM posts p JOIN users u ON u.id = p.user_id`;

/**
 * A topic and the posts this viewer may see: everything published, plus the viewer's own
 * waiting or rejected posts, plus everything for an admin. Null when the viewer may not see the topic.
 */
export function getThread(topicId: number, viewer: ForumUser | null): { topic: TopicRow; posts: PostRow[] } | null {
  const topic = db().prepare(`${TOPIC_SELECT} WHERE t.id = ?`).get(topicId) as TopicRow | undefined;
  if (!topic) return null;
  const admin = viewer?.role === "admin";
  const own = viewer?.id === topic.user_id;
  if (topic.status !== "published" && !admin && !(own && topic.status !== "removed")) return null;
  const posts = (db().prepare(`${POST_SELECT} WHERE p.topic_id = ? ORDER BY p.is_opener DESC, p.created_at, p.id`).all(topicId) as PostRow[]).filter(
    (p) => p.status === "published" || admin || (viewer?.id === p.user_id && p.status !== "removed"),
  );
  return { topic, posts };
}

/* ---- writing ---- */

export type NewPoll = { question: string; options: string[]; multi: boolean; closesAt: number | null };

export const POLL_LIMITS = { question: { min: 5, max: 200 }, option: { max: 120 }, options: { min: 2, max: 12 } };

/** Check a poll before it is created; returns null when it is fine. */
export function pollProblem(p: NewPoll): string | null {
  const q = POLL_LIMITS.question;
  if (p.question.length < q.min || p.question.length > q.max) return `question must be ${q.min}-${q.max} characters`;
  if (p.options.length < POLL_LIMITS.options.min || p.options.length > POLL_LIMITS.options.max) {
    return `a poll needs ${POLL_LIMITS.options.min}-${POLL_LIMITS.options.max} options`;
  }
  if (p.options.some((o) => !o || o.length > POLL_LIMITS.option.max)) return `options must be 1-${POLL_LIMITS.option.max} characters`;
  if (new Set(p.options.map((o) => o.toLowerCase())).size !== p.options.length) return "options must be different";
  if (p.closesAt !== null && p.closesAt <= Date.now()) return "the closing time must be in the future";
  return null;
}

/** Start a topic in one language's forum. Only admins may attach a poll. */
export function createTopic(user: ForumUser, lang: Lang, category: string, title: string, body: string, ai = false, poll?: NewPoll) {
  if (!categoryBySlug(category)) throw new Error("unknown category");
  if (poll && user.role !== "admin") throw new Error("only admins can create polls");
  const status: PostStatus = needsApproval(user) ? "pending" : "published";
  const now = Date.now();
  return db().transaction(() => {
    const t = db()
      .prepare("INSERT INTO topics (user_id, lang, category, title, status, created_at, last_post_at) VALUES (?, ?, ?, ?, ?, ?, ?)")
      .run(user.id, lang, category, title, status, now, now);
    const topicId = Number(t.lastInsertRowid);
    db()
      .prepare("INSERT INTO posts (topic_id, user_id, body, is_opener, status, ai_assisted, created_at) VALUES (?, ?, ?, 1, ?, ?, ?)")
      .run(topicId, user.id, body, status, ai ? 1 : 0, now);
    if (poll) {
      const pl = db()
        .prepare("INSERT INTO polls (topic_id, question, multi, closes_at) VALUES (?, ?, ?, ?)")
        .run(topicId, poll.question, poll.multi ? 1 : 0, poll.closesAt);
      const pollId = Number(pl.lastInsertRowid);
      const add = db().prepare("INSERT INTO poll_options (poll_id, label, position) VALUES (?, ?, ?)");
      poll.options.forEach((label, i) => add.run(pollId, label, i));
    }
    return { topicId, status };
  })();
}

/* ---- polls ---- */

export type PollView = {
  id: number;
  question: string;
  multi: boolean;
  closes_at: number | null;
  open: boolean;
  voters: number;
  options: { id: number; label: string; votes: number; mine: boolean }[];
};

export function getPoll(topicId: number, viewerId: number | null): PollView | null {
  const p = db().prepare("SELECT id, question, multi, closes_at, closed FROM polls WHERE topic_id = ?").get(topicId) as
    | { id: number; question: string; multi: number; closes_at: number | null; closed: number }
    | undefined;
  if (!p) return null;
  const options = db()
    .prepare(
      `SELECT o.id, o.label,
              (SELECT COUNT(*) FROM poll_votes v WHERE v.option_id = o.id) AS votes,
              EXISTS (SELECT 1 FROM poll_votes v WHERE v.option_id = o.id AND v.user_id = ?) AS mine
         FROM poll_options o WHERE o.poll_id = ? ORDER BY o.position`,
    )
    .all(viewerId ?? -1, p.id) as { id: number; label: string; votes: number; mine: number }[];
  const voters = (db().prepare("SELECT COUNT(DISTINCT user_id) n FROM poll_votes WHERE poll_id = ?").get(p.id) as { n: number }).n;
  return {
    id: p.id,
    question: p.question,
    multi: !!p.multi,
    closes_at: p.closes_at,
    open: !p.closed && (p.closes_at === null || p.closes_at > Date.now()),
    voters,
    options: options.map((o) => ({ ...o, mine: !!o.mine })),
  };
}

export type VoteResult = "ok" | "missing" | "closed" | "invalid";

/** Record a member's vote, replacing any earlier one. An empty choice withdraws the vote. */
export function vote(user: ForumUser, topicId: number, optionIds: number[]): VoteResult {
  const topic = db().prepare("SELECT status FROM topics WHERE id = ?").get(topicId) as { status: string } | undefined;
  if (!topic || topic.status !== "published") return "missing";
  const poll = getPoll(topicId, user.id);
  if (!poll) return "missing";
  if (!poll.open) return "closed";
  const valid = new Set(poll.options.map((o) => o.id));
  const chosen = [...new Set(optionIds)];
  if (chosen.some((id) => !valid.has(id)) || (!poll.multi && chosen.length > 1)) return "invalid";
  const now = Date.now();
  db().transaction(() => {
    db().prepare("DELETE FROM poll_votes WHERE poll_id = ? AND user_id = ?").run(poll.id, user.id);
    const add = db().prepare("INSERT INTO poll_votes (poll_id, option_id, user_id, created_at) VALUES (?, ?, ?, ?)");
    for (const id of chosen) add.run(poll.id, id, user.id, now);
  })();
  return "ok";
}

/** Close a poll now, or reopen it (reopening also drops a closing time that has already passed). */
export function setPollClosed(topicId: number, closed: boolean): boolean {
  return (
    db()
      .prepare("UPDATE polls SET closed = ?, closes_at = CASE WHEN ? = 0 AND closes_at <= ? THEN NULL ELSE closes_at END WHERE topic_id = ?")
      .run(closed ? 1 : 0, closed ? 1 : 0, Date.now(), topicId).changes > 0
  );
}

export type ReplyResult = { postId: number; status: PostStatus } | "closed" | "missing";

export function createReply(user: ForumUser, topicId: number, body: string, ai = false): ReplyResult {
  const topic = db().prepare("SELECT status, locked FROM topics WHERE id = ?").get(topicId) as { status: string; locked: number } | undefined;
  if (!topic || topic.status !== "published") return "missing";
  if (topic.locked && user.role !== "admin") return "closed";
  const status: PostStatus = needsApproval(user) ? "pending" : "published";
  const now = Date.now();
  return db().transaction(() => {
    const r = db()
      .prepare("INSERT INTO posts (topic_id, user_id, body, is_opener, status, ai_assisted, created_at) VALUES (?, ?, ?, 0, ?, ?, ?)")
      .run(topicId, user.id, body, status, ai ? 1 : 0, now);
    if (status === "published") db().prepare("UPDATE topics SET last_post_at = ? WHERE id = ?").run(now, topicId);
    return { postId: Number(r.lastInsertRowid), status };
  })();
}

export type ModerationResult = "ok" | "missing" | "not-pending" | "not-published";

/** Approve or reject a waiting post. Approving or rejecting a topic's opening post does the same to the topic. */
export function moderate(admin: ForumUser, postId: number, decision: "approve" | "reject", reason?: string): ModerationResult {
  const post = db().prepare("SELECT id, topic_id, is_opener, status FROM posts WHERE id = ?").get(postId) as
    | { id: number; topic_id: number; is_opener: number; status: string }
    | undefined;
  if (!post) return "missing";
  if (post.status !== "pending") return "not-pending";
  const status = decision === "approve" ? "published" : "rejected";
  const now = Date.now();
  db().transaction(() => {
    db()
      .prepare("UPDATE posts SET status = ?, reject_reason = ?, moderated_at = ?, moderated_by = ? WHERE id = ?")
      .run(status, decision === "reject" ? (reason || "").slice(0, 500) || null : null, now, admin.id, postId);
    if (post.is_opener) {
      db().prepare("UPDATE topics SET status = ?, last_post_at = ? WHERE id = ?").run(status, now, post.topic_id);
    } else if (status === "published") {
      db().prepare("UPDATE topics SET last_post_at = ? WHERE id = ?").run(now, post.topic_id);
    }
  })();
  return "ok";
}

/** Take down a published post (spam or abuse that got through). Removing an opening post removes the topic. */
export function removePost(admin: ForumUser, postId: number, reason?: string): ModerationResult {
  const post = db().prepare("SELECT topic_id, is_opener, status FROM posts WHERE id = ?").get(postId) as
    | { topic_id: number; is_opener: number; status: string }
    | undefined;
  if (!post) return "missing";
  if (post.status !== "published") return "not-published";
  db().transaction(() => {
    db()
      .prepare("UPDATE posts SET status = 'removed', reject_reason = ?, moderated_at = ?, moderated_by = ? WHERE id = ?")
      .run((reason || "").slice(0, 500) || null, Date.now(), admin.id, postId);
    if (post.is_opener) db().prepare("UPDATE topics SET status = 'removed' WHERE id = ?").run(post.topic_id);
    db().prepare("UPDATE topics SET solved_post_id = NULL WHERE solved_post_id = ?").run(postId);
  })();
  return "ok";
}

/** Mark a reply as the answer (topic author or admin), or clear it with postId null. */
export function setSolved(user: ForumUser, topicId: number, postId: number | null): "ok" | "forbidden" | "missing" {
  const topic = db().prepare("SELECT user_id FROM topics WHERE id = ? AND status = 'published'").get(topicId) as { user_id: number } | undefined;
  if (!topic) return "missing";
  if (user.role !== "admin" && user.id !== topic.user_id) return "forbidden";
  if (postId !== null) {
    const ok = db().prepare("SELECT 1 FROM posts WHERE id = ? AND topic_id = ? AND is_opener = 0 AND status = 'published'").get(postId, topicId);
    if (!ok) return "missing";
  }
  db().prepare("UPDATE topics SET solved_post_id = ? WHERE id = ?").run(postId, topicId);
  return "ok";
}

export function setLocked(topicId: number, locked: boolean): boolean {
  return db().prepare("UPDATE topics SET locked = ? WHERE id = ?").run(locked ? 1 : 0, topicId).changes > 0;
}

export function setUserStatus(username: string, status: "active" | "banned"): boolean {
  const r = db().prepare("UPDATE users SET status = ? WHERE username = ? AND role <> 'admin'").run(status, username);
  if (status === "banned") db().prepare("DELETE FROM sessions WHERE user_id IN (SELECT id FROM users WHERE username = ?)").run(username);
  return r.changes > 0;
}

/* ---- for moderators and the AI helper ---- */

export type QueueItem = PostRow & {
  topic_title: string;
  lang: Lang;
  category: string;
  author_email: string;
  author_joined: number;
  author_verified_at: number | null;
  author_google: number;
  author_approved: number;
  author_pending: number;
};

/** Everything waiting for approval, oldest first. */
export function moderationQueue(): QueueItem[] {
  return db()
    .prepare(
      `SELECT p.id, p.topic_id, p.user_id, u.username AS author, u.role AS author_role, p.body, p.is_opener, p.status,
              p.reject_reason, p.ai_assisted, p.created_at,
              t.title AS topic_title, t.category, t.lang, u.email AS author_email, u.created_at AS author_joined,
              u.email_verified_at AS author_verified_at, (u.google_sub IS NOT NULL) AS author_google,
              (SELECT COUNT(*) FROM posts x WHERE x.user_id = u.id AND x.status = 'published') AS author_approved,
              (SELECT COUNT(*) FROM posts x WHERE x.user_id = u.id AND x.status = 'pending') AS author_pending
         FROM posts p JOIN users u ON u.id = p.user_id JOIN topics t ON t.id = p.topic_id
        WHERE p.status = 'pending' AND t.status IN ('pending','published')
        ORDER BY p.created_at, p.id`,
    )
    .all() as QueueItem[];
}

/**
 * Published topics that are waiting on the Elara team: not solved, not locked, and the
 * latest published post is not by an admin. Oldest wait first.
 */
export function awaitingAnswer(lang?: Lang): (TopicRow & { last_author: string })[] {
  return db()
    .prepare(
      `SELECT * FROM (
         ${TOPIC_SELECT.replace("AS replies", `AS replies,
           (SELECT u2.username FROM posts p2 JOIN users u2 ON u2.id = p2.user_id
             WHERE p2.topic_id = t.id AND p2.status = 'published' ORDER BY p2.created_at DESC, p2.id DESC LIMIT 1) AS last_author,
           (SELECT u2.role FROM posts p2 JOIN users u2 ON u2.id = p2.user_id
             WHERE p2.topic_id = t.id AND p2.status = 'published' ORDER BY p2.created_at DESC, p2.id DESC LIMIT 1) AS last_role`)}
         WHERE t.status = 'published' AND t.solved_post_id IS NULL AND t.locked = 0
       ) WHERE last_role <> 'admin' AND (? IS NULL OR lang = ?) ORDER BY last_post_at`,
    )
    .all(lang ?? null, lang ?? null) as (TopicRow & { last_author: string })[];
}

export function forumStats() {
  const one = (sql: string) => (db().prepare(sql).get() as { n: number }).n;
  return {
    pending: one("SELECT COUNT(*) n FROM posts p JOIN topics t ON t.id = p.topic_id WHERE p.status = 'pending' AND t.status IN ('pending','published')"),
    topics: one("SELECT COUNT(*) n FROM topics WHERE status = 'published'"),
    members: one("SELECT COUNT(*) n FROM users"),
  };
}

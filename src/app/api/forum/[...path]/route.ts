/*
 * The forum's admin API, for scripts/forum.mjs and AI helpers. Every call needs
 * "Authorization: Bearer <token>" with a token an admin created on the moderation page.
 *
 *   GET  /api/forum/stats
 *   GET  /api/forum/queue                     posts waiting for approval, oldest first
 *   POST /api/forum/posts/:id/approve
 *   POST /api/forum/posts/:id/reject          {"reason": "..."}   (shown to the author)
 *   POST /api/forum/posts/:id/remove          {"reason": "..."}   (take down a published post)
 *   GET  /api/forum/awaiting?lang=            open topics whose last post is not from the team
 *   GET  /api/forum/topics?lang=&q=&category= published topics
 *   GET  /api/forum/topics/:id                a whole thread, including waiting posts and any poll's results
 *   POST /api/forum/topics                    {"lang", "category", "title", "body",
 *                                              "poll": {"question", "options": [...], "multi", "closes_at": ISO or null}}
 *   POST /api/forum/topics/:id/reply          {"body": "markdown", "ai_assisted": true}
 *   POST /api/forum/topics/:id/solve          {"post_id": 123}  or {"post_id": null}
 *   POST /api/forum/topics/:id/lock           {"locked": true}
 *   POST /api/forum/topics/:id/poll           {"closed": true}    close or reopen its poll
 *
 * Each language (en, es, de) has its own forum; every topic carries its "lang".
 *   POST /api/forum/users/:username/ban | /unban
 */
import { isLang, lp, type Lang } from "@/i18n/config";
import { adminForApiToken, type ForumUser } from "@/lib/forum/auth";
import { CATEGORIES } from "@/lib/forum/categories";
import {
  APPROVAL_THRESHOLD,
  LIMITS,
  awaitingAnswer,
  createReply,
  createTopic,
  getPoll,
  pollProblem,
  setPollClosed,
  type NewPoll,
  forumStats,
  getThread,
  listTopics,
  moderate,
  moderationQueue,
  removePost,
  setLocked,
  setSolved,
  setUserStatus,
} from "@/lib/forum/store";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ path: string[] }> };

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data, null, 2), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
const fail = (status: number, error: string) => json({ error }, status);

const SITE = "https://elaracore.eu";
const topicUrl = (lang: Lang, id: number) => `${SITE}${lp(lang, `/elara-os/community/t/${id}`)}`;
const langParam = (v: string | null | undefined): Lang | undefined => (v && isLang(v) ? v : undefined);

function auth(req: Request): ForumUser | null {
  return adminForApiToken(req.headers.get("authorization"));
}

async function body(req: Request): Promise<Record<string, unknown>> {
  try {
    const b = await req.json();
    return b && typeof b === "object" ? b : {};
  } catch {
    return {};
  }
}

const num = (s: string | undefined) => {
  const n = Number(s);
  return Number.isSafeInteger(n) && n > 0 ? n : null;
};

export async function GET(req: Request, { params }: Ctx) {
  const admin = auth(req);
  if (!admin) return fail(401, "missing or invalid admin token");
  const [a, b] = (await params).path;
  const url = new URL(req.url);

  if (a === "stats" && !b) return json({ ...forumStats(), approval_threshold: APPROVAL_THRESHOLD, categories: CATEGORIES.map((c) => c.slug) });

  if (a === "queue" && !b) {
    return json(
      moderationQueue().map((p) => ({
        post_id: p.id,
        kind: p.is_opener ? "new-topic" : "reply",
        topic_id: p.topic_id,
        topic_title: p.topic_title,
        lang: p.lang,
        category: p.category,
        author: p.author,
        author_email: p.author_email,
        author_email_verified: !!p.author_verified_at,
        author_signs_in_with_google: !!p.author_google,
        author_joined: new Date(p.author_joined).toISOString(),
        author_approved_posts: p.author_approved,
        author_pending_posts: p.author_pending,
        created_at: new Date(p.created_at).toISOString(),
        url: `${topicUrl(p.lang, p.topic_id)}#p${p.id}`,
        body: p.body,
      })),
    );
  }

  if (a === "awaiting" && !b) {
    return json(
      awaitingAnswer(langParam(url.searchParams.get("lang"))).map((t) => ({
        topic_id: t.id,
        lang: t.lang,
        title: t.title,
        category: t.category,
        author: t.author,
        replies: t.replies,
        last_post_by: t.last_author,
        last_post_at: new Date(t.last_post_at).toISOString(),
        url: topicUrl(t.lang, t.id),
      })),
    );
  }

  if (a === "topics" && !b) {
    const q = url.searchParams.get("q")?.slice(0, 100) || undefined;
    const category = url.searchParams.get("category") || undefined;
    return json(
      listTopics({ lang: langParam(url.searchParams.get("lang")), q, category, limit: 100 }).map((t) => ({
        topic_id: t.id,
        lang: t.lang,
        poll: !!t.has_poll,
        title: t.title,
        category: t.category,
        author: t.author,
        replies: t.replies,
        solved: !!t.solved_post_id,
        locked: !!t.locked,
        last_post_at: new Date(t.last_post_at).toISOString(),
        url: topicUrl(t.lang, t.id),
      })),
    );
  }

  if (a === "topics" && b) {
    const id = num(b);
    const thread = id ? getThread(id, admin) : null;
    if (!thread) return fail(404, "no such topic");
    const { topic, posts } = thread;
    const poll = getPoll(topic.id, null);
    return json({
      topic_id: topic.id,
      lang: topic.lang,
      title: topic.title,
      category: topic.category,
      status: topic.status,
      locked: !!topic.locked,
      solved_post_id: topic.solved_post_id,
      url: topicUrl(topic.lang, topic.id),
      poll: poll && {
        question: poll.question,
        multi: poll.multi,
        open: poll.open,
        closes_at: poll.closes_at ? new Date(poll.closes_at).toISOString() : null,
        voters: poll.voters,
        options: poll.options.map((o) => ({ option_id: o.id, label: o.label, votes: o.votes })),
      },
      posts: posts.map((p) => ({
        post_id: p.id,
        author: p.author,
        author_is_team: p.author_role === "admin",
        opening_post: !!p.is_opener,
        status: p.status,
        ai_assisted: !!p.ai_assisted,
        created_at: new Date(p.created_at).toISOString(),
        body: p.body,
      })),
    });
  }

  return fail(404, "unknown endpoint");
}

export async function POST(req: Request, { params }: Ctx) {
  const admin = auth(req);
  if (!admin) return fail(401, "missing or invalid admin token");
  const [a, b, c] = (await params).path;
  const data = await body(req);
  const reason = typeof data.reason === "string" ? data.reason : undefined;
  const text = (k: string) => (typeof data[k] === "string" ? (data[k] as string).trim() : "");

  if (a === "topics" && !b) {
    const lang = langParam(text("lang"));
    if (!lang) return fail(400, "lang must be en, es or de");
    const title = text("title");
    if (title.length < LIMITS.title.min || title.length > LIMITS.title.max) return fail(400, `title must be ${LIMITS.title.min}-${LIMITS.title.max} characters`);
    if (!CATEGORIES.some((c) => c.slug === text("category"))) return fail(400, `category must be one of ${CATEGORIES.map((c) => c.slug).join(", ")}`);
    const md = text("body");
    if (md.length < LIMITS.body.min || md.length > LIMITS.body.max) return fail(400, `body must be ${LIMITS.body.min}-${LIMITS.body.max} characters`);
    let poll: NewPoll | undefined;
    if (data.poll && typeof data.poll === "object") {
      const p = data.poll as Record<string, unknown>;
      const closes = typeof p.closes_at === "string" ? Date.parse(p.closes_at) : null;
      if (closes !== null && Number.isNaN(closes)) return fail(400, "poll.closes_at must be an ISO date or null");
      poll = {
        question: typeof p.question === "string" ? p.question.trim() : "",
        options: Array.isArray(p.options) ? p.options.map((o) => String(o).trim()) : [],
        multi: p.multi === true,
        closesAt: closes,
      };
      const problem = pollProblem(poll);
      if (problem) return fail(400, `poll: ${problem}`);
    }
    const r = createTopic(admin, lang, text("category"), title, md, data.ai_assisted === true, poll);
    return json({ ok: true, topic_id: r.topicId, status: r.status, url: topicUrl(lang, r.topicId) });
  }

  if (a === "posts" && num(b) && c) {
    const id = num(b)!;
    const r =
      c === "approve" ? moderate(admin, id, "approve") : c === "reject" ? moderate(admin, id, "reject", reason) : c === "remove" ? removePost(admin, id, reason) : null;
    if (r === null) return fail(404, "unknown endpoint");
    return r === "ok" ? json({ ok: true, post_id: id }) : fail(r === "missing" ? 404 : 409, r);
  }

  if (a === "topics" && num(b) && c) {
    const id = num(b)!;
    if (c === "reply") {
      const text = typeof data.body === "string" ? data.body.trim() : "";
      if (text.length < LIMITS.body.min || text.length > LIMITS.body.max) return fail(400, `body must be ${LIMITS.body.min}-${LIMITS.body.max} characters`);
      const r = createReply(admin, id, text, data.ai_assisted !== false);
      if (r === "missing" || r === "closed") return fail(r === "missing" ? 404 : 409, r === "missing" ? "topic is not published" : "topic is closed");
      const lang = getThread(id, admin)?.topic.lang ?? "en";
      return json({ ok: true, post_id: r.postId, status: r.status, url: `${topicUrl(lang, id)}#p${r.postId}` });
    }
    if (c === "solve") {
      const post = data.post_id === null ? null : Number(data.post_id);
      if (post !== null && !Number.isSafeInteger(post)) return fail(400, "post_id must be a number or null");
      const r = setSolved(admin, id, post);
      return r === "ok" ? json({ ok: true }) : fail(404, r);
    }
    if (c === "poll") {
      const closed = data.closed !== false;
      return setPollClosed(id, closed) ? json({ ok: true, closed }) : fail(404, "that topic has no poll");
    }
    if (c === "lock") {
      return setLocked(id, data.locked !== false) ? json({ ok: true, locked: data.locked !== false }) : fail(404, "no such topic");
    }
  }

  if (a === "users" && b && (c === "ban" || c === "unban")) {
    return setUserStatus(b, c === "ban" ? "banned" : "active") ? json({ ok: true }) : fail(404, "no such member (admins cannot be banned)");
  }

  return fail(404, "unknown endpoint");
}

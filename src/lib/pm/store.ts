import "server-only";
import { osContent } from "@/content/elara-os";
import type { ForumUser } from "@/lib/forum/auth";
import { db } from "@/lib/forum/db";
import {
  CLOSED_STATES,
  DEFAULT_STATE,
  PM_LIMITS,
  isOneOf,
  ITEM_TYPES,
  PRIORITIES,
  PROJECT_KINDS,
  statesFor,
  type ItemState,
  type ItemType,
  type Priority,
  type ProjectKind,
} from "./meta";

/*
 * The internal project tracker: projects (Elara OS core, toolchain, apps, ...) with bugs, features, tasks
 * and discussions, their comments and a history of every change. Only internal developers may call
 * anything here; pages, actions and the API check that before calling in.
 */

export type Project = {
  id: number;
  slug: string;
  name: string;
  kind: ProjectKind;
  summary: string;
  repo_path: string;
  status: "active" | "archived";
  created_at: number;
  updated_at: number;
};

export type ProjectWithCounts = Project & {
  bugs_open: number;
  features_planned: number;
  features_in_progress: number;
  features_done: number;
  tasks_open: number;
  discussions_open: number;
  last_activity: number | null;
};

export type Item = {
  id: number;
  project_id: number;
  project_slug: string;
  project_name: string;
  type: ItemType;
  title: string;
  body: string;
  state: ItemState;
  priority: Priority;
  assignee_id: number | null;
  assignee: string | null;
  created_by: number;
  author: string;
  created_at: number;
  updated_at: number;
  closed_at: number | null;
  comments: number;
};

export type Comment = { id: number; item_id: number; user_id: number; author: string; body: string; created_at: number };
export type ItemEvent = { id: number; item_id: number; user: string; kind: string; from_value: string | null; to_value: string | null; created_at: number };

/* ---- seed ---- */

const SEED: { slug: string; name: string; kind: ProjectKind; summary: string; repo_path: string }[] = [
  {
    slug: "elara-os-core",
    name: "Elara OS core",
    kind: "core",
    summary: "Kernels, authorities, the shell and window manager, the filesystem, networking, services and the installer.",
    repo_path: "elara-os/epa",
  },
  {
    slug: "e-cross-compiler",
    name: "E cross compiler",
    kind: "toolchain",
    summary: "The reference E compiler on the development host (e2epa, e2epabin, epa_builder) and the standard library. Known rough edges: E_ROUGH_EDGES.md in the elara.cpp root.",
    repo_path: "libElaraParallelAssembly/e",
  },
  {
    slug: "e-native-compiler",
    name: "E native compiler",
    kind: "toolchain",
    summary: "The E compiler written in E that ships with Elara OS as e2epa and e2epabin, so programs can be built on the system itself.",
    repo_path: "libElaraParallelAssembly/e/stdlib/dev/compiler",
  },
];

let seeded = false;

/** Create the starting projects once: the core, both compilers and every app the website describes. */
function ensureSeed() {
  if (seeded) return;
  seeded = true;
  const d = db();
  const have = (d.prepare("SELECT COUNT(*) n FROM pm_projects").get() as { n: number }).n;
  if (have > 0) return;
  const now = Date.now();
  const add = d.prepare(
    "INSERT OR IGNORE INTO pm_projects (slug, name, kind, summary, repo_path, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
  );
  d.transaction(() => {
    for (const p of SEED) add.run(p.slug, p.name, p.kind, p.summary, p.repo_path, now, now);
    for (const a of osContent("en").apps) add.run(`app-${a.slug}`, a.name, "app", a.tagline, "", now, now);
  })();
}

/* ---- projects ---- */

const COUNTS = `
  (SELECT COUNT(*) FROM pm_items i WHERE i.project_id = p.id AND i.type = 'bug' AND i.state NOT IN ('done','wont_do')) AS bugs_open,
  (SELECT COUNT(*) FROM pm_items i WHERE i.project_id = p.id AND i.type = 'feature' AND i.state IN ('planned','blocked')) AS features_planned,
  (SELECT COUNT(*) FROM pm_items i WHERE i.project_id = p.id AND i.type = 'feature' AND i.state = 'in_progress') AS features_in_progress,
  (SELECT COUNT(*) FROM pm_items i WHERE i.project_id = p.id AND i.type = 'feature' AND i.state = 'done') AS features_done,
  (SELECT COUNT(*) FROM pm_items i WHERE i.project_id = p.id AND i.type = 'task' AND i.state NOT IN ('done','wont_do')) AS tasks_open,
  (SELECT COUNT(*) FROM pm_items i WHERE i.project_id = p.id AND i.type = 'discussion' AND i.state NOT IN ('done','wont_do')) AS discussions_open,
  (SELECT MAX(i.updated_at) FROM pm_items i WHERE i.project_id = p.id) AS last_activity`;

export function listProjects(includeArchived = false): ProjectWithCounts[] {
  ensureSeed();
  return db()
    .prepare(`SELECT p.*, ${COUNTS} FROM pm_projects p ${includeArchived ? "" : "WHERE p.status = 'active'"} ORDER BY p.name COLLATE NOCASE`)
    .all() as ProjectWithCounts[];
}

export function getProject(slug: string): ProjectWithCounts | null {
  ensureSeed();
  return (db().prepare(`SELECT p.*, ${COUNTS} FROM pm_projects p WHERE p.slug = ?`).get(slug) as ProjectWithCounts | undefined) ?? null;
}

export type ProjectInput = { slug?: string; name?: string; kind?: string; summary?: string; repo_path?: string; status?: string };

/** Check project fields; returns an error message or null. */
export function projectProblem(p: ProjectInput, creating: boolean): string | null {
  if (creating || p.slug !== undefined) {
    if (!p.slug || !PM_LIMITS.slug.test(p.slug)) return "slug: 2-48 lowercase letters, digits and -";
  }
  if (creating || p.name !== undefined) {
    const n = (p.name ?? "").trim();
    if (n.length < PM_LIMITS.name.min || n.length > PM_LIMITS.name.max) return `name: ${PM_LIMITS.name.min}-${PM_LIMITS.name.max} characters`;
  }
  if ((creating || p.kind !== undefined) && !isOneOf(PROJECT_KINDS, p.kind)) return `kind: one of ${PROJECT_KINDS.join(", ")}`;
  if (p.status !== undefined && p.status !== "active" && p.status !== "archived") return "status: active or archived";
  if ((p.summary ?? "").length > 2000) return "summary: at most 2000 characters";
  if ((p.repo_path ?? "").length > 200) return "repo_path: at most 200 characters";
  return null;
}

export function createProject(p: ProjectInput): Project | "taken" {
  ensureSeed();
  const now = Date.now();
  try {
    db()
      .prepare("INSERT INTO pm_projects (slug, name, kind, summary, repo_path, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)")
      .run(p.slug, p.name!.trim(), p.kind, (p.summary ?? "").trim(), (p.repo_path ?? "").trim(), now, now);
  } catch (e) {
    if (String(e).includes("UNIQUE")) return "taken";
    throw e;
  }
  return getProject(p.slug!)!;
}

export function updateProject(slug: string, p: ProjectInput): Project | null {
  const cur = getProject(slug);
  if (!cur) return null;
  db()
    .prepare("UPDATE pm_projects SET name = ?, kind = ?, summary = ?, repo_path = ?, status = ?, updated_at = ? WHERE id = ?")
    .run(
      p.name?.trim() ?? cur.name,
      p.kind ?? cur.kind,
      p.summary?.trim() ?? cur.summary,
      p.repo_path?.trim() ?? cur.repo_path,
      p.status ?? cur.status,
      Date.now(),
      cur.id,
    );
  return getProject(slug);
}

/* ---- people ---- */

export function internalUsers(): { id: number; username: string }[] {
  return db().prepare("SELECT id, username FROM users WHERE is_internal = 1 AND status = 'active' ORDER BY username COLLATE NOCASE").all() as {
    id: number;
    username: string;
  }[];
}

/** An internal developer by username (case-insensitive), or null. "" and "none" mean unassigned. */
export function internalUserByName(name: string): { id: number; username: string } | null | "none" {
  if (!name || name.toLowerCase() === "none") return "none";
  return (
    (db().prepare("SELECT id, username FROM users WHERE username = ? AND is_internal = 1 AND status = 'active'").get(name) as
      | { id: number; username: string }
      | undefined) ?? null
  );
}

/* ---- items ---- */

const ITEM_SELECT = `
  SELECT i.*, p.slug AS project_slug, p.name AS project_name, a.username AS assignee, c.username AS author,
         (SELECT COUNT(*) FROM pm_comments m WHERE m.item_id = i.id) AS comments
    FROM pm_items i
    JOIN pm_projects p ON p.id = i.project_id
    JOIN users c ON c.id = i.created_by
    LEFT JOIN users a ON a.id = i.assignee_id`;

export type ItemFilter = {
  project?: string;
  type?: string;
  /** "open" (default: not done or won't-do), "closed", "all", or one exact state. */
  state?: string;
  assignee?: number | "none";
  q?: string;
  limit?: number;
};

export function listItems(f: ItemFilter): Item[] {
  ensureSeed();
  const where: string[] = [];
  const args: (string | number)[] = [];
  if (f.project) {
    where.push("p.slug = ?");
    args.push(f.project);
  }
  if (f.type && isOneOf(ITEM_TYPES, f.type)) {
    where.push("i.type = ?");
    args.push(f.type);
  }
  const state = f.state ?? "open";
  if (state === "open") where.push("i.state NOT IN ('done','wont_do')");
  else if (state === "closed") where.push("i.state IN ('done','wont_do')");
  else if (state !== "all") {
    where.push("i.state = ?");
    args.push(state);
  }
  if (f.assignee === "none") where.push("i.assignee_id IS NULL");
  else if (typeof f.assignee === "number") {
    where.push("i.assignee_id = ?");
    args.push(f.assignee);
  }
  if (f.q) {
    const like = `%${f.q.replace(/[%_\\]/g, (c) => "\\" + c)}%`;
    where.push("(i.title LIKE ? ESCAPE '\\' OR i.body LIKE ? ESCAPE '\\')");
    args.push(like, like);
  }
  args.push(Math.min(f.limit ?? 200, 500));
  return db()
    .prepare(
      `${ITEM_SELECT} ${where.length ? "WHERE " + where.join(" AND ") : ""}
       ORDER BY CASE i.priority WHEN 'critical' THEN 0 WHEN 'high' THEN 1 WHEN 'normal' THEN 2 ELSE 3 END, i.updated_at DESC
       LIMIT ?`,
    )
    .all(...args) as Item[];
}

export function recentItems(limit = 15): Item[] {
  ensureSeed();
  return db().prepare(`${ITEM_SELECT} ORDER BY i.updated_at DESC LIMIT ?`).all(limit) as Item[];
}

export function getItem(id: number): { item: Item; comments: Comment[]; events: ItemEvent[] } | null {
  const item = db().prepare(`${ITEM_SELECT} WHERE i.id = ?`).get(id) as Item | undefined;
  if (!item) return null;
  const comments = db()
    .prepare("SELECT m.id, m.item_id, m.user_id, u.username AS author, m.body, m.created_at FROM pm_comments m JOIN users u ON u.id = m.user_id WHERE m.item_id = ? ORDER BY m.created_at, m.id")
    .all(id) as Comment[];
  const events = db()
    .prepare("SELECT e.id, e.item_id, u.username AS user, e.kind, e.from_value, e.to_value, e.created_at FROM pm_events e JOIN users u ON u.id = e.user_id WHERE e.item_id = ? ORDER BY e.created_at, e.id")
    .all(id) as ItemEvent[];
  return { item, comments, events };
}

export type ItemInput = {
  type?: string;
  title?: string;
  body?: string;
  state?: string;
  priority?: string;
  /** Username, or "" / "none" for unassigned. */
  assignee?: string;
  /** Project slug, to move an item. */
  project?: string;
};

/** Check item fields for a create (all required ones) or an update (only those given). Returns an error or null. */
export function itemProblem(input: ItemInput, current?: { type: ItemType }): string | null {
  const type = (input.type ?? current?.type) as ItemType | undefined;
  if (!isOneOf(ITEM_TYPES, type)) return `type: one of ${ITEM_TYPES.join(", ")}`;
  if (!current || input.title !== undefined) {
    const t = (input.title ?? "").trim();
    if (t.length < PM_LIMITS.title.min || t.length > PM_LIMITS.title.max) return `title: ${PM_LIMITS.title.min}-${PM_LIMITS.title.max} characters`;
  }
  if ((input.body ?? "").length > PM_LIMITS.body.max) return `body: at most ${PM_LIMITS.body.max} characters`;
  if (input.state !== undefined && !statesFor(type).includes(input.state as ItemState)) {
    return `state: for a ${type}, one of ${statesFor(type).join(", ")}`;
  }
  if (input.priority !== undefined && !isOneOf(PRIORITIES, input.priority)) return `priority: one of ${PRIORITIES.join(", ")}`;
  if (input.assignee !== undefined && internalUserByName(input.assignee) === null) return `assignee: ${input.assignee} is not an internal developer`;
  if (input.project !== undefined && !getProject(input.project)) return `project: no project ${input.project}`;
  return null;
}

function logEvent(itemId: number, userId: number, kind: string, from: string | null, to: string | null, at: number) {
  db().prepare("INSERT INTO pm_events (item_id, user_id, kind, from_value, to_value, created_at) VALUES (?, ?, ?, ?, ?, ?)").run(itemId, userId, kind, from, to, at);
}

/** Create an item in a project. Call itemProblem first. */
export function createItem(user: ForumUser, projectSlug: string, input: ItemInput): number {
  const project = getProject(projectSlug)!;
  const type = input.type as ItemType;
  const state = (input.state as ItemState) ?? DEFAULT_STATE[type];
  const assignee = input.assignee !== undefined ? internalUserByName(input.assignee) : "none";
  const now = Date.now();
  return db().transaction(() => {
    const r = db()
      .prepare(
        `INSERT INTO pm_items (project_id, type, title, body, state, priority, assignee_id, created_by, created_at, updated_at, closed_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        project.id,
        type,
        input.title!.trim(),
        (input.body ?? "").trim(),
        state,
        (input.priority as Priority) ?? "normal",
        assignee && assignee !== "none" ? assignee.id : null,
        user.id,
        now,
        now,
        CLOSED_STATES.includes(state) ? now : null,
      );
    const id = Number(r.lastInsertRowid);
    logEvent(id, user.id, "created", null, state, now);
    return id;
  })();
}

/** Change an item, recording each change in its history. Call itemProblem first. Returns false if missing. */
export function updateItem(user: ForumUser, id: number, input: ItemInput): boolean {
  const cur = getItem(id)?.item;
  if (!cur) return false;
  const now = Date.now();
  const sets: string[] = [];
  const args: (string | number | null)[] = [];
  const change = (col: string, kind: string, from: string | null, to: string | null, value: string | number | null) => {
    if (from === to) return;
    sets.push(`${col} = ?`);
    args.push(value);
    logEvent(id, user.id, kind, from, to, now);
  };
  db().transaction(() => {
    const type = (input.type as ItemType) ?? cur.type;
    if (input.type !== undefined) change("type", "type", cur.type, type, type);
    let state = (input.state as ItemState) ?? cur.state;
    // A type change can leave the state outside the new type's set: fall back to its default.
    if (!statesFor(type).includes(state)) state = DEFAULT_STATE[type];
    if (state !== cur.state) {
      change("state", "state", cur.state, state, state);
      sets.push("closed_at = ?");
      args.push(CLOSED_STATES.includes(state) ? now : null);
    }
    if (input.priority !== undefined) change("priority", "priority", cur.priority, input.priority, input.priority);
    if (input.assignee !== undefined) {
      const a = internalUserByName(input.assignee);
      const next = a && a !== "none" ? a : null;
      change("assignee_id", "assignee", cur.assignee, next?.username ?? null, next?.id ?? null);
    }
    if (input.title !== undefined) change("title", "title", cur.title, input.title.trim(), input.title.trim());
    if (input.body !== undefined && input.body.trim() !== cur.body) change("body", "body", null, "edited", input.body.trim());
    if (input.project !== undefined && input.project !== cur.project_slug) {
      const p = getProject(input.project)!;
      change("project_id", "moved", cur.project_slug, p.slug, p.id);
    }
    if (sets.length) {
      sets.push("updated_at = ?");
      args.push(now, id);
      db().prepare(`UPDATE pm_items SET ${sets.join(", ")} WHERE id = ?`).run(...args);
    }
  })();
  return true;
}

export function addComment(user: ForumUser, itemId: number, body: string): number | null {
  if (!getItem(itemId)) return null;
  const now = Date.now();
  return db().transaction(() => {
    const r = db().prepare("INSERT INTO pm_comments (item_id, user_id, body, created_at) VALUES (?, ?, ?, ?)").run(itemId, user.id, body.trim(), now);
    db().prepare("UPDATE pm_items SET updated_at = ? WHERE id = ?").run(now, itemId);
    return Number(r.lastInsertRowid);
  })();
}

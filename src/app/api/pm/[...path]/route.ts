/*
 * The internal project tracker's API, for scripts/pm.mjs and the Elara account. Every call needs
 * "Authorization: Bearer <token>" for an internal developer's token; anything else gets 404, so the
 * API does not reveal itself.
 *
 *   GET  /api/pm/projects                       all projects with counts (?archived=1 to include archived)
 *   POST /api/pm/projects                       {"slug","name","kind","summary","repo_path"}
 *   GET  /api/pm/projects/:slug                 the project and its items (?type=&state=&assignee=)
 *   POST /api/pm/projects/:slug                 change {"name","kind","summary","repo_path","status"}
 *   POST /api/pm/projects/:slug/items           {"type","title","body","state","priority","assignee"}
 *   GET  /api/pm/items?q=&type=&state=&assignee=&project=   search across projects
 *   GET  /api/pm/items/:id                      an item with its comments and history
 *   POST /api/pm/items/:id                      change {"state","priority","assignee","type","title","body","project"}
 *   POST /api/pm/items/:id/comments             {"body"}
 *   GET  /api/pm/people                         internal developers (possible assignees)
 *
 * state filters: "open" (default), "closed", "all", or one state. assignee filters: a username, "none" or "me".
 */
import { internalForApiToken, type ForumUser } from "@/lib/forum/auth";
import { PM_LIMITS, PROJECT_KINDS, ITEM_TYPES, STATES, PRIORITIES } from "@/lib/pm/meta";
import {
  addComment,
  createItem,
  createProject,
  getItem,
  getProject,
  internalUserByName,
  internalUsers,
  itemProblem,
  listItems,
  listProjects,
  projectProblem,
  updateItem,
  updateProject,
  type Item,
  type ItemFilter,
  type ItemInput,
  type ProjectInput,
} from "@/lib/pm/store";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ path: string[] }> };

const SITE = "https://elaracore.eu";
const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data, null, 2), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
const fail = (status: number, error: string) => json({ error }, status);
const hidden = () => new Response("Not found", { status: 404 });
const iso = (ms: number | null) => (ms ? new Date(ms).toISOString() : null);

const itemOut = (i: Item) => ({
  id: i.id,
  project: i.project_slug,
  type: i.type,
  title: i.title,
  state: i.state,
  priority: i.priority,
  assignee: i.assignee,
  author: i.author,
  comments: i.comments,
  created_at: iso(i.created_at),
  updated_at: iso(i.updated_at),
  closed_at: iso(i.closed_at),
  url: `${SITE}/projects/${i.project_slug}/${i.id}`,
});

async function body(req: Request): Promise<Record<string, unknown>> {
  try {
    const b = await req.json();
    return b && typeof b === "object" ? b : {};
  } catch {
    return {};
  }
}

/** Only string fields that were actually sent. */
function pick<K extends string>(data: Record<string, unknown>, keys: readonly K[]): Partial<Record<K, string>> {
  const out: Partial<Record<K, string>> = {};
  for (const k of keys) {
    const v = data[k];
    if (typeof v === "string") out[k] = v;
    else if (v === null && k === "assignee") out[k] = "none";
  }
  return out;
}

function filterFrom(url: URL, user: ForumUser, project?: string): ItemFilter | string {
  const who = url.searchParams.get("assignee");
  let assignee: ItemFilter["assignee"];
  if (who === "me") assignee = user.id;
  else if (who === "none") assignee = "none";
  else if (who) {
    const u = internalUserByName(who);
    if (!u || u === "none") return `assignee: ${who} is not an internal developer`;
    assignee = u.id;
  }
  const state = url.searchParams.get("state") ?? "open";
  if (!["open", "closed", "all", ...STATES].includes(state)) return `state: open, closed, all or one of ${STATES.join(", ")}`;
  return {
    project: project ?? url.searchParams.get("project") ?? undefined,
    type: url.searchParams.get("type") ?? undefined,
    state,
    assignee,
    q: url.searchParams.get("q")?.slice(0, 100) || undefined,
    limit: Number(url.searchParams.get("limit")) || 200,
  };
}

export async function GET(req: Request, { params }: Ctx) {
  const user = internalForApiToken(req.headers.get("authorization"));
  if (!user) return hidden();
  const [a, b] = (await params).path;
  const url = new URL(req.url);

  if (a === "people" && !b) return json(internalUsers().map((u) => u.username));

  if (a === "projects" && !b) {
    return json({
      kinds: PROJECT_KINDS,
      projects: listProjects(url.searchParams.get("archived") === "1").map((p) => ({
        slug: p.slug,
        name: p.name,
        kind: p.kind,
        status: p.status,
        repo_path: p.repo_path,
        summary: p.summary,
        bugs_open: p.bugs_open,
        features: { planned: p.features_planned, in_progress: p.features_in_progress, implemented: p.features_done },
        tasks_open: p.tasks_open,
        discussions_open: p.discussions_open,
        last_activity: iso(p.last_activity),
        url: `${SITE}/projects/${p.slug}`,
      })),
    });
  }

  if (a === "projects" && b) {
    const p = getProject(b);
    if (!p) return fail(404, "no such project");
    const f = filterFrom(url, user, b);
    if (typeof f === "string") return fail(400, f);
    return json({ ...p, url: `${SITE}/projects/${p.slug}`, items: listItems(f).map(itemOut) });
  }

  if (a === "items" && !b) {
    const f = filterFrom(url, user);
    if (typeof f === "string") return fail(400, f);
    return json(listItems(f).map(itemOut));
  }

  if (a === "items" && b) {
    const found = getItem(Number(b));
    if (!found) return fail(404, "no such item");
    return json({
      ...itemOut(found.item),
      body: found.item.body,
      comments: found.comments.map((c) => ({ id: c.id, author: c.author, created_at: iso(c.created_at), body: c.body })),
      history: found.events.map((e) => ({ by: e.user, kind: e.kind, from: e.from_value, to: e.to_value, at: iso(e.created_at) })),
    });
  }

  return fail(404, "unknown endpoint");
}

export async function POST(req: Request, { params }: Ctx) {
  const user = internalForApiToken(req.headers.get("authorization"));
  if (!user) return hidden();
  const [a, b, c] = (await params).path;
  const data = await body(req);

  if (a === "projects" && !b) {
    const input: ProjectInput = pick(data, ["slug", "name", "kind", "summary", "repo_path"] as const);
    const problem = projectProblem(input, true);
    if (problem) return fail(400, problem);
    const p = createProject(input);
    if (p === "taken") return fail(409, `slug ${input.slug} is already used`);
    return json({ ok: true, slug: p.slug, url: `${SITE}/projects/${p.slug}` });
  }

  if (a === "projects" && b && !c) {
    const input: ProjectInput = pick(data, ["name", "kind", "summary", "repo_path", "status"] as const);
    const problem = projectProblem(input, false);
    if (problem) return fail(400, problem);
    return updateProject(b, input) ? json({ ok: true }) : fail(404, "no such project");
  }

  if (a === "projects" && b && c === "items") {
    if (!getProject(b)) return fail(404, "no such project");
    const input: ItemInput = pick(data, ["type", "title", "body", "state", "priority", "assignee"] as const);
    const problem = itemProblem(input);
    if (problem) return fail(400, problem + ` (types: ${ITEM_TYPES.join(", ")}; priorities: ${PRIORITIES.join(", ")})`);
    const id = createItem(user, b, input);
    return json({ ok: true, id, url: `${SITE}/projects/${b}/${id}` });
  }

  if (a === "items" && b && !c) {
    const id = Number(b);
    const cur = getItem(id)?.item;
    if (!cur) return fail(404, "no such item");
    const input: ItemInput = pick(data, ["type", "title", "body", "state", "priority", "assignee", "project"] as const);
    const problem = itemProblem(input, cur);
    if (problem) return fail(400, problem);
    updateItem(user, id, input);
    return json({ ok: true, item: itemOut(getItem(id)!.item) });
  }

  if (a === "items" && b && c === "comments") {
    const text = typeof data.body === "string" ? data.body.trim() : "";
    if (text.length < PM_LIMITS.comment.min || text.length > PM_LIMITS.comment.max) return fail(400, `body: 1-${PM_LIMITS.comment.max} characters`);
    const cid = addComment(user, Number(b), text);
    if (!cid) return fail(404, "no such item");
    const slug = getItem(Number(b))!.item.project_slug;
    return json({ ok: true, comment_id: cid, url: `${SITE}/projects/${slug}/${b}#c${cid}` });
  }

  return fail(404, "unknown endpoint");
}

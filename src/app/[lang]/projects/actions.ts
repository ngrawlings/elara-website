"use server";

import { redirect } from "next/navigation";
import { isLang, lp, type Lang } from "@/i18n/config";
import { rateLimit } from "@/lib/forum/auth";
import { requireInternal } from "@/lib/pm/access";
import { PM_LIMITS } from "@/lib/pm/meta";
import {
  addComment,
  createItem,
  createProject,
  getItem,
  itemProblem,
  projectProblem,
  updateItem,
  updateProject,
  type ItemInput,
} from "@/lib/pm/store";

export type PmState = { error?: string } | undefined;

const str = (f: FormData, k: string) => String(f.get(k) ?? "");
const opt = (f: FormData, k: string) => (f.has(k) ? str(f, k) : undefined);
const langOf = (f: FormData): Lang => {
  const l = str(f, "lang");
  return isLang(l) ? l : "en";
};

export async function createProjectAction(_: PmState, f: FormData): Promise<PmState> {
  await requireInternal();
  const input = { slug: str(f, "slug").trim().toLowerCase(), name: str(f, "name"), kind: str(f, "kind"), summary: str(f, "summary"), repo_path: str(f, "repo_path") };
  const problem = projectProblem(input, true);
  if (problem) return { error: problem };
  const p = createProject(input);
  if (p === "taken") return { error: `slug: ${input.slug} is already used` };
  redirect(lp(langOf(f), `/projects/${p.slug}`));
}

export async function updateProjectAction(_: PmState, f: FormData): Promise<PmState> {
  await requireInternal();
  const slug = str(f, "project");
  const input = { name: opt(f, "name"), kind: opt(f, "kind"), summary: opt(f, "summary"), repo_path: opt(f, "repo_path"), status: opt(f, "status") };
  const problem = projectProblem(input, false);
  if (problem) return { error: problem };
  if (!updateProject(slug, input)) return { error: "no such project" };
  redirect(lp(langOf(f), `/projects/${slug}`));
}

export async function createItemAction(_: PmState, f: FormData): Promise<PmState> {
  const user = await requireInternal();
  const slug = str(f, "project");
  const input: ItemInput = {
    type: str(f, "type"),
    title: str(f, "title"),
    body: str(f, "body"),
    priority: opt(f, "priority"),
    assignee: opt(f, "assignee"),
  };
  const problem = itemProblem(input) ?? (itemProblem({ ...input, project: slug }) ? "no such project" : null);
  if (problem) return { error: problem };
  if (!rateLimit(`pm-item:${user.id}`, 60, 10 * 60_000)) return { error: "too many new items; wait a few minutes" };
  const id = createItem(user, slug, input);
  redirect(lp(langOf(f), `/projects/${slug}/${id}`));
}

/** State, priority, assignee, type or project of an item. */
export async function updateItemAction(_: PmState, f: FormData): Promise<PmState> {
  const user = await requireInternal();
  const id = Number(str(f, "item"));
  const cur = getItem(id)?.item;
  if (!cur) return { error: "no such item" };
  const input: ItemInput = {
    type: opt(f, "type"),
    state: opt(f, "state"),
    priority: opt(f, "priority"),
    assignee: opt(f, "assignee"),
    project: opt(f, "move"),
  };
  // A type change may make the posted state invalid for the new type; updateItem then picks the default.
  if (input.type && input.type !== cur.type) delete input.state;
  const problem = itemProblem(input, cur);
  if (problem) return { error: problem };
  updateItem(user, id, input);
  const slug = input.project ?? cur.project_slug;
  redirect(lp(langOf(f), `/projects/${slug}/${id}`));
}

export async function editItemTextAction(_: PmState, f: FormData): Promise<PmState> {
  const user = await requireInternal();
  const id = Number(str(f, "item"));
  const cur = getItem(id)?.item;
  if (!cur) return { error: "no such item" };
  const input: ItemInput = { title: str(f, "title"), body: str(f, "body") };
  const problem = itemProblem(input, cur);
  if (problem) return { error: problem };
  updateItem(user, id, input);
  redirect(lp(langOf(f), `/projects/${cur.project_slug}/${id}`));
}

export async function commentAction(_: PmState, f: FormData): Promise<PmState> {
  const user = await requireInternal();
  const id = Number(str(f, "item"));
  const body = str(f, "body").trim();
  if (body.length < PM_LIMITS.comment.min || body.length > PM_LIMITS.comment.max) return { error: `comment: 1-${PM_LIMITS.comment.max} characters` };
  if (!rateLimit(`pm-comment:${user.id}`, 60, 10 * 60_000)) return { error: "too many comments; wait a few minutes" };
  const cid = addComment(user, id, body);
  if (!cid) return { error: "no such item" };
  const slug = getItem(id)!.item.project_slug;
  redirect(lp(langOf(f), `/projects/${slug}/${id}#c${cid}`));
}

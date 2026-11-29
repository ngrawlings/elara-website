import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Markdown } from "@/components/community/Markdown";
import { ActionForm } from "@/components/pm/ActionForm";
import { ItemList, PmBar } from "@/components/pm/PmUi";
import { getLang, lp } from "@/i18n/config";
import { requireInternal } from "@/lib/pm/access";
import { ITEM_TYPES, ITEM_TYPE_LABEL, PRIORITIES, PRIORITY_LABEL, PROJECT_KINDS, PROJECT_KIND_LABEL, isOneOf, statesFor, stateLabel } from "@/lib/pm/meta";
import { getProject, internalUsers, listItems } from "@/lib/pm/store";
import { createItemAction, updateProjectAction } from "../actions";

type Props = { params: Promise<{ lang: string; slug: string }>; searchParams: Promise<{ type?: string; state?: string; who?: string }> };

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  await requireInternal();
  const p = getProject((await params).slug);
  return { title: p?.name ?? "Project" };
}

export default async function ProjectPage({ params, searchParams }: Props) {
  const lang = await getLang(params);
  const user = await requireInternal();
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  const sp = await searchParams;
  const type = isOneOf(ITEM_TYPES, sp.type) ? sp.type : undefined;
  const state = sp.state ?? "open";
  const who = sp.who === "me" ? user.id : sp.who === "none" ? ("none" as const) : undefined;
  const items = listItems({ project: slug, type, state, assignee: who, limit: 500 });
  const people = internalUsers();

  const href = (change: Record<string, string | undefined>) => {
    const next = { type, state: state === "open" ? undefined : state, who: sp.who, ...change };
    const q = new URLSearchParams(Object.entries(next).filter(([, v]) => v) as [string, string][]).toString();
    return lp(lang, `/projects/${slug}${q ? `?${q}` : ""}`);
  };
  const chip = (label: string, active: boolean, to: string) => (
    <Link key={label} href={to} className={`pm-chip${active ? " is-active" : ""}`} aria-current={active ? "true" : undefined}>
      {label}
    </Link>
  );
  // The states worth offering as filters: those of the chosen type, or all of them.
  const stateChoices = type ? statesFor(type) : (["open", "planned", "in_progress", "blocked", "done", "wont_do"] as const);

  return (
    <>
      <div className="page-header pm-header">
        <p className="eyebrow">
          <Link href={lp(lang, "/projects")}>Projects</Link> · {PROJECT_KIND_LABEL[project.kind]}
          {project.status === "archived" ? " · Archived" : ""}
        </p>
        <h1 className="page-title">{project.name}</h1>
        {project.summary ? (
          <div className="page-lede pm-summary">
            <Markdown source={project.summary} />
          </div>
        ) : null}
        {project.repo_path ? (
          <p className="forum-note">
            Source: <code>elara.cpp/{project.repo_path}</code>
          </p>
        ) : null}
      </div>
      <PmBar lang={lang} username={user.username} />

      <div className="pm-stats">
        <span>
          <strong>{project.bugs_open}</strong> open bugs
        </span>
        <span>
          <strong>{project.features_planned}</strong> features planned
        </span>
        <span>
          <strong>{project.features_in_progress}</strong> in progress
        </span>
        <span>
          <strong>{project.features_done}</strong> implemented
        </span>
        <span>
          <strong>{project.tasks_open}</strong> open tasks
        </span>
        <span>
          <strong>{project.discussions_open}</strong> open discussions
        </span>
      </div>

      <nav className="pm-filters" aria-label="Filter items">
        <div>
          {chip("Everything", !type, href({ type: undefined, state: undefined }))}
          {ITEM_TYPES.map((t) => chip(`${ITEM_TYPE_LABEL[t]}s`, type === t, href({ type: t, state: undefined })))}
        </div>
        <div>
          {chip("Open", state === "open", href({ state: undefined }))}
          {stateChoices.map((s) => chip(type ? stateLabel(type, s) : s.replace("_", " ").replace("wont do", "won't do"), state === s, href({ state: s })))}
          {chip("Closed", state === "closed", href({ state: "closed" }))}
          {chip("All", state === "all", href({ state: "all" }))}
        </div>
        <div>
          {chip("Anyone", !sp.who, href({ who: undefined }))}
          {chip("Mine", sp.who === "me", href({ who: "me" }))}
          {chip("Unassigned", sp.who === "none", href({ who: "none" }))}
        </div>
      </nav>

      <ItemList lang={lang} items={items} empty="No items match these filters." />

      <section className="pm-section">
        <details className="pm-details" open={items.length === 0 && state === "open" && !type}>
          <summary>New item</summary>
          <ActionForm action={createItemAction} submit="Create item">
            <input type="hidden" name="lang" value={lang} />
            <input type="hidden" name="project" value={slug} />
            <div className="pm-form-row">
              <label className="forum-field">
                <span>Type</span>
                <select name="type" defaultValue={type ?? "bug"}>
                  {ITEM_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {ITEM_TYPE_LABEL[t]}
                    </option>
                  ))}
                </select>
              </label>
              <label className="forum-field">
                <span>Priority</span>
                <select name="priority" defaultValue="normal">
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {PRIORITY_LABEL[p]}
                    </option>
                  ))}
                </select>
              </label>
              <label className="forum-field">
                <span>Assignee</span>
                <select name="assignee" defaultValue="">
                  <option value="">Unassigned</option>
                  {people.map((u) => (
                    <option key={u.id} value={u.username}>
                      {u.username}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label className="forum-field">
              <span>Title</span>
              <input name="title" required minLength={3} maxLength={160} />
            </label>
            <label className="forum-field">
              <span>Description (Markdown; ```e for E code)</span>
              <textarea name="body" rows={8} maxLength={50000} />
            </label>
          </ActionForm>
        </details>
        <details className="pm-details">
          <summary>Edit project</summary>
          <ActionForm action={updateProjectAction} submit="Save project">
            <input type="hidden" name="lang" value={lang} />
            <input type="hidden" name="project" value={slug} />
            <label className="forum-field">
              <span>Name</span>
              <input name="name" required maxLength={80} defaultValue={project.name} />
            </label>
            <div className="pm-form-row">
              <label className="forum-field">
                <span>Kind</span>
                <select name="kind" defaultValue={project.kind}>
                  {PROJECT_KINDS.map((k) => (
                    <option key={k} value={k}>
                      {PROJECT_KIND_LABEL[k]}
                    </option>
                  ))}
                </select>
              </label>
              <label className="forum-field">
                <span>Status</span>
                <select name="status" defaultValue={project.status}>
                  <option value="active">Active</option>
                  <option value="archived">Archived</option>
                </select>
              </label>
            </div>
            <label className="forum-field">
              <span>Summary (Markdown)</span>
              <textarea name="summary" rows={3} maxLength={2000} defaultValue={project.summary} />
            </label>
            <label className="forum-field">
              <span>Path in the elara.cpp repository</span>
              <input name="repo_path" maxLength={200} defaultValue={project.repo_path} />
            </label>
          </ActionForm>
        </details>
      </section>
    </>
  );
}

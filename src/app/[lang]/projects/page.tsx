import Link from "next/link";
import { ActionForm } from "@/components/pm/ActionForm";
import { ItemList, PmBar } from "@/components/pm/PmUi";
import { PageHeader } from "@/components/os/PageHeader";
import { formatDate } from "@/app/[lang]/elara-os/community/copy";
import { getLang, lp } from "@/i18n/config";
import { requireInternal } from "@/lib/pm/access";
import { PROJECT_KINDS, PROJECT_KIND_LABEL } from "@/lib/pm/meta";
import { listItems, listProjects, recentItems } from "@/lib/pm/store";
import { createProjectAction } from "./actions";

type Props = { params: Promise<{ lang: string }>; searchParams: Promise<{ q?: string; archived?: string }> };

export const metadata = { title: "Projects" };

export default async function ProjectsHome({ params, searchParams }: Props) {
  const lang = await getLang(params);
  const user = await requireInternal();
  const sp = await searchParams;
  const q = String(sp.q ?? "").trim().slice(0, 100);
  const showArchived = sp.archived === "1";

  if (q) {
    return (
      <>
        <PageHeader eyebrow="Internal" title={`Search: ${q}`} />
        <PmBar lang={lang} username={user.username} q={q} />
        <ItemList lang={lang} items={listItems({ q, state: "all", limit: 200 })} showProject empty="No items match." />
      </>
    );
  }

  const projects = listProjects(showArchived);
  const mine = listItems({ assignee: user.id, limit: 50 });
  const recent = recentItems(12);

  return (
    <>
      <PageHeader
        eyebrow="Internal"
        title="Projects"
        lede="Every part of Elara with its bugs, features, tasks and discussions. Only internal developers can see this section."
      />
      <PmBar lang={lang} username={user.username} />

      <section className="pm-section">
        <h2>Assigned to you</h2>
        <ItemList lang={lang} items={mine} showProject empty="Nothing open is assigned to you." />
      </section>

      {PROJECT_KINDS.map((kind) => {
        const group = projects.filter((p) => p.kind === kind);
        if (!group.length) return null;
        return (
          <section key={kind} className="pm-section">
            <h2>{PROJECT_KIND_LABEL[kind]}</h2>
            <div className="pm-table" role="table" aria-label={PROJECT_KIND_LABEL[kind]}>
              <div className="pm-row pm-row--head" role="row">
                <span role="columnheader">Project</span>
                <span role="columnheader">Open bugs</span>
                <span role="columnheader">Features: planned · in progress · implemented</span>
                <span role="columnheader">Tasks · discussions</span>
                <span role="columnheader">Last activity</span>
              </div>
              {group.map((p) => (
                <Link key={p.id} href={lp(lang, `/projects/${p.slug}`)} className="pm-row" role="row">
                  <span role="cell" className="pm-row-name">
                    <strong>{p.name}</strong>
                    {p.status === "archived" ? <span className="pm-state pm-state--wont_do">Archived</span> : null}
                    <small>{p.summary}</small>
                  </span>
                  <span role="cell" data-label="Open bugs" className={p.bugs_open ? "pm-num pm-num--bugs" : "pm-num"}>
                    {p.bugs_open}
                  </span>
                  <span role="cell" data-label="Features" className="pm-num">
                    {p.features_planned} · {p.features_in_progress} · {p.features_done}
                  </span>
                  <span role="cell" data-label="Tasks · discussions" className="pm-num">
                    {p.tasks_open} · {p.discussions_open}
                  </span>
                  <span role="cell" data-label="Last activity" className="pm-when">
                    {p.last_activity ? formatDate("en", p.last_activity) : "—"}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        );
      })}
      <p className="forum-note">
        <Link className="forum-inline-link" href={lp(lang, showArchived ? "/projects" : "/projects?archived=1")}>
          {showArchived ? "Hide archived projects" : "Show archived projects"}
        </Link>
      </p>

      <section className="pm-section">
        <h2>Recent activity</h2>
        <ItemList lang={lang} items={recent} showProject empty="No items yet." />
      </section>

      <section className="pm-section">
        <details className="pm-details">
          <summary>New project</summary>
          <ActionForm action={createProjectAction} submit="Create project">
            <input type="hidden" name="lang" value={lang} />
            <label className="forum-field">
              <span>Name</span>
              <input name="name" required maxLength={80} />
            </label>
            <label className="forum-field">
              <span>Slug (in the address: lowercase letters, digits and -)</span>
              <input name="slug" required pattern="[a-z0-9][a-z0-9\-]{1,47}" />
            </label>
            <label className="forum-field">
              <span>Kind</span>
              <select name="kind" defaultValue="app">
                {PROJECT_KINDS.map((k) => (
                  <option key={k} value={k}>
                    {PROJECT_KIND_LABEL[k]}
                  </option>
                ))}
              </select>
            </label>
            <label className="forum-field">
              <span>Summary</span>
              <textarea name="summary" rows={3} maxLength={2000} />
            </label>
            <label className="forum-field">
              <span>Path in the elara.cpp repository (optional)</span>
              <input name="repo_path" maxLength={200} />
            </label>
          </ActionForm>
        </details>
      </section>
    </>
  );
}

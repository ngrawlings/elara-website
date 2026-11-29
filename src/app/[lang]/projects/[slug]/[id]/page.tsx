import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { formatDate } from "@/app/[lang]/elara-os/community/copy";
import { Markdown } from "@/components/community/Markdown";
import { ActionForm } from "@/components/pm/ActionForm";
import { PmBar, PriorityMark, StateBadge, TypeBadge } from "@/components/pm/PmUi";
import { getLang, lp } from "@/i18n/config";
import { requireInternal } from "@/lib/pm/access";
import { ITEM_TYPES, ITEM_TYPE_LABEL, PRIORITIES, PRIORITY_LABEL, isOneOf, stateLabel, statesFor, type ItemState, type ItemType } from "@/lib/pm/meta";
import { getItem, internalUsers, listProjects, type Comment, type ItemEvent } from "@/lib/pm/store";
import { commentAction, editItemTextAction, updateItemAction } from "../../actions";

type Props = { params: Promise<{ lang: string; slug: string; id: string }> };

const itemId = async (params: Props["params"]) => {
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id <= 0) notFound();
  return id;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await requireInternal();
  const found = getItem(await itemId(params));
  return { title: found ? `#${found.item.id} ${found.item.title}` : "Item" };
}

/** One line of history, in words. */
function describe(e: ItemEvent, type: ItemType): string {
  const st = (v: string | null) => (v && isOneOf(["open", "planned", "in_progress", "blocked", "done", "wont_do"] as const, v) ? stateLabel(type, v as ItemState) : v);
  switch (e.kind) {
    case "created":
      return `created this as ${st(e.to_value)}`;
    case "state":
      return `changed the state from ${st(e.from_value)} to ${st(e.to_value)}`;
    case "priority":
      return `changed the priority from ${e.from_value} to ${e.to_value}`;
    case "assignee":
      return e.to_value ? `assigned this to @${e.to_value}` : `unassigned @${e.from_value}`;
    case "title":
      return `renamed this from “${e.from_value}”`;
    case "body":
      return "edited the description";
    case "moved":
      return `moved this from ${e.from_value} to ${e.to_value}`;
    case "type":
      return `changed the type from ${e.from_value} to ${e.to_value}`;
    default:
      return e.kind;
  }
}

export default async function ItemPage({ params }: Props) {
  const lang = await getLang(params);
  const user = await requireInternal();
  const { slug } = await params;
  const id = await itemId(params);
  const found = getItem(id);
  if (!found) notFound();
  const { item, comments, events } = found;
  if (item.project_slug !== slug) redirect(lp(lang, `/projects/${item.project_slug}/${id}`)); // it was moved
  const people = internalUsers();
  const projects = listProjects(true);

  // Comments and history, oldest first.
  const timeline: ({ at: number } & ({ comment: Comment } | { event: ItemEvent }))[] = [
    ...comments.map((c) => ({ at: c.created_at, comment: c })),
    ...events.map((e) => ({ at: e.created_at, event: e })),
  ].sort((a, b) => a.at - b.at);

  return (
    <>
      <div className="page-header pm-header">
        <p className="eyebrow">
          <Link href={lp(lang, "/projects")}>Projects</Link> · <Link href={lp(lang, `/projects/${slug}`)}>{item.project_name}</Link> · #{item.id}
        </p>
        <h1 className="page-title pm-item-heading">{item.title}</h1>
        <p className="pm-item-badges">
          <TypeBadge type={item.type} />
          <StateBadge type={item.type} state={item.state} />
          <PriorityMark priority={item.priority} />
          <span>{item.assignee ? `@${item.assignee}` : "unassigned"}</span>
          <span>
            opened by {item.author} · {formatDate("en", item.created_at)}
          </span>
        </p>
      </div>
      <PmBar lang={lang} username={user.username} />

      <div className="pm-item-layout">
        <div className="pm-item-main">
          <article className="forum-post">
            <div className="forum-post-body">{item.body ? <Markdown source={item.body} /> : <p className="forum-empty">No description.</p>}</div>
          </article>

          <ol className="pm-timeline">
            {timeline.map((t) =>
              "comment" in t ? (
                <li key={`c${t.comment.id}`} id={`c${t.comment.id}`} className="forum-post pm-comment">
                  <header className="forum-post-head">
                    <strong>{t.comment.author}</strong>
                    <a className="forum-post-time" href={`#c${t.comment.id}`}>
                      <time dateTime={new Date(t.at).toISOString()}>{formatDate("en", t.at)}</time>
                    </a>
                  </header>
                  <div className="forum-post-body">
                    <Markdown source={t.comment.body} />
                  </div>
                </li>
              ) : (
                <li key={`e${t.event.id}`} className="pm-event">
                  <strong>{t.event.user}</strong> {describe(t.event, item.type)} · <time>{formatDate("en", t.at)}</time>
                </li>
              ),
            )}
          </ol>

          <section className="pm-section" key={comments.length}>
            <ActionForm action={commentAction} submit="Comment">
              <input type="hidden" name="lang" value={lang} />
              <input type="hidden" name="item" value={id} />
              <label className="forum-field">
                <span>Add a comment (Markdown)</span>
                <textarea name="body" rows={5} required maxLength={20000} />
              </label>
            </ActionForm>
          </section>
        </div>

        <aside className="pm-item-side">
          <ActionForm action={updateItemAction} submit="Update" className="pm-form pm-side-form">
            <input type="hidden" name="lang" value={lang} />
            <input type="hidden" name="item" value={id} />
            <label className="forum-field">
              <span>State</span>
              <select name="state" defaultValue={item.state}>
                {statesFor(item.type).map((s) => (
                  <option key={s} value={s}>
                    {stateLabel(item.type, s)}
                  </option>
                ))}
              </select>
            </label>
            <label className="forum-field">
              <span>Priority</span>
              <select name="priority" defaultValue={item.priority}>
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {PRIORITY_LABEL[p]}
                  </option>
                ))}
              </select>
            </label>
            <label className="forum-field">
              <span>Assignee</span>
              <select name="assignee" defaultValue={item.assignee ?? ""}>
                <option value="">Unassigned</option>
                {people.map((u) => (
                  <option key={u.id} value={u.username}>
                    {u.username}
                  </option>
                ))}
              </select>
            </label>
            <label className="forum-field">
              <span>Type</span>
              <select name="type" defaultValue={item.type}>
                {ITEM_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {ITEM_TYPE_LABEL[t]}
                  </option>
                ))}
              </select>
            </label>
            <label className="forum-field">
              <span>Project</span>
              <select name="move" defaultValue={item.project_slug}>
                {projects.map((p) => (
                  <option key={p.slug} value={p.slug}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
          </ActionForm>
          <details className="pm-details">
            <summary>Edit title and description</summary>
            <ActionForm action={editItemTextAction} submit="Save">
              <input type="hidden" name="lang" value={lang} />
              <input type="hidden" name="item" value={id} />
              <label className="forum-field">
                <span>Title</span>
                <input name="title" required maxLength={160} defaultValue={item.title} />
              </label>
              <label className="forum-field">
                <span>Description</span>
                <textarea name="body" rows={10} maxLength={50000} defaultValue={item.body} />
              </label>
            </ActionForm>
          </details>
        </aside>
      </div>
    </>
  );
}

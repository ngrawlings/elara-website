import Link from "next/link";
import { formatDate } from "@/app/[lang]/elara-os/community/copy";
import { lp, type Lang } from "@/i18n/config";
import { ITEM_TYPE_LABEL, PRIORITY_LABEL, stateLabel, type ItemState, type ItemType, type Priority } from "@/lib/pm/meta";
import type { Item } from "@/lib/pm/store";

export function TypeBadge({ type }: { type: ItemType }) {
  return <span className={`pm-type pm-type--${type}`}>{ITEM_TYPE_LABEL[type]}</span>;
}

export function StateBadge({ type, state }: { type: ItemType; state: ItemState }) {
  return <span className={`pm-state pm-state--${state}`}>{stateLabel(type, state)}</span>;
}

export function PriorityMark({ priority }: { priority: Priority }) {
  if (priority === "normal") return null;
  return <span className={`pm-prio pm-prio--${priority}`}>{PRIORITY_LABEL[priority]}</span>;
}

/** A list of items, each a row: id, type, title, state, priority, assignee, last update. */
export function ItemList({ lang, items, showProject = false, empty }: { lang: Lang; items: Item[]; showProject?: boolean; empty: string }) {
  if (!items.length) return <p className="forum-empty">{empty}</p>;
  return (
    <ul className="pm-items">
      {items.map((i) => (
        <li key={i.id}>
          <Link href={lp(lang, `/projects/${i.project_slug}/${i.id}`)} className="pm-item-row">
            <span className="pm-item-id">#{i.id}</span>
            <TypeBadge type={i.type} />
            <span className="pm-item-title">{i.title}</span>
            <span className="pm-item-meta">
              <StateBadge type={i.type} state={i.state} />
              <PriorityMark priority={i.priority} />
              {showProject ? <span>{i.project_name}</span> : null}
              <span>{i.assignee ? `@${i.assignee}` : "unassigned"}</span>
              {i.comments ? <span>{i.comments === 1 ? "1 comment" : `${i.comments} comments`}</span> : null}
              <time dateTime={new Date(i.updated_at).toISOString()}>{formatDate("en", i.updated_at)}</time>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** The internal section's header strip: where you are, and a search box across every project. */
export function PmBar({ lang, username, q = "" }: { lang: Lang; username: string; q?: string }) {
  return (
    <div className="forum-bar pm-bar">
      <Link href={lp(lang, "/projects")} className="forum-bar-home">
        All projects
      </Link>
      <form className="pm-search" role="search" action={lp(lang, "/projects")}>
        <label className="sr-only" htmlFor="pm-q">
          Search items
        </label>
        <input id="pm-q" name="q" type="search" placeholder="Search all items" defaultValue={q} maxLength={100} />
      </form>
      <span className="forum-bar-user">
        Internal · <strong>{username}</strong>
      </span>
    </div>
  );
}

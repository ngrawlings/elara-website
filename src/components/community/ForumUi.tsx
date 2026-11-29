import Link from "next/link";
import { signOutAction } from "@/app/[lang]/elara-os/community/actions";
import { BASE, communityCopy, formatDate } from "@/app/[lang]/elara-os/community/copy";
import { lp, type Lang } from "@/i18n/config";
import type { ForumUser } from "@/lib/forum/auth";
import { categoryBySlug } from "@/lib/forum/categories";
import type { TopicRow } from "@/lib/forum/store";

/** The strip under the page header: who is signed in, and the forum's main actions. */
export function ForumBar({ lang, user, next = BASE, pendingCount }: { lang: Lang; user: ForumUser | null; next?: string; pendingCount?: number }) {
  const t = communityCopy[lang];
  const q = `?next=${encodeURIComponent(next)}`;
  return (
    <div className="forum-bar">
      <Link href={lp(lang, BASE)} className="forum-bar-home">
        {t.back}
      </Link>
      <div className="forum-bar-right">
        {user ? (
          <>
            <span className="forum-bar-user">
              {t.signedInAs}{" "}
              <Link href={lp(lang, `${BASE}/account`)} title={t.account.link}>
                <strong>{user.username}</strong>
              </Link>
              {user.email_verified_at ? null : (
                <Link href={lp(lang, `${BASE}/account`)} className="forum-badge forum-badge--pending forum-bar-badge">
                  {t.account.unverified}
                </Link>
              )}
            </span>
            {user.is_internal ? (
              <Link href={lp(lang, "/projects")} className="forum-bar-link">
                Projects
              </Link>
            ) : null}
            {user.role === "admin" ? (
              <Link href={lp(lang, `${BASE}/admin`)} className="forum-bar-link">
                {t.moderation}
                {pendingCount ? <span className="forum-count">{pendingCount}</span> : null}
              </Link>
            ) : null}
            <form action={signOutAction}>
              <input type="hidden" name="lang" value={lang} />
              <button className="forum-bar-link">{t.signOut}</button>
            </form>
            <Link href={lp(lang, `${BASE}/new`)} className="button button--primary forum-bar-cta">
              {t.newTopic}
            </Link>
          </>
        ) : (
          <>
            <Link href={lp(lang, `${BASE}/login${q}`)} className="forum-bar-link">
              {t.signIn}
            </Link>
            <Link href={lp(lang, `${BASE}/register${q}`)} className="button button--primary forum-bar-cta">
              {t.register}
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

export function StatusBadge({ lang, status }: { lang: Lang; status: string }) {
  const t = communityCopy[lang];
  if (status === "pending") return <span className="forum-badge forum-badge--pending">{t.pending}</span>;
  if (status === "rejected") return <span className="forum-badge forum-badge--rejected">{t.rejected}</span>;
  if (status === "removed") return <span className="forum-badge forum-badge--rejected">{t.removed}</span>;
  return null;
}

export function TopicList({ lang, topics, empty, showCategory = true }: { lang: Lang; topics: TopicRow[]; empty: string; showCategory?: boolean }) {
  const t = communityCopy[lang];
  if (!topics.length) return <p className="forum-empty">{empty}</p>;
  return (
    <ul className="forum-topics">
      {topics.map((topic) => {
        const cat = categoryBySlug(topic.category);
        return (
          <li key={topic.id}>
            <Link href={lp(lang, `${BASE}/t/${topic.id}`)} className="forum-topic">
              <span className="forum-topic-title">
                {topic.title}
                {topic.has_poll ? <span className="forum-badge forum-badge--poll">{t.poll.badge}</span> : null}
                {topic.solved_post_id ? <span className="forum-badge forum-badge--solved">{t.solved}</span> : null}
                {topic.locked ? <span className="forum-badge">{t.locked}</span> : null}
                <StatusBadge lang={lang} status={topic.status} />
              </span>
              <span className="forum-topic-meta">
                {showCategory && cat ? <span>{cat.name[lang]}</span> : null}
                <span>
                  {t.by} {topic.author}
                </span>
                <span>{t.replies(topic.replies)}</span>
                <time dateTime={new Date(topic.last_post_at).toISOString()}>{formatDate(lang, topic.last_post_at)}</time>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** "Continue with Google", shown on the sign-in and register pages when Google sign-in is configured. */
export function GoogleButton({ lang, next }: { lang: Lang; next: string }) {
  const t = communityCopy[lang].googleAuth;
  const href = `/api/auth/google/start?lang=${lang}&next=${encodeURIComponent(next)}`;
  return (
    <div className="forum-google">
      {/* A plain link, not next/link: it leaves the app for Google. */}
      <a className="forum-google-button" href={href}>
        <svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true">
          <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
          <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
          <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
          <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
        </svg>
        {t.button}
      </a>
      <span className="forum-or">{t.or}</span>
    </div>
  );
}

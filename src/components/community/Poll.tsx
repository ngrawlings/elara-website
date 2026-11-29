import Link from "next/link";
import { pollCloseAction, voteAction } from "@/app/[lang]/elara-os/community/actions";
import { BASE, communityCopy, formatDate } from "@/app/[lang]/elara-os/community/copy";
import { lp, type Lang } from "@/i18n/config";
import type { ForumUser } from "@/lib/forum/auth";
import type { PollView } from "@/lib/forum/store";

/** A poll with its results. Works without JavaScript: voting is a plain form post. */
export function Poll({ lang, topicId, poll, user, canVote }: { lang: Lang; topicId: number; poll: PollView; user: ForumUser | null; canVote: boolean }) {
  const t = communityCopy[lang];
  const p = t.poll;
  const total = poll.options.reduce((n, o) => n + o.votes, 0);
  const voted = poll.options.some((o) => o.mine);
  const votable = canVote && poll.open && !!user;
  const pct = (n: number) => (total ? Math.round((n / total) * 100) : 0);

  return (
    <section id="poll" className="forum-poll" aria-labelledby="poll-q">
      <p className="forum-poll-kicker">
        <span className="forum-badge forum-badge--poll">{p.badge}</span>
        <span>{p.voters(poll.voters)}</span>
        {poll.open && poll.closes_at ? (
          <span>
            {p.closes} {formatDate(lang, poll.closes_at)}
          </span>
        ) : null}
      </p>
      <h2 id="poll-q" className="forum-poll-q">
        {poll.question}
      </h2>
      <form action={voteAction}>
        <input type="hidden" name="lang" value={lang} />
        <input type="hidden" name="topic" value={topicId} />
        {votable ? <p className="forum-note">{poll.multi ? p.pickMany : p.pickOne}</p> : null}
        <ul className="forum-poll-options">
          {poll.options.map((o) => (
            <li key={o.id} className={o.mine ? "is-mine" : undefined}>
              <label className="forum-poll-row">
                {votable ? (
                  <input type={poll.multi ? "checkbox" : "radio"} name="option" value={o.id} defaultChecked={o.mine} required={!poll.multi} />
                ) : null}
                <span className="forum-poll-label">
                  {o.label}
                  {o.mine ? <em> · {p.yourVote}</em> : null}
                </span>
                <span className="forum-poll-num">
                  {pct(o.votes)}% · {o.votes}
                </span>
                <span className="forum-poll-bar" aria-hidden="true">
                  <span style={{ width: `${pct(o.votes)}%` }} />
                </span>
              </label>
            </li>
          ))}
        </ul>
        {votable ? (
          <div className="forum-poll-actions">
            <button className="button button--primary">{voted ? p.change : p.vote}</button>
            {voted ? (
              <button className="forum-bar-link" name="withdraw" value="1" formNoValidate>
                {p.withdraw}
              </button>
            ) : null}
          </div>
        ) : null}
      </form>
      {!poll.open ? <p className="forum-note">{p.closed}</p> : null}
      {poll.open && canVote && !user ? (
        <p className="forum-note">
          <Link className="forum-inline-link" href={lp(lang, `${BASE}/login?next=${encodeURIComponent(`${BASE}/t/${topicId}`)}`)}>
            {p.signIn}
          </Link>
        </p>
      ) : null}
      {user?.role === "admin" ? (
        <form action={pollCloseAction} className="forum-admin-row">
          <input type="hidden" name="lang" value={lang} />
          <input type="hidden" name="topic" value={topicId} />
          <input type="hidden" name="closed" value={poll.open ? "1" : "0"} />
          <button className="forum-bar-link">{poll.open ? p.close : p.reopen}</button>
        </form>
      ) : null}
    </section>
  );
}

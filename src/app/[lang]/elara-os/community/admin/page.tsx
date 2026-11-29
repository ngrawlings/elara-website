import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { TokenForm } from "@/components/community/Forms";
import { ForumBar } from "@/components/community/ForumUi";
import { Markdown } from "@/components/community/Markdown";
import { PageHeader } from "@/components/os/PageHeader";
import { getLang, lp } from "@/i18n/config";
import { currentUser } from "@/lib/forum/auth";
import { categoryBySlug } from "@/lib/forum/categories";
import { db } from "@/lib/forum/db";
import { APPROVAL_THRESHOLD, awaitingAnswer, moderationQueue } from "@/lib/forum/store";
import { moderateAction, revokeTokenAction } from "../actions";
import { BASE, communityCopy, formatDate } from "../copy";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await getLang(params);
  return { title: communityCopy[lang].admin.title, robots: { index: false } };
}

export default async function AdminPage({ params }: Props) {
  const lang = await getLang(params);
  const t = communityCopy[lang];
  const a = t.admin;
  const user = await currentUser();
  if (!user || user.role !== "admin") redirect(lp(lang, `${BASE}/login?next=${encodeURIComponent(`${BASE}/admin`)}`));
  const queue = moderationQueue();
  const awaiting = awaitingAnswer();
  const tokens = db()
    .prepare("SELECT id, label, created_at, last_used FROM api_tokens WHERE user_id = ? ORDER BY created_at DESC")
    .all(user.id) as { id: number; label: string; created_at: number; last_used: number | null }[];

  return (
    <>
      <PageHeader eyebrow={t.title} title={a.title} lede={a.lede} />
      <ForumBar lang={lang} user={user} pendingCount={queue.length} />

      <section className="section-block forum-section">
        <h2>
          {a.queue} <span className="forum-count">{queue.length}</span>
        </h2>
        {queue.length === 0 ? <p className="forum-empty">{a.queueEmpty}</p> : null}
        <ol className="forum-posts">
          {queue.map((p) => (
            <li key={p.id} className="forum-post">
              <header className="forum-post-head">
                <span className="forum-badge forum-badge--pending">{p.is_opener ? a.newTopic : a.replyTo}</span>
                <Link className="forum-inline-link" href={lp(p.lang, `${BASE}/t/${p.topic_id}#p${p.id}`)}>
                  {p.topic_title}
                </Link>
                <span className="forum-post-time">
                  {p.lang.toUpperCase()} · {categoryBySlug(p.category)?.name[lang]}
                </span>
              </header>
              <p className="forum-note">
                <strong>{p.author}</strong> · {p.author_email}
                {p.author_google ? ` (${a.viaGoogle})` : ""}
                {p.author_verified_at ? null : <span className="forum-badge forum-badge--pending forum-inline-badge">{a.unverified}</span>} · {a.joined} {formatDate(lang, p.author_joined)} ·{" "}
                {a.approved(p.author_approved, APPROVAL_THRESHOLD)} · {formatDate(lang, p.created_at)}
              </p>
              <div className="forum-post-body">
                <Markdown source={p.body} />
              </div>
              <form action={moderateAction} className="forum-mod">
                <input type="hidden" name="lang" value={lang} />
                <input type="hidden" name="post" value={p.id} />
                <input name="reason" placeholder={a.reason} maxLength={500} aria-label={a.reason} />
                <button className="button button--primary" name="decision" value="approve">
                  {a.approve}
                </button>
                <button className="button button--secondary" name="decision" value="reject">
                  {a.reject}
                </button>
              </form>
            </li>
          ))}
        </ol>
      </section>

      <section className="section-block forum-section">
        <h2>
          {a.awaiting} <span className="forum-count">{awaiting.length}</span>
        </h2>
        {awaiting.length === 0 ? (
          <p className="forum-empty">{a.awaitingEmpty}</p>
        ) : (
          <ul className="forum-topics">
            {awaiting.map((topic) => (
              <li key={topic.id}>
                <Link href={lp(topic.lang, `${BASE}/t/${topic.id}`)} className="forum-topic">
                  <span className="forum-topic-title">{topic.title}</span>
                  <span className="forum-topic-meta">
                    <span>
                      #{topic.id} · {topic.lang.toUpperCase()}
                    </span>
                    <span>
                      {a.lastPost} {topic.last_author}
                    </span>
                    <span>{t.replies(topic.replies)}</span>
                    <time>{formatDate(lang, topic.last_post_at)}</time>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="section-block forum-section">
        <h2>{a.tokens}</h2>
        <p className="section-sub">{a.tokensLede}</p>
        <TokenForm lang={lang} />
        {tokens.length === 0 ? (
          <p className="forum-empty">{a.noTokens}</p>
        ) : (
          <ul className="forum-tokens">
            {tokens.map((tok) => (
              <li key={tok.id}>
                <span>
                  <strong>{tok.label}</strong> · {formatDate(lang, tok.created_at)} · {a.lastUsed}{" "}
                  {tok.last_used ? formatDate(lang, tok.last_used) : a.never}
                </span>
                <form action={revokeTokenAction}>
                  <input type="hidden" name="lang" value={lang} />
                  <input type="hidden" name="id" value={tok.id} />
                  <button className="forum-bar-link">{a.revoke}</button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

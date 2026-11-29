import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ReplyForm } from "@/components/community/Forms";
import { ForumBar, StatusBadge } from "@/components/community/ForumUi";
import { Poll } from "@/components/community/Poll";
import { Markdown } from "@/components/community/Markdown";
import { getLang, lp } from "@/i18n/config";
import { currentUser } from "@/lib/forum/auth";
import { categoryBySlug } from "@/lib/forum/categories";
import { APPROVAL_THRESHOLD, getPoll, getThread, needsApproval } from "@/lib/forum/store";
import { lockAction, moderateAction, solvedAction } from "../../actions";
import { BASE, communityCopy, formatDate } from "../../copy";

type Props = { params: Promise<{ lang: string; id: string }>; searchParams: Promise<{ submitted?: string }> };

const topicId = async (params: Props["params"]) => {
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id <= 0) notFound();
  return id;
};

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const lang = await getLang(params);
  const id = await topicId(params);
  const thread = getThread(id, null);
  if (!thread) return { title: communityCopy[lang].title, robots: { index: false } };
  const opener = thread.posts.find((p) => p.is_opener);
  return {
    title: thread.topic.title,
    description: opener?.body.replace(/\s+/g, " ").slice(0, 160),
    // A topic exists in one language's forum only, so it has no translations to point to.
    alternates: { canonical: lp(thread.topic.lang, `${BASE}/t/${id}`) },
  };
}

export default async function TopicPage({ params, searchParams }: Props) {
  const lang = await getLang(params);
  const id = await topicId(params);
  const t = communityCopy[lang];
  const user = await currentUser();
  const thread = getThread(id, user);
  if (!thread) notFound();
  const { topic, posts } = thread;
  // Each language has its own forum. A topic from another language's forum (reached, say, with the
  // language switcher) is not translated: the visitor lands on their own language's forum instead.
  if (topic.lang !== lang) redirect(lp(lang, BASE));
  const poll = getPoll(id, user?.id ?? null);
  const submitted = (await searchParams).submitted === "1";
  const admin = user?.role === "admin";
  const canMark = !!user && (admin || user.id === topic.user_id) && topic.status === "published";
  const cat = categoryBySlug(topic.category);
  const here = `${BASE}/t/${id}`;

  return (
    <>
      <div className="page-header forum-topic-header">
        <p className="eyebrow">
          <Link href={lp(lang, BASE)}>{t.title}</Link>
          {cat ? (
            <>
              {" · "}
              <Link href={lp(lang, `${BASE}/c/${cat.slug}`)}>{cat.name[lang]}</Link>
            </>
          ) : null}
        </p>
        <h1 className="page-title forum-title">
          {topic.title}
          {topic.solved_post_id ? <span className="forum-badge forum-badge--solved">{t.solved}</span> : null}
          {topic.locked ? <span className="forum-badge">{t.locked}</span> : null}
          <StatusBadge lang={lang} status={topic.status} />
        </h1>
      </div>
      <ForumBar lang={lang} user={user} next={here} />

      {submitted ? (
        <p className="forum-flash" role="status">
          {t.submittedPending}
        </p>
      ) : null}

      {poll ? <Poll lang={lang} topicId={id} poll={poll} user={user} canVote={topic.status === "published"} /> : null}

      <ol className="forum-posts">
        {posts.map((p) => {
          const isAnswer = topic.solved_post_id === p.id;
          return (
            <li key={p.id} id={`p${p.id}`} className={`forum-post${isAnswer ? " forum-post--answer" : ""}${p.status !== "published" ? " forum-post--hidden" : ""}`}>
              <header className="forum-post-head">
                <strong>{p.author}</strong>
                {p.author_role === "admin" ? <span className="forum-badge forum-badge--staff">{t.staff}</span> : null}
                {p.ai_assisted ? (
                  <span className="forum-badge" title={t.aiAssistedTitle}>
                    {t.aiAssisted}
                  </span>
                ) : null}
                {isAnswer ? <span className="forum-badge forum-badge--solved">{t.answer}</span> : null}
                <StatusBadge lang={lang} status={p.status} />
                <a className="forum-post-time" href={`#p${p.id}`}>
                  <time dateTime={new Date(p.created_at).toISOString()}>{formatDate(lang, p.created_at)}</time>
                </a>
              </header>
              <div className="forum-post-body">
                <Markdown source={p.body} />
              </div>
              {p.status === "rejected" && p.reject_reason ? (
                <p className="forum-note">
                  {t.rejectedReason} {p.reject_reason}
                </p>
              ) : null}
              <footer className="forum-post-actions">
                {canMark && !p.is_opener && p.status === "published" ? (
                  <form action={solvedAction}>
                    <input type="hidden" name="lang" value={lang} />
                    <input type="hidden" name="topic" value={id} />
                    <input type="hidden" name="post" value={isAnswer ? "" : p.id} />
                    <button className="forum-bar-link">{isAnswer ? t.unmarkAnswer : t.markAnswer}</button>
                  </form>
                ) : null}
                {admin ? (
                  <form action={moderateAction} className="forum-mod-inline">
                    <input type="hidden" name="lang" value={lang} />
                    <input type="hidden" name="post" value={p.id} />
                    <input type="hidden" name="topic" value={id} />
                    <input type="hidden" name="back" value="topic" />
                    {p.status === "pending" ? (
                      <>
                        <button className="forum-bar-link" name="decision" value="approve">
                          {t.admin.approve}
                        </button>
                        <button className="forum-bar-link" name="decision" value="reject">
                          {t.admin.reject}
                        </button>
                      </>
                    ) : null}
                    {p.status === "published" ? (
                      <button className="forum-bar-link" name="decision" value="remove">
                        {t.admin.remove}
                      </button>
                    ) : null}
                  </form>
                ) : null}
              </footer>
            </li>
          );
        })}
      </ol>

      {admin && topic.status === "published" ? (
        <form action={lockAction} className="forum-admin-row">
          <input type="hidden" name="lang" value={lang} />
          <input type="hidden" name="topic" value={id} />
          <input type="hidden" name="locked" value={topic.locked ? "0" : "1"} />
          <button className="forum-bar-link">{topic.locked ? t.admin.unlock : t.admin.lock}</button>
        </form>
      ) : null}

      {topic.status === "published" ? (
        <section className="forum-reply">
          {topic.locked && !admin ? (
            <p className="forum-note">{t.closedNote}</p>
          ) : user ? (
            <>
              {needsApproval(user) ? <p className="forum-note">{t.firstPosts(APPROVAL_THRESHOLD)}</p> : null}
              <ReplyForm lang={lang} topicId={id} />
            </>
          ) : (
            <p className="forum-note">
              <Link className="forum-inline-link" href={lp(lang, `${BASE}/login?next=${encodeURIComponent(here)}`)}>
                {t.signInToReply}
              </Link>
            </p>
          )}
        </section>
      ) : null}
    </>
  );
}

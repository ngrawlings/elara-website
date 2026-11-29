import type { Metadata } from "next";
import Link from "next/link";
import { ForumBar, TopicList } from "@/components/community/ForumUi";
import { GlassPanel } from "@/components/GlassPanel";
import { PageHeader } from "@/components/os/PageHeader";
import { alternates, getLang, lp } from "@/i18n/config";
import { currentUser } from "@/lib/forum/auth";
import { CATEGORIES } from "@/lib/forum/categories";
import { APPROVAL_THRESHOLD, categoryCounts, forumStats, listTopics, ownHiddenTopics } from "@/lib/forum/store";
import { BASE, communityCopy } from "./copy";

type Props = { params: Promise<{ lang: string }>; searchParams: Promise<{ q?: string }> };

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const lang = await getLang(params);
  const t = communityCopy[lang];
  return { title: t.title, description: t.lede, alternates: alternates(lang, BASE) };
}

export default async function CommunityHome({ params, searchParams }: Props) {
  const lang = await getLang(params);
  const t = communityCopy[lang];
  const q = String((await searchParams).q ?? "").trim().slice(0, 100);
  const user = await currentUser();
  const counts = categoryCounts(lang);
  const topics = listTopics({ lang, q: q || undefined, limit: 30 });
  const waiting = user ? ownHiddenTopics(user.id, lang) : [];
  return (
    <>
      <PageHeader eyebrow={t.eyebrow} title={t.headline} lede={t.lede} />
      <ForumBar lang={lang} user={user} pendingCount={user?.role === "admin" ? forumStats().pending : undefined} />

      <form className="forum-search" role="search" action={lp(lang, BASE)}>
        <label className="sr-only" htmlFor="forum-q">
          {t.search}
        </label>
        <input id="forum-q" name="q" type="search" placeholder={t.search} defaultValue={q} maxLength={100} />
        <button className="button button--secondary">{t.searchButton}</button>
      </form>

      {waiting.length ? (
        <section className="section-block forum-section">
          <h2>{t.yourWaiting}</h2>
          <TopicList lang={lang} topics={waiting} empty="" />
        </section>
      ) : null}

      {q ? (
        <section className="section-block forum-section">
          <h2>{t.resultsFor(q)}</h2>
          <TopicList lang={lang} topics={topics} empty={t.noResults} />
        </section>
      ) : (
        <>
          <section className="section-block forum-section">
            <h2>{t.categories}</h2>
            <div className="link-grid forum-cats">
              {CATEGORIES.map((c) => (
                <Link key={c.slug} href={lp(lang, `${BASE}/c/${c.slug}`)}>
                  <GlassPanel className="link-card" variant="subtle">
                    <div>
                      <h3>{c.name[lang]}</h3>
                      <p>{c.blurb[lang]}</p>
                    </div>
                    <span className="more">{t.topicsIn(counts[c.slug] ?? 0)}</span>
                  </GlassPanel>
                </Link>
              ))}
            </div>
          </section>
          <section className="section-block forum-section">
            <h2>{t.recent}</h2>
            <TopicList lang={lang} topics={topics} empty={t.noTopics} />
          </section>
        </>
      )}

      <p className="draft-note" style={{ marginTop: 56 }}>
        <span className="status-dot" /> {t.firstPosts(APPROVAL_THRESHOLD)}
      </p>
    </>
  );
}

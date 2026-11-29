import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ForumBar, TopicList } from "@/components/community/ForumUi";
import { PageHeader } from "@/components/os/PageHeader";
import { alternates, getLang, lp, type Lang } from "@/i18n/config";
import { currentUser } from "@/lib/forum/auth";
import { categoryBySlug } from "@/lib/forum/categories";
import { listTopics } from "@/lib/forum/store";
import { BASE, communityCopy } from "../../copy";

type Props = { params: Promise<{ lang: string; category: string }>; searchParams: Promise<{ page?: string }> };

const PER_PAGE = 40;

async function resolve(params: Props["params"]): Promise<[Lang, NonNullable<ReturnType<typeof categoryBySlug>>]> {
  const lang = await getLang(params);
  const cat = categoryBySlug((await params).category);
  if (!cat) notFound();
  return [lang, cat];
}

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const [lang, cat] = await resolve(params);
  return {
    title: `${cat.name[lang]} · ${communityCopy[lang].title}`,
    description: cat.blurb[lang],
    alternates: alternates(lang, `${BASE}/c/${cat.slug}`),
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const [lang, cat] = await resolve(params);
  const t = communityCopy[lang];
  const page = Math.max(1, Math.min(1000, Number((await searchParams).page) || 1));
  const user = await currentUser();
  const topics = listTopics({ lang, category: cat.slug, limit: PER_PAGE + 1, offset: (page - 1) * PER_PAGE });
  const more = topics.length > PER_PAGE;
  const href = (p: number) => lp(lang, `${BASE}/c/${cat.slug}${p > 1 ? `?page=${p}` : ""}`);
  return (
    <>
      <PageHeader eyebrow={t.title} title={cat.name[lang]} lede={cat.blurb[lang]} />
      <ForumBar lang={lang} user={user} next={`${BASE}/c/${cat.slug}`} />
      {user ? (
        <p>
          <Link className="forum-inline-link" href={lp(lang, `${BASE}/new?category=${cat.slug}`)}>
            + {t.newTopic}
          </Link>
        </p>
      ) : null}
      <section className="forum-section">
        <TopicList lang={lang} topics={topics.slice(0, PER_PAGE)} empty={t.noTopics} showCategory={false} />
      </section>
      {page > 1 || more ? (
        <nav className="dev-pager" aria-label="Pages">
          {page > 1 ? <Link href={href(page - 1)}>← {page - 1}</Link> : <span />}
          {more ? <Link href={href(page + 1)}>{page + 1} →</Link> : <span />}
        </nav>
      ) : null}
    </>
  );
}

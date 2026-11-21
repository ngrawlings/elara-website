import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GuideBody } from "@/components/os/GuideBody";
import { PageHeader } from "@/components/os/PageHeader";
import { getApp, getGuide, guides } from "@/content/elara-os";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return guides.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const g = getGuide(slug);
  return g ? { title: g.title, description: g.summary } : {};
}

export default async function GuidePage({ params }: Props) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();

  const i = guides.findIndex((g) => g.slug === slug);
  const prev = guides[i - 1];
  const next = guides[i + 1];
  const related = (guide.apps ?? []).map(getApp).filter((a) => a !== undefined);

  return (
    <>
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href="/elara-os/user-guide">User guide</Link><span>/</span><span>{guide.group}</span>
      </nav>
      <PageHeader eyebrow={`USER GUIDE · ${guide.group.toUpperCase()}`} title={guide.title} lede={guide.summary} />
      <GuideBody sections={guide.sections} />
      {related.length > 0 ? (
        <section className="doc-section">
          <h2>Related apps</h2>
          <div className="filter-row">
            {related.map((a) => (
              <Link key={a.slug} href={`/elara-os/user-guide/apps/${a.slug}`}>{a.name}</Link>
            ))}
          </div>
        </section>
      ) : null}
      <div className="pager">
        {prev ? <Link href={`/elara-os/user-guide/${prev.slug}`}>← {prev.title}</Link> : <span />}
        {next ? <Link href={`/elara-os/user-guide/${next.slug}`}>{next.title} →</Link> : <span />}
      </div>
    </>
  );
}

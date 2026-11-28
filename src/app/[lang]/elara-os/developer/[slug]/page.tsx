import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArchBlocks } from "@/components/arch/ArchBlocks";
import { PageHeader } from "@/components/os/PageHeader";
import { devContent, devSlugs } from "@/content/developer";
import { alternates, getLang, locales, lp } from "@/i18n/config";
import { devCopy } from "../copy";

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((lang) => devSlugs.map((slug) => ({ lang, slug })));
}

type Props = { params: Promise<{ lang: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await getLang(params);
  const { slug } = await params;
  const page = devContent(lang).getDevPage(slug);
  return page
    ? { title: page.title, description: page.lede, alternates: alternates(lang, `/elara-os/developer/${slug}`) }
    : {};
}

export default async function DeveloperPage({ params }: Props) {
  const lang = await getLang(params);
  const { slug } = await params;
  const { devPages, getDevPage } = devContent(lang);
  const page = getDevPage(slug);
  if (!page) notFound();
  const t = devCopy[lang];
  const i = devPages.indexOf(page);
  const prev = devPages[i - 1];
  const next = devPages[i + 1];
  return (
    <>
      <PageHeader eyebrow={`${t.eyebrow} · ${t.groups[page.group].toUpperCase()}`} title={page.headline} lede={page.lede} />
      <ArchBlocks blocks={page.blocks} lang={lang} />
      <nav className="dev-pager" aria-label={t.pagerAria}>
        {prev ? (
          <Link href={lp(lang, `/elara-os/developer/${prev.slug}`)} className="dev-pager-prev">
            <span>{t.prev}</span>
            <strong>{prev.title}</strong>
          </Link>
        ) : <span />}
        {next ? (
          <Link href={lp(lang, `/elara-os/developer/${next.slug}`)} className="dev-pager-next">
            <span>{t.next}</span>
            <strong>{next.title}</strong>
          </Link>
        ) : null}
      </nav>
    </>
  );
}

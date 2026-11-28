import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArchBlocks } from "@/components/arch/ArchBlocks";
import { WatchPair } from "@/components/WatchCta";
import { PageHeader } from "@/components/os/PageHeader";
import { archContent, archSlugs } from "@/content/architecture";
import { alternates, getLang, locales, type Lang } from "@/i18n/config";

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((lang) => archSlugs.map((slug) => ({ lang, slug })));
}

const eyebrow: Record<Lang, string> = { en: "ELARA · ARCHITECTURE", es: "ELARA · ARQUITECTURA", de: "ELARA · ARCHITEKTUR" };

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}): Promise<Metadata> {
  const lang = await getLang(params);
  const { slug } = await params;
  const page = archContent(lang).getArchPage(slug);
  return page
    ? { title: page.title, description: page.lede, alternates: alternates(lang, `/architecture/${slug}`) }
    : {};
}

export default async function ArchitecturePage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const lang = await getLang(params);
  const { slug } = await params;
  const page = archContent(lang).getArchPage(slug);
  if (!page) notFound();
  return (
    <>
      <PageHeader eyebrow={`${eyebrow[lang]} · ${page.nav.toUpperCase()}`} title={page.headline} lede={page.lede} />
      {slug === "security" ? <WatchPair lang={lang} /> : null}
      <ArchBlocks blocks={page.blocks} lang={lang} />
    </>
  );
}

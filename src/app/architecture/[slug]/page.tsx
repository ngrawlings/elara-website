import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArchBlocks } from "@/components/arch/ArchBlocks";
import { WatchCta } from "@/components/WatchCta";
import { PageHeader } from "@/components/os/PageHeader";
import { archPages, getArchPage } from "@/content/architecture";

export const dynamicParams = false;

export function generateStaticParams() {
  return archPages.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = getArchPage(slug);
  return page ? { title: page.title, description: page.lede } : {};
}

export default async function ArchitecturePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = getArchPage(slug);
  if (!page) notFound();
  return (
    <>
      <PageHeader eyebrow={`ELARA · ARCHITECTURE · ${page.nav.toUpperCase()}`} title={page.headline} lede={page.lede} />
      {slug === "security" ? <WatchCta /> : null}
      <ArchBlocks blocks={page.blocks} />
    </>
  );
}

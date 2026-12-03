import type { Metadata } from "next";
import Link from "next/link";
import { ArchBlocks } from "@/components/arch/ArchBlocks";
import { GlassPanel } from "@/components/GlassPanel";
import { PageHeader } from "@/components/os/PageHeader";
import { systemCopy } from "@/components/system/copy";
import { devContent } from "@/content/developer";
import { DEV_GROUPS } from "@/content/developer/types";
import { alternates, getLang, lp, type Lang } from "@/i18n/config";
import { devCopy } from "./copy";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await getLang(params);
  const t = devCopy[lang];
  return { title: t.title, description: t.lede, alternates: alternates(lang, "/elara-os/developer") };
}

export default async function DeveloperHome({ params }: { params: Promise<{ lang: string }> }) {
  const lang: Lang = await getLang(params);
  const t = devCopy[lang];
  const { devPages, overviewBlocks } = devContent(lang);
  return (
    <>
      <PageHeader eyebrow={t.eyebrow} title={t.headline} lede={t.lede} />
      <Link href={lp(lang, "/elara-os/developer/system")} className="sys-teaser">
        <strong>{systemCopy[lang].mapLink}</strong>
        <span>{systemCopy[lang].mapTeaser}</span>
      </Link>
      <ArchBlocks blocks={overviewBlocks} lang={lang} />
      {DEV_GROUPS.map((g) => (
        <section key={g} className="section-block">
          <h2>{t.groups[g]}</h2>
          <p className="section-sub">{t.groupIntro[g]}</p>
          <div className="link-grid" style={{ marginTop: 22 }}>
            {devPages.filter((p) => p.group === g).map((p) => (
              <Link key={p.slug} href={lp(lang, `/elara-os/developer/${p.slug}`)}>
                <GlassPanel className="link-card" variant="subtle">
                  <div>
                    <h3>{p.title}</h3>
                    <p>{p.teaser}</p>
                  </div>
                  <span className="more">{t.readMore}</span>
                </GlassPanel>
              </Link>
            ))}
          </div>
        </section>
      ))}
      <p className="draft-note" style={{ marginTop: 56 }}>
        <span className="status-dot" /> {t.note}
      </p>
    </>
  );
}

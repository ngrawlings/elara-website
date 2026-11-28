import type { Metadata } from "next";
import Link from "next/link";
import { ArchBlocks } from "@/components/arch/ArchBlocks";
import { GlassPanel } from "@/components/GlassPanel";
import { WatchPair } from "@/components/WatchCta";
import { PageHeader } from "@/components/os/PageHeader";
import { archContent } from "@/content/architecture";
import { alternates, getLang, lp, type Lang } from "@/i18n/config";

const copy = {
  en: {
    eyebrow: "ELARA · ARCHITECTURE",
    title: "A machine designed around isolation and parallelism.",
    lede: "How the Elara Parallel Assembly (EPA) virtual machine works today, what it is designed to become in silicon, and exactly how far each part has got.",
    explore: "Explore the architecture",
    readMore: "Read more →",
    note: "Written from the project source at toolchain build 61 (22 November 2026). Statuses are conservative: working means it runs and is tested in the virtual machine.",
  },
  es: {
    eyebrow: "ELARA · ARQUITECTURA",
    title: "Una máquina diseñada en torno al aislamiento y el paralelismo.",
    lede: "Cómo funciona hoy la máquina virtual Elara Parallel Assembly (EPA), en qué está diseñada para convertirse en silicio y hasta dónde ha llegado exactamente cada parte.",
    explore: "Explora la arquitectura",
    readMore: "Leer más →",
    note: "Escrito a partir del código fuente del proyecto en la compilación 61 del toolchain (22 de noviembre de 2026). Los estados son conservadores: «funciona» significa que se ejecuta y está probado en la máquina virtual.",
  },
  de: {
    eyebrow: "ELARA · ARCHITEKTUR",
    title: "Eine Maschine, rund um Isolation und Parallelität entworfen.",
    lede: "Wie die virtuelle Maschine Elara Parallel Assembly (EPA) heute funktioniert, was sie in Silizium werden soll und wie weit jeder Teil genau gekommen ist.",
    explore: "Die Architektur erkunden",
    readMore: "Weiterlesen →",
    note: "Auf Grundlage des Projektquellcodes beim Toolchain-Build 61 (22. November 2026) geschrieben. Die Statusangaben sind zurückhaltend: „funktioniert“ heißt, dass es in der virtuellen Maschine läuft und getestet ist.",
  },
} satisfies Record<Lang, Record<string, string>>;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await getLang(params);
  return { alternates: alternates(lang, "/architecture") };
}

export default async function ArchitectureOverview({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await getLang(params);
  const t = copy[lang];
  const { archPages, overviewBlocks } = archContent(lang);
  return (
    <>
      <PageHeader eyebrow={t.eyebrow} title={t.title} lede={t.lede} />

      <WatchPair lang={lang} />

      <ArchBlocks blocks={overviewBlocks} lang={lang} />

      <section className="section-block">
        <h2>{t.explore}</h2>
        <div className="link-grid" style={{ marginTop: 26 }}>
          {archPages.map((p) => (
            <Link key={p.slug} href={lp(lang, `/architecture/${p.slug}`)}>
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

      <p className="draft-note" style={{ marginTop: 56 }}>
        <span className="status-dot" /> {t.note}
      </p>
    </>
  );
}

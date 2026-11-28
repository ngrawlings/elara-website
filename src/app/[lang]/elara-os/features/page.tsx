import type { Metadata } from "next";
import { PageHeader } from "@/components/os/PageHeader";
import { StatusBadge } from "@/components/os/StatusBadge";
import { GlassPanel } from "@/components/GlassPanel";
import { osContent } from "@/content/elara-os";
import { alternates, getLang, type Lang } from "@/i18n/config";

type Props = { params: Promise<{ lang: string }> };

const en = {
  title: "Features",
  eyebrow: "ELARA OS · FEATURES",
  heading: "What Elara OS does.",
  lede: "A catalogue of Elara OS capabilities, grouped by area. Each is marked Working, Partial or Planned according to what exists in the source today.",
  areasAria: "Feature areas",
};

const copy = {
  en,
  es: {
    title: "Funciones",
    eyebrow: "ELARA OS · FUNCIONES",
    heading: "Qué hace Elara OS.",
    lede: "Un catálogo de las capacidades de Elara OS, agrupadas por área. Cada una está marcada como Funciona, Parcial o Planificado según lo que existe hoy en el código fuente.",
    areasAria: "Áreas de funciones",
  },
  de: {
    title: "Funktionen",
    eyebrow: "ELARA OS · FUNKTIONEN",
    heading: "Was Elara OS kann.",
    lede: "Ein Katalog der Fähigkeiten von Elara OS, nach Bereichen gruppiert. Jede ist als „Funktioniert“, „Teilweise“ oder „Geplant“ markiert – je nachdem, was heute im Quellcode existiert.",
    areasAria: "Funktionsbereiche",
  },
} satisfies Record<Lang, typeof en>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await getLang(params);
  return { title: copy[lang].title, alternates: alternates(lang, "/elara-os/features") };
}

export default async function FeaturesPage({ params }: Props) {
  const lang = await getLang(params);
  const c = copy[lang];
  const { featureGroups } = osContent(lang);
  return (
    <>
      <PageHeader eyebrow={c.eyebrow} title={c.heading} lede={c.lede} />
      <div className="filter-row" aria-label={c.areasAria}>
        {featureGroups.map((g) => (
          <a key={g.slug} href={`#${g.slug}`}>{g.title}</a>
        ))}
      </div>
      {featureGroups.map((g) => (
        <section key={g.slug} id={g.slug} className="feature-group">
          <h2>{g.title}</h2>
          <p>{g.summary}</p>
          <div className="feature-rows">
            {g.items.map((it) => (
              <GlassPanel key={it.name} className="feature-row" variant="subtle">
                <div className="feature-row-head">
                  <strong>{it.name}</strong>
                  <StatusBadge status={it.status} lang={lang} />
                </div>
                <p>{it.description}</p>
              </GlassPanel>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}

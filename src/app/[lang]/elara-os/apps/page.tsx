import type { Metadata } from "next";
import Link from "next/link";
import { GlassPanel } from "@/components/GlassPanel";
import { PageHeader } from "@/components/os/PageHeader";
import { StatusBadge } from "@/components/os/StatusBadge";
import { CATEGORY_LABEL, osContent } from "@/content/elara-os";
import { alternates, getLang, lp, type Lang } from "@/i18n/config";

type Props = { params: Promise<{ lang: string }> };

const en = {
  title: "Apps",
  eyebrow: "ELARA OS · APPS",
  heading: "Apps for the Elara desktop.",
  lede: "Bundled apps ship on the system image. Standalone apps are signed .eos packages you install from the Software Centre.",
  categoriesAria: "App categories",
  bundled: "Bundled",
  standalone: "Standalone",
  details: "Details →",
};

const copy = {
  en,
  es: {
    title: "Aplicaciones",
    eyebrow: "ELARA OS · APLICACIONES",
    heading: "Aplicaciones para el escritorio de Elara.",
    lede: "Las aplicaciones incluidas vienen en la imagen del sistema. Las aplicaciones independientes son paquetes .eos firmados que instalas desde el Software Centre.",
    categoriesAria: "Categorías de aplicaciones",
    bundled: "Incluida",
    standalone: "Independiente",
    details: "Detalles →",
  },
  de: {
    title: "Apps",
    eyebrow: "ELARA OS · APPS",
    heading: "Apps für den Elara-Desktop.",
    lede: "Mitgelieferte Apps sind im System-Image enthalten. Eigenständige Apps sind signierte .eos-Pakete, die du über das Software Centre installierst.",
    categoriesAria: "App-Kategorien",
    bundled: "Mitgeliefert",
    standalone: "Eigenständig",
    details: "Details →",
  },
} satisfies Record<Lang, typeof en>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await getLang(params);
  return { title: copy[lang].title, alternates: alternates(lang, "/elara-os/apps") };
}

export default async function AppsPage({ params }: Props) {
  const lang = await getLang(params);
  const c = copy[lang];
  const groups = osContent(lang).appsByCategory();
  return (
    <>
      <PageHeader eyebrow={c.eyebrow} title={c.heading} lede={c.lede} />
      <div className="filter-row" aria-label={c.categoriesAria}>
        {groups.map((g) => (
          <a key={g.category} href={`#${g.category.toLowerCase()}`}>{CATEGORY_LABEL[lang][g.category]}</a>
        ))}
      </div>
      {groups.map((g) => (
        <section key={g.category} id={g.category.toLowerCase()} style={{ scrollMarginTop: 110 }}>
          <h2 className="cat-heading">{CATEGORY_LABEL[lang][g.category]}</h2>
          <div className="app-grid">
            {g.apps.map((a) => (
              <Link key={a.slug} href={lp(lang, `/elara-os/apps/${a.slug}`)}>
                <GlassPanel className="app-card" variant="subtle">
                  <div className="app-card-top">
                    <span className="app-cat">{a.distribution === "bundled" ? c.bundled : c.standalone}</span>
                    <StatusBadge status={a.status} lang={lang} />
                  </div>
                  <h3>{a.name}</h3>
                  <p>{a.tagline}</p>
                  <span className="more">{c.details}</span>
                </GlassPanel>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}

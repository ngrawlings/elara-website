import type { Metadata } from "next";
import Link from "next/link";
import { GlassPanel } from "@/components/GlassPanel";
import { PageHeader } from "@/components/os/PageHeader";
import { CATEGORY_LABEL, GROUP_LABEL, osContent } from "@/content/elara-os";
import { alternates, getLang, lp, type Lang } from "@/i18n/config";

type Props = { params: Promise<{ lang: string }> };

const en = {
  title: "User guide",
  eyebrow: "ELARA OS · USER GUIDE",
  heading: "Using Elara OS.",
  lede: "How to do things in Elara OS: logging in, working on the desktop, using each app and running commands. Steps use the labels shown in the apps themselves.",
  draftNote: "Preliminary: steps marked unverified still need checking on a running system.",
  read: "Read →",
  usingApps: "Using the apps",
  usingAppsSub: "A how-to guide for every app, grouped by category.",
};

const copy = {
  en,
  es: {
    title: "Guía de usuario",
    eyebrow: "ELARA OS · GUÍA DE USUARIO",
    heading: "Usar Elara OS.",
    lede: "Cómo hacer cosas en Elara OS: iniciar sesión, trabajar en el escritorio, usar cada aplicación y ejecutar comandos. Los pasos usan las etiquetas que muestran las propias aplicaciones.",
    draftNote: "Preliminar: los pasos marcados como no verificados aún deben comprobarse en un sistema en funcionamiento.",
    read: "Leer →",
    usingApps: "Usar las aplicaciones",
    usingAppsSub: "Una guía práctica para cada aplicación, agrupada por categoría.",
  },
  de: {
    title: "Benutzerhandbuch",
    eyebrow: "ELARA OS · BENUTZERHANDBUCH",
    heading: "Elara OS nutzen.",
    lede: "Wie du in Elara OS Dinge erledigst: anmelden, auf dem Desktop arbeiten, jede App nutzen und Befehle ausführen. Die Schritte verwenden die Beschriftungen, die die Apps selbst anzeigen.",
    draftNote: "Vorläufig: Als unverifiziert markierte Schritte müssen noch auf einem laufenden System geprüft werden.",
    read: "Lesen →",
    usingApps: "Apps nutzen",
    usingAppsSub: "Eine Anleitung für jede App, nach Kategorie gruppiert.",
  },
} satisfies Record<Lang, typeof en>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await getLang(params);
  return { title: copy[lang].title, alternates: alternates(lang, "/elara-os/user-guide") };
}

export default async function UserGuideIndex({ params }: Props) {
  const lang = await getLang(params);
  const c = copy[lang];
  const { guidesByGroup, appsByCategory } = osContent(lang);
  return (
    <>
      <PageHeader eyebrow={c.eyebrow} title={c.heading} lede={c.lede}>
        <p className="draft-note"><span className="status-dot" /> {c.draftNote}</p>
      </PageHeader>

      {guidesByGroup().map(({ group, guides }) => (
        <section key={group} className="section-block" style={{ marginTop: 56 }}>
          <h2 className="cat-heading" style={{ marginTop: 0 }}>{GROUP_LABEL[lang][group]}</h2>
          <div className="app-grid" style={{ gridTemplateColumns: "repeat(2, 1fr)" }}>
            {guides.map((g) => (
              <Link key={g.slug} href={lp(lang, `/elara-os/user-guide/${g.slug}`)}>
                <GlassPanel className="app-card" variant="subtle" style={{ minHeight: 0 }}>
                  <h3>{g.title}</h3>
                  <p>{g.summary}</p>
                  <span className="more">{c.read}</span>
                </GlassPanel>
              </Link>
            ))}
          </div>
        </section>
      ))}

      <section className="section-block" style={{ marginTop: 72 }}>
        <h2>{c.usingApps}</h2>
        <p className="section-sub">{c.usingAppsSub}</p>
        {appsByCategory().map(({ category, apps }) => (
          <div key={category}>
            <h3 className="cat-heading">{CATEGORY_LABEL[lang][category]}</h3>
            <div className="filter-row">
              {apps.map((a) => (
                <Link key={a.slug} href={lp(lang, `/elara-os/user-guide/apps/${a.slug}`)}>{a.name}</Link>
              ))}
            </div>
          </div>
        ))}
      </section>
    </>
  );
}

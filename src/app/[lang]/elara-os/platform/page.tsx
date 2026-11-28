import type { Metadata } from "next";
import { GlassPanel } from "@/components/GlassPanel";
import { PageHeader } from "@/components/os/PageHeader";
import { StatusBadge } from "@/components/os/StatusBadge";
import { osContent } from "@/content/elara-os";
import { alternates, getLang, type Lang } from "@/i18n/config";

type Props = { params: Promise<{ lang: string }> };

const en = {
  title: "Platform",
  eyebrow: "ELARA OS · PLATFORM",
  heading: "How Elara OS is built.",
  lede: "Elara OS is built from small authorities that each own one thing: display, input, storage, network, users, processes. Apps and services talk to them through typed messages instead of a shared kernel.",
  topicsAria: "Platform topics",
  services: "Services",
  libraries: "Libraries",
  servicesHeading: "System services",
  servicesSub: "Long-running components managed by the service manager.",
  librariesHeading: "Runtime libraries",
  librariesSub: "Capabilities the OS ships as libraries for apps and commands.",
};

const copy = {
  en,
  es: {
    title: "Plataforma",
    eyebrow: "ELARA OS · PLATAFORMA",
    heading: "Cómo está construido Elara OS.",
    lede: "Elara OS se construye a partir de pequeñas autoridades que son propietarias de una sola cosa: pantalla, entrada, almacenamiento, red, usuarios, procesos. Las aplicaciones y los servicios hablan con ellas mediante mensajes tipados en lugar de un kernel compartido.",
    topicsAria: "Temas de la plataforma",
    services: "Servicios",
    libraries: "Bibliotecas",
    servicesHeading: "Servicios del sistema",
    servicesSub: "Componentes de larga duración gestionados por el gestor de servicios.",
    librariesHeading: "Bibliotecas de runtime",
    librariesSub: "Capacidades que el sistema ofrece como bibliotecas para aplicaciones y comandos.",
  },
  de: {
    title: "Plattform",
    eyebrow: "ELARA OS · PLATTFORM",
    heading: "Wie Elara OS aufgebaut ist.",
    lede: "Elara OS besteht aus kleinen Befugnissen, die jeweils genau eine Sache besitzen: Anzeige, Eingabe, Speicher, Netzwerk, Benutzer, Prozesse. Apps und Dienste sprechen über typisierte Nachrichten mit ihnen statt über einen gemeinsamen Kernel.",
    topicsAria: "Plattformthemen",
    services: "Dienste",
    libraries: "Bibliotheken",
    servicesHeading: "Systemdienste",
    servicesSub: "Langlebige Komponenten, die der Dienstmanager verwaltet.",
    librariesHeading: "Laufzeitbibliotheken",
    librariesSub: "Fähigkeiten, die das Betriebssystem als Bibliotheken für Apps und Befehle mitliefert.",
  },
} satisfies Record<Lang, typeof en>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await getLang(params);
  return { title: copy[lang].title, alternates: alternates(lang, "/elara-os/platform") };
}

export default async function PlatformPage({ params }: Props) {
  const lang = await getLang(params);
  const c = copy[lang];
  const { libraries, platformTopics, services } = osContent(lang);
  return (
    <>
      <PageHeader eyebrow={c.eyebrow} title={c.heading} lede={c.lede} />

      <div className="filter-row" aria-label={c.topicsAria}>
        {platformTopics.map((t) => <a key={t.slug} href={`#${t.slug}`}>{t.title}</a>)}
        <a href="#services">{c.services}</a>
        <a href="#libraries">{c.libraries}</a>
      </div>

      <div className="topic-list">
        {platformTopics.map((t) => (
          <GlassPanel key={t.slug} id={t.slug} className="topic-card" variant="subtle">
            <header><h3>{t.title}</h3><StatusBadge status={t.status} lang={lang} /></header>
            <p>{t.summary}</p>
            <ul className="bullets">{t.points.map((p, k) => <li key={k}>{p}</li>)}</ul>
            {t.analogy ? <p className="analogy">{t.analogy}</p> : null}
          </GlassPanel>
        ))}
      </div>

      <section id="services" className="section-block">
        <h2>{c.servicesHeading}</h2>
        <p className="section-sub">{c.servicesSub}</p>
        <div className="topic-list">
          {services.map((s) => (
            <GlassPanel key={s.name} className="topic-card" variant="subtle">
              <header><h3>{s.name}</h3><StatusBadge status={s.status} lang={lang} /></header>
              <p>{s.summary}</p>
              <ul className="bullets">{s.details.map((d, k) => <li key={k}>{d}</li>)}</ul>
            </GlassPanel>
          ))}
        </div>
      </section>

      <section id="libraries" className="section-block">
        <h2>{c.librariesHeading}</h2>
        <p className="section-sub">{c.librariesSub}</p>
        <div className="feature-rows">
          {libraries.map((l) => (
            <GlassPanel key={l.name} className="feature-row" variant="subtle">
              <strong>{l.name}</strong>
              <p>{l.summary}</p>
            </GlassPanel>
          ))}
        </div>
      </section>
    </>
  );
}

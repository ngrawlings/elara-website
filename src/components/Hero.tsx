import Image from "next/image";
import type { Lang } from "@/i18n/config";
import { GlassPanel } from "./GlassPanel";
import { WatchCta } from "./WatchCta";

const copy = {
  en: {
    eyebrow: "ELARA · GENESIS",
    title: "Computing, rebuilt from the silicon upward.",
    lede: "A secure, massively parallel architecture designed together with its operating system, execution model and AI-native software stack.",
    explore: "Explore the architecture",
    status: "View development status",
    principles: "Project principles",
    notes: ["Massively parallel", "Isolation by design", "AI-native execution"],
    visual: "Elara event horizon identity",
    logoAlt: "Elara event horizon logo",
    specLeftLabel: "Execution model",
    specLeft: "Worker-native parallelism",
    specRightLabel: "System design",
    specRight: "Silicon + OS as one architecture",
    kicker: "A clean-slate platform",
    stripTitle: "Processor, operating system and language designed together.",
    stripText: "Elara removes legacy assumptions at the lowest level so security, concurrency and system orchestration can be built into the machine.",
  },
  es: {
    eyebrow: "ELARA · GENESIS",
    title: "La computación, reconstruida desde el silicio hacia arriba.",
    lede: "Una arquitectura segura y masivamente paralela, diseñada junto con su sistema operativo, su modelo de ejecución y su pila de software nativa para IA.",
    explore: "Explora la arquitectura",
    status: "Ver el estado del desarrollo",
    principles: "Principios del proyecto",
    notes: ["Masivamente paralela", "Aislamiento por diseño", "Ejecución nativa para IA"],
    visual: "Identidad del horizonte de sucesos de Elara",
    logoAlt: "Logotipo del horizonte de sucesos de Elara",
    specLeftLabel: "Modelo de ejecución",
    specLeft: "Paralelismo nativo de workers",
    specRightLabel: "Diseño del sistema",
    specRight: "Silicio y sistema operativo como una sola arquitectura",
    kicker: "Una plataforma desde cero",
    stripTitle: "Procesador, sistema operativo y lenguaje diseñados juntos.",
    stripText: "Elara elimina los supuestos heredados en el nivel más bajo, para que la seguridad, la concurrencia y la orquestación del sistema se construyan dentro de la máquina.",
  },
  de: {
    eyebrow: "ELARA · GENESIS",
    title: "Computing, vom Silizium aufwärts neu gebaut.",
    lede: "Eine sichere, massiv parallele Architektur, gemeinsam mit ihrem Betriebssystem, ihrem Ausführungsmodell und ihrem KI-nativen Software-Stack entworfen.",
    explore: "Architektur erkunden",
    status: "Entwicklungsstand ansehen",
    principles: "Projektprinzipien",
    notes: ["Massiv parallel", "Isolation als Prinzip", "KI-native Ausführung"],
    visual: "Elara-Ereignishorizont-Identität",
    logoAlt: "Elara-Logo mit Ereignishorizont",
    specLeftLabel: "Ausführungsmodell",
    specLeft: "Worker-native Parallelität",
    specRightLabel: "Systemdesign",
    specRight: "Silizium + OS als eine Architektur",
    kicker: "Eine Plattform von Grund auf",
    stripTitle: "Prozessor, Betriebssystem und Sprache gemeinsam entworfen.",
    stripText: "Elara räumt auf der untersten Ebene mit Altlasten auf, damit Sicherheit, Nebenläufigkeit und Systemorchestrierung in die Maschine selbst eingebaut werden können.",
  },
} satisfies Record<Lang, Record<string, unknown>>;

export function Hero({ lang }: { lang: Lang }) {
  const t = copy[lang];
  return (
    <section className="hero section-shell" id="top">
      <div className="hero-glow hero-glow--one" />
      <div className="hero-glow hero-glow--two" />

      <div className="hero-copy">
        <p className="eyebrow">{t.eyebrow}</p>
        <h1>{t.title}</h1>
        <p className="hero-lede">{t.lede}</p>

        <div className="hero-actions">
          <a className="button button--primary" href="#architecture">
            {t.explore}
            <span aria-hidden="true">↗</span>
          </a>
          <a className="button button--secondary" href="#roadmap">
            {t.status}
          </a>
        </div>

        <WatchCta lang={lang} className="hero-watch" />

        <div className="hero-notes" aria-label={t.principles}>
          {t.notes.map((n) => (
            <span key={n}>{n}</span>
          ))}
        </div>
      </div>

      <div className="hero-visual" aria-label={t.visual}>
        <div className="logo-aura" />
        <Image
          src="/images/elara-dark.png"
          alt={t.logoAlt}
          width={1248}
          height={1248}
          priority
          className="hero-logo"
        />
        <GlassPanel className="hero-spec hero-spec--left" variant="subtle">
          <span className="spec-label">{t.specLeftLabel}</span>
          <strong>{t.specLeft}</strong>
        </GlassPanel>
        <GlassPanel className="hero-spec hero-spec--right" variant="subtle">
          <span className="spec-label">{t.specRightLabel}</span>
          <strong>{t.specRight}</strong>
        </GlassPanel>
      </div>

      <GlassPanel className="hero-strip" variant="strong">
        <div>
          <span className="strip-kicker">{t.kicker}</span>
          <strong>{t.stripTitle}</strong>
        </div>
        <p>{t.stripText}</p>
      </GlassPanel>
    </section>
  );
}

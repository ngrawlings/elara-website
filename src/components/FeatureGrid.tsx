import Link from "next/link";
import { lp, type Lang } from "@/i18n/config";
import { ParallelArt, MemoryArt, IntelligenceArt } from "./CardArt";
import { GlassPanel } from "./GlassPanel";

const ART = [ParallelArt, MemoryArt, IntelligenceArt];

const copy = {
  en: {
    eyebrow: "ARCHITECTURE",
    title: "A different foundation for modern computing.",
    lede: "Elara Silicon is being developed as a complete computing platform, not another compatibility layer over legacy processor design.",
    more: "Read how it works, and where each part stands →",
    features: [
      {
        title: "Massively parallel by default",
        text: "Programs are built from many small workers that share nothing by default and are spread across every available core, in a design intended to scale into a compact multi-core fabric.",
      },
      {
        title: "Memory safety below software",
        text: "Bounds, ownership and process isolation are designed into the architecture instead of being left entirely to language conventions.",
      },
      {
        title: "Built for system intelligence",
        text: "The execution model is designed for event-driven services, large-scale orchestration and continuously resident intelligent workloads.",
      },
    ],
  },
  es: {
    eyebrow: "ARQUITECTURA",
    title: "Una base distinta para la computación moderna.",
    lede: "Elara Silicon se desarrolla como una plataforma de computación completa, no como otra capa de compatibilidad sobre un diseño de procesador heredado.",
    more: "Descubre cómo funciona y en qué punto está cada parte →",
    features: [
      {
        title: "Masivamente paralela por defecto",
        text: "Los programas se construyen con muchos workers pequeños que no comparten nada por defecto y se reparten entre todos los núcleos disponibles, en un diseño pensado para escalar hasta una malla compacta de múltiples núcleos.",
      },
      {
        title: "Seguridad de memoria por debajo del software",
        text: "Los límites, la propiedad y el aislamiento de procesos están diseñados dentro de la arquitectura, en lugar de dejarse por completo en manos de las convenciones del lenguaje.",
      },
      {
        title: "Pensada para la inteligencia del sistema",
        text: "El modelo de ejecución está diseñado para servicios dirigidos por eventos, orquestación a gran escala y cargas de trabajo inteligentes residentes de forma continua.",
      },
    ],
  },
  de: {
    eyebrow: "ARCHITEKTUR",
    title: "Ein anderes Fundament für modernes Computing.",
    lede: "Elara Silicon wird als vollständige Rechenplattform entwickelt – nicht als weitere Kompatibilitätsschicht über veraltetem Prozessordesign.",
    more: "Lies, wie es funktioniert und wo jeder Teil steht →",
    features: [
      {
        title: "Von Haus aus massiv parallel",
        text: "Programme bestehen aus vielen kleinen Workern, die standardmäßig nichts teilen und über alle verfügbaren Kerne verteilt werden – in einem Design, das auf ein kompaktes Mehrkern-Fabric skalieren soll.",
      },
      {
        title: "Speichersicherheit unterhalb der Software",
        text: "Grenzen, Besitz und Prozessisolation sind in die Architektur eingebaut, statt ganz den Konventionen der Programmiersprache überlassen zu bleiben.",
      },
      {
        title: "Gebaut für Systemintelligenz",
        text: "Das Ausführungsmodell ist für ereignisgesteuerte Dienste, Orchestrierung im großen Maßstab und dauerhaft residente intelligente Workloads ausgelegt.",
      },
    ],
  },
} satisfies Record<Lang, { eyebrow: string; title: string; lede: string; more: string; features: { title: string; text: string }[] }>;

export function FeatureGrid({ lang }: { lang: Lang }) {
  const t = copy[lang];
  return (
    <section className="content-section section-shell" id="architecture">
      <div className="section-heading">
        <p className="eyebrow">{t.eyebrow}</p>
        <h2>{t.title}</h2>
        <p>{t.lede}</p>
      </div>

      <div className="feature-grid">
        {t.features.map((feature, i) => {
          const Art = ART[i];
          return (
          <GlassPanel key={i} className="feature-card">
            <div className="feature-number">{String(i + 1).padStart(2, "0")}</div>
            <Art />
            <div>
              <h3>{feature.title}</h3>
              <p>{feature.text}</p>
            </div>
          </GlassPanel>
          );
        })}
      </div>
      <p className="section-more">
        <Link href={lp(lang, "/architecture")}>{t.more}</Link>
      </p>
    </section>
  );
}

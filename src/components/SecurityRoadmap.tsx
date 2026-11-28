import Link from "next/link";
import { lp, type Lang } from "@/i18n/config";
import { FpgaArt, PlatformArt, SiliconArt } from "./CardArt";
import { GlassPanel } from "./GlassPanel";

const ART = [PlatformArt, FpgaArt, SiliconArt];
import { WatchPair } from "./WatchCta";

const copy = {
  en: {
    eyebrow: "SECURITY",
    title: "Designed so compromise has less room to exist.",
    lede: "Elara's security direction is architectural: constrained execution, explicit authorities, memory boundaries enforced by the machine itself, and a deliberately reduced privileged surface. Today the virtual machine enforces them; silicon is the goal.",
    principle: "DESIGN PRINCIPLE",
    principleTitle: "Security should be the default physical behaviour.",
    principleText: "Software policy still matters, but the machine should enforce the boundaries software depends on.",
    roadmapEyebrow: "DEVELOPMENT ROADMAP",
    roadmapTitle: "From virtual machine to physical silicon.",
    cards: [
      { state: "CURRENT", title: "Virtual platform", text: "Execution model, operating system and tooling validated in software." },
      { state: "NEXT", title: "FPGA prototype", text: "Physical implementation of the processor, memory and routing model." },
      { state: "TARGET", title: "Genesis silicon", text: "First integrated Elara architecture manufactured as dedicated hardware." },
    ],
    more: "See exactly where each stage stands →",
  },
  es: {
    eyebrow: "SEGURIDAD",
    title: "Diseñada para que el compromiso tenga menos espacio donde existir.",
    lede: "La dirección de seguridad de Elara es arquitectónica: ejecución acotada, autoridades explícitas, límites de memoria que hace cumplir la propia máquina y una superficie privilegiada deliberadamente reducida. Hoy los hace cumplir la máquina virtual; el silicio es el objetivo.",
    principle: "PRINCIPIO DE DISEÑO",
    principleTitle: "La seguridad debería ser el comportamiento físico por defecto.",
    principleText: "La política de software sigue importando, pero la máquina debería hacer cumplir los límites de los que depende el software.",
    roadmapEyebrow: "HOJA DE RUTA DEL DESARROLLO",
    roadmapTitle: "De la máquina virtual al silicio físico.",
    cards: [
      { state: "ACTUAL", title: "Plataforma virtual", text: "Modelo de ejecución, sistema operativo y herramientas validados en software." },
      { state: "SIGUIENTE", title: "Prototipo en FPGA", text: "Implementación física del procesador, la memoria y el modelo de enrutamiento." },
      { state: "OBJETIVO", title: "Silicio Genesis", text: "Primera arquitectura Elara integrada, fabricada como hardware dedicado." },
    ],
    more: "Mira exactamente en qué punto está cada etapa →",
  },
  de: {
    eyebrow: "SICHERHEIT",
    title: "So entworfen, dass eine Kompromittierung weniger Raum hat.",
    lede: "Elaras Sicherheitsansatz ist architektonisch: eingeschränkte Ausführung, explizite Befugnisse, Speichergrenzen, die die Maschine selbst durchsetzt, und eine bewusst verkleinerte privilegierte Angriffsfläche. Heute setzt die virtuelle Maschine sie durch; Silizium ist das Ziel.",
    principle: "DESIGNPRINZIP",
    principleTitle: "Sicherheit sollte das physische Standardverhalten sein.",
    principleText: "Software-Richtlinien bleiben wichtig, aber die Maschine sollte die Grenzen durchsetzen, auf die sich die Software verlässt.",
    roadmapEyebrow: "ENTWICKLUNGS-ROADMAP",
    roadmapTitle: "Von der virtuellen Maschine zum physischen Silizium.",
    cards: [
      { state: "AKTUELL", title: "Virtuelle Plattform", text: "Ausführungsmodell, Betriebssystem und Werkzeuge in Software validiert." },
      { state: "ALS NÄCHSTES", title: "FPGA-Prototyp", text: "Physische Umsetzung des Prozessor-, Speicher- und Routing-Modells." },
      { state: "ZIEL", title: "Genesis-Silizium", text: "Erste integrierte Elara-Architektur, als dedizierte Hardware gefertigt." },
    ],
    more: "Sieh genau, wo jede Etappe steht →",
  },
} satisfies Record<Lang, { eyebrow: string; title: string; lede: string; principle: string; principleTitle: string; principleText: string; roadmapEyebrow: string; roadmapTitle: string; cards: { state: string; title: string; text: string }[]; more: string }>;

export function SecurityRoadmap({ lang }: { lang: Lang }) {
  const t = copy[lang];
  return (
    <>
      <section className="content-section section-shell split-section" id="security">
        <div className="section-heading section-heading--compact">
          <p className="eyebrow">{t.eyebrow}</p>
          <h2>{t.title}</h2>
          <p>{t.lede}</p>
        </div>

        <GlassPanel className="security-panel">
          <div className="security-ring"><span /></div>
          <div className="security-copy">
            <span className="spec-label">{t.principle}</span>
            <strong>{t.principleTitle}</strong>
            <p>{t.principleText}</p>
          </div>
        </GlassPanel>
        <WatchPair lang={lang} className="security-watch" />
      </section>

      <section className="content-section section-shell" id="roadmap">
        <div className="section-heading">
          <p className="eyebrow">{t.roadmapEyebrow}</p>
          <h2>{t.roadmapTitle}</h2>
        </div>

        <div className="roadmap-grid">
          {t.cards.map((c, i) => {
            const Art = ART[i];
            return (
            <GlassPanel key={i} className={i === 0 ? "roadmap-card roadmap-card--active" : "roadmap-card"}>
              <span className="roadmap-state">{c.state}</span>
              <Art />
              <h3>{c.title}</h3>
              <p>{c.text}</p>
            </GlassPanel>
            );
          })}
        </div>
        <p className="section-more">
          <Link href={lp(lang, "/architecture/silicon")}>{t.more}</Link>
        </p>
      </section>
    </>
  );
}

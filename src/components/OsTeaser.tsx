import Link from "next/link";
import { lp, type Lang } from "@/i18n/config";
import { GlassPanel } from "./GlassPanel";

const copy = {
  en: {
    title: "The operating system is part of the architecture.",
    text: "Authority-based security, a native desktop, a full set of apps and a command line, all built on the same worker model as the silicon beneath it.",
    explore: "Explore Elara OS",
    guide: "Read the user guide",
  },
  es: {
    title: "El sistema operativo es parte de la arquitectura.",
    text: "Seguridad basada en autoridad, un escritorio nativo, un conjunto completo de aplicaciones y una línea de comandos, todo construido sobre el mismo modelo de workers que el silicio que tiene debajo.",
    explore: "Explora Elara OS",
    guide: "Lee la guía de usuario",
  },
  de: {
    title: "Das Betriebssystem ist Teil der Architektur.",
    text: "Sicherheit über Befugnisse, ein nativer Desktop, ein vollständiges App-Angebot und eine Kommandozeile – alles auf demselben Worker-Modell aufgebaut wie das Silizium darunter.",
    explore: "Elara OS erkunden",
    guide: "Zum Benutzerhandbuch",
  },
} satisfies Record<Lang, Record<string, string>>;

export function OsTeaser({ lang }: { lang: Lang }) {
  const t = copy[lang];
  return (
    <section className="content-section section-shell" id="elara-os">
      <GlassPanel className="os-teaser" variant="strong">
        <div>
          <p className="eyebrow">ELARA OS</p>
          <h2>{t.title}</h2>
          <p>{t.text}</p>
        </div>
        <div className="hero-actions">
          <Link className="button button--primary" href={lp(lang, "/elara-os")}>
            {t.explore} <span aria-hidden="true">↗</span>
          </Link>
          <Link className="button button--secondary" href={lp(lang, "/elara-os/user-guide")}>
            {t.guide}
          </Link>
        </div>
      </GlassPanel>
    </section>
  );
}

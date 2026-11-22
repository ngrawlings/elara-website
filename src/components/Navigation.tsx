import Link from "next/link";
import { lp, type Lang } from "@/i18n/config";
import { LanguageSwitcher } from "./LanguageSwitcher";

const copy = {
  en: {
    home: "Elara home",
    nav: "Primary navigation",
    links: [
      ["Architecture", "/architecture"],
      ["Elara OS", "/elara-os"],
      ["Security", "/#security"],
      ["Roadmap", "/#roadmap"],
    ],
    status: "In development",
  },
  es: {
    home: "Inicio de Elara",
    nav: "Navegación principal",
    links: [
      ["Arquitectura", "/architecture"],
      ["Elara OS", "/elara-os"],
      ["Seguridad", "/#security"],
      ["Hoja de ruta", "/#roadmap"],
    ],
    status: "En desarrollo",
  },
} satisfies Record<Lang, { home: string; nav: string; links: string[][]; status: string }>;

export function Navigation({ lang }: { lang: Lang }) {
  const t = copy[lang];
  return (
    <header className="site-header">
      <div className="nav-shell">
        <Link className="brand" href={lp(lang, "/#home")} aria-label={t.home}>
          <span className="brand-mark" aria-hidden="true">
            <span className="brand-orbit" />
          </span>
          <span>ELARA</span>
        </Link>

        <nav className="nav-links" aria-label={t.nav}>
          {t.links.map(([label, href]) => (
            <Link key={href} href={lp(lang, href)}>
              {label}
            </Link>
          ))}
        </nav>

        <div className="nav-right">
          <LanguageSwitcher lang={lang} />
          <Link className="nav-status" href={lp(lang, "/#roadmap")}>
            <span className="status-dot" />
            {t.status}
          </Link>
        </div>
      </div>
    </header>
  );
}

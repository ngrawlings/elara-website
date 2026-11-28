import Image from "next/image";
import Link from "next/link";
import { lp, type Lang } from "@/i18n/config";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { MobileMenu } from "./MobileMenu";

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
    menu: { open: "Open menu", close: "Close menu", nav: "Menu" },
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
    menu: { open: "Abrir menú", close: "Cerrar menú", nav: "Menú" },
  },
  de: {
    home: "Elara-Startseite",
    nav: "Hauptnavigation",
    links: [
      ["Architektur", "/architecture"],
      ["Elara OS", "/elara-os"],
      ["Sicherheit", "/#security"],
      ["Roadmap", "/#roadmap"],
    ],
    menu: { open: "Menü öffnen", close: "Menü schließen", nav: "Menü" },
  },
} satisfies Record<Lang, { home: string; nav: string; links: string[][]; menu: { open: string; close: string; nav: string } }>;

export function Navigation({ lang }: { lang: Lang }) {
  const t = copy[lang];
  return (
    <header className="site-header">
      <div className="nav-shell">
        <Link className="brand" href={lp(lang, "/#home")} aria-label={t.home}>
          <Image className="brand-mark" src="/images/elara-mark.png" alt="" width={240} height={110} priority aria-hidden="true" />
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
          <MobileMenu
            links={t.links.map(([label, href]) => [label, lp(lang, href)])}
            label={t.menu}
          />
        </div>
      </div>
    </header>
  );
}

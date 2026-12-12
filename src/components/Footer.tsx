import Link from "next/link";
import { lp, type Lang } from "@/i18n/config";

const copy = {
  en: {
    tagline: "Computing, rebuilt from the silicon upward.",
    links: [
      ["Architecture", "/architecture"],
      ["Elara OS", "/elara-os"],
      ["Apps", "/elara-os/apps"],
      ["User guide", "/elara-os/user-guide"],
      ["Development", "/#roadmap"],
      ["Slide shows", "/slideshow"],
      ["Interesting facts", "/slideshow/elara"],
      ["Privacy", "/privacy"],
      ["Terms", "/terms"],
    ],
    note: "Genesis · In development",
  },
  es: {
    tagline: "La computación, reconstruida desde el silicio hacia arriba.",
    links: [
      ["Arquitectura", "/architecture"],
      ["Elara OS", "/elara-os"],
      ["Aplicaciones", "/elara-os/apps"],
      ["Guía de usuario", "/elara-os/user-guide"],
      ["Desarrollo", "/#roadmap"],
      ["Presentaciones", "/slideshow"],
      ["Curiosidades", "/slideshow/elara"],
      ["Privacidad", "/privacy"],
      ["Condiciones", "/terms"],
    ],
    note: "Genesis · En desarrollo",
  },
  de: {
    tagline: "Computing, vom Silizium aufwärts neu gebaut.",
    links: [
      ["Architektur", "/architecture"],
      ["Elara OS", "/elara-os"],
      ["Apps", "/elara-os/apps"],
      ["Benutzerhandbuch", "/elara-os/user-guide"],
      ["Entwicklung", "/#roadmap"],
      ["Diashows", "/slideshow"],
      ["Wissenswertes", "/slideshow/elara"],
      ["Datenschutz", "/privacy"],
      ["Nutzungsbedingungen", "/terms"],
    ],
    note: "Genesis · In Entwicklung",
  },
} satisfies Record<Lang, { tagline: string; links: string[][]; note: string }>;

export function Footer({ lang }: { lang: Lang }) {
  const t = copy[lang];
  return (
    <footer className="site-footer section-shell">
      <div>
        <span className="footer-brand">ELARA</span>
        <p>{t.tagline}</p>
      </div>
      <div className="footer-links">
        {t.links.map(([label, href]) => (
          <Link key={href} href={lp(lang, href)}>{label}</Link>
        ))}
        <a href="mailto:info@elaracore.eu">info@elaracore.eu</a>
      </div>
      <span className="footer-note">{t.note}</span>
    </footer>
  );
}

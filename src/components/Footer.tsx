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
      ["Interesting facts", "/slideshow/elara"],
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
      // The narration is in English only for now, so this always opens the English page.
      ["Curiosidades (en inglés)", "/slideshow/elara", "en"],
    ],
    note: "Genesis · En desarrollo",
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
        {t.links.map(([label, href, only]) => (
          <Link key={href} href={lp((only as Lang | undefined) ?? lang, href)} {...(only === "en" && lang !== "en" ? { hrefLang: "en" } : {})}>
            {label}
          </Link>
        ))}
      </div>
      <span className="footer-note">{t.note}</span>
    </footer>
  );
}

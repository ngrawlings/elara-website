"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { lp, stripLang, type Lang } from "@/i18n/config";

const copy = {
  en: {
    aria: "Architecture sections",
    title: "ARCHITECTURE",
    labels: ["Overview", "Execution", "Instruction set", "Memory", "Messaging", "Security", "Language", "Silicon", "Verification"],
  },
  es: {
    aria: "Secciones de arquitectura",
    title: "ARQUITECTURA",
    labels: ["Resumen", "Ejecución", "Conjunto de instrucciones", "Memoria", "Mensajería", "Seguridad", "Lenguaje", "Silicio", "Verificación"],
  },
  de: {
    aria: "Architekturbereiche",
    title: "ARCHITEKTUR",
    labels: ["Überblick", "Ausführung", "Befehlssatz", "Speicher", "Nachrichten", "Sicherheit", "Sprache", "Silizium", "Verifikation"],
  },
} satisfies Record<Lang, { aria: string; title: string; labels: string[] }>;

const items = [
  { href: "/architecture", exact: true },
  { href: "/architecture/execution" },
  { href: "/architecture/instruction-set" },
  { href: "/architecture/memory" },
  { href: "/architecture/messaging" },
  { href: "/architecture/security" },
  { href: "/architecture/language" },
  { href: "/architecture/silicon" },
  { href: "/architecture/verification" },
];

export function ArchSubNav({ lang }: { lang: Lang }) {
  const pathname = stripLang(usePathname());
  const t = copy[lang];
  return (
    <nav className="os-subnav" aria-label={t.aria}>
      <span className="os-subnav-title">{t.title}</span>
      {items.map(({ href, exact }, i) => {
        const active = exact ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={lp(lang, href)}
            className={active ? "active" : undefined}
            aria-current={active ? "page" : undefined}
          >
            {t.labels[i]}
          </Link>
        );
      })}
    </nav>
  );
}

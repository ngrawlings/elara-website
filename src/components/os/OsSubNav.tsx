"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { lp, stripLang, type Lang } from "@/i18n/config";

const en = {
  aria: "Elara OS sections",
  title: "ELARA OS",
  overview: "Overview",
  features: "Features",
  apps: "Apps",
  userGuide: "User guide",
  commands: "Command line",
  platform: "Platform",
  developers: "Developers",
  community: "Community",
  videos: "Videos",
  download: "Download",
};

const copy = {
  en,
  es: {
    aria: "Secciones de Elara OS",
    title: "ELARA OS",
    overview: "Resumen",
    features: "Funciones",
    apps: "Aplicaciones",
    userGuide: "Guía de usuario",
    commands: "Línea de comandos",
    platform: "Plataforma",
    developers: "Desarrolladores",
    community: "Comunidad",
    videos: "Vídeos",
    download: "Descargar",
  },
  de: {
    aria: "Bereiche von Elara OS",
    title: "ELARA OS",
    overview: "Überblick",
    features: "Funktionen",
    apps: "Apps",
    userGuide: "Handbuch",
    commands: "Kommandozeile",
    platform: "Plattform",
    developers: "Entwickler",
    community: "Community",
    videos: "Videos",
    download: "Download",
  },
} satisfies Record<Lang, typeof en>;

export function OsSubNav({ lang }: { lang: Lang }) {
  const pathname = stripLang(usePathname());
  const c = copy[lang];
  const items = [
    { label: c.overview, href: "/elara-os", exact: true },
    { label: c.features, href: "/elara-os/features" },
    { label: c.apps, href: "/elara-os/apps" },
    { label: c.userGuide, href: "/elara-os/user-guide" },
    { label: c.commands, href: "/elara-os/commands" },
    { label: c.platform, href: "/elara-os/platform" },
    { label: c.developers, href: "/elara-os/developer" },
    { label: c.community, href: "/elara-os/community" },
    { label: c.videos, href: "/elara-os/videos" },
    { label: c.download, href: "/elara-os/download" },
  ];
  return (
    <nav className="os-subnav" aria-label={c.aria}>
      <span className="os-subnav-title">{c.title}</span>
      {items.map(({ label, href, exact }) => {
        const active = exact ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={lp(lang, href)}
            className={active ? "active" : undefined}
            aria-current={active ? "page" : undefined}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

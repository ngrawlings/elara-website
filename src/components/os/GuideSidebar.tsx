"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { lp, stripLang, type Lang } from "@/i18n/config";

export type SidebarGroup = {
  title: string;
  /** Hrefs are unprefixed site paths; this component localises them. */
  links: { label: string; href: string }[];
};

const en = { aria: "User guide contents", home: "Guide home" };

const copy = {
  en,
  es: { aria: "Contenido de la guía de usuario", home: "Inicio de la guía" },
  de: { aria: "Inhalt des Benutzerhandbuchs", home: "Handbuch-Übersicht" },
} satisfies Record<Lang, typeof en>;

export function GuideSidebar({ groups, lang }: { groups: SidebarGroup[]; lang: Lang }) {
  const pathname = stripLang(usePathname());
  const c = copy[lang];
  return (
    <nav className="guide-sidebar" aria-label={c.aria}>
      <Link
        href={lp(lang, "/elara-os/user-guide")}
        className={pathname === "/elara-os/user-guide" ? "guide-home active" : "guide-home"}
      >
        {c.home}
      </Link>
      {groups.map((group) => (
        <div key={group.title} className="guide-group">
          <span className="guide-group-title">{group.title}</span>
          {group.links.map((l) => (
            <Link
              key={l.href}
              href={lp(lang, l.href)}
              className={pathname === l.href ? "active" : undefined}
              aria-current={pathname === l.href ? "page" : undefined}
            >
              {l.label}
            </Link>
          ))}
        </div>
      ))}
    </nav>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { DEV_GROUPS, type DevGroup } from "@/content/developer/types";
import { systemCopy } from "@/components/system/copy";
import { lp, stripLang, type Lang } from "@/i18n/config";

const copy = {
  en: {
    aria: "Developer guide pages",
    home: "Developer guide",
    groups: { start: "Start here", apps: "Hello, world", language: "The E language", reference: "Reference" },
  },
  es: {
    aria: "Páginas de la guía para desarrolladores",
    home: "Guía para desarrolladores",
    groups: { start: "Empieza aquí", apps: "Hola, mundo", language: "El lenguaje E", reference: "Referencia" },
  },
  de: {
    aria: "Seiten des Entwicklerhandbuchs",
    home: "Entwicklerhandbuch",
    groups: { start: "Erste Schritte", apps: "Hallo, Welt", language: "Die Sprache E", reference: "Referenz" },
  },
} satisfies Record<Lang, { aria: string; home: string; groups: Record<DevGroup, string> }>;

export type NavPage = { slug: string; nav: string; group: DevGroup };

/** Sidebar listing every developer-guide page, grouped; a disclosure on narrow screens. */
export function DevSideNav({ lang, pages }: { lang: Lang; pages: NavPage[] }) {
  const pathname = stripLang(usePathname());
  const t = copy[lang];
  const link = (href: string, label: string) => {
    const active = pathname === href || (href.endsWith("/system") && pathname.startsWith(`${href}/`));
    return (
      <Link key={href} href={lp(lang, href)} className={active ? "active" : undefined} aria-current={active ? "page" : undefined}>
        {label}
      </Link>
    );
  };
  const current = pages.find((p) => pathname === `/elara-os/developer/${p.slug}`);
  return (
    <nav className="dev-side" aria-label={t.aria}>
      <details className="dev-side-details" open>
        <summary>{current ? current.nav : t.home}</summary>
        <div className="dev-side-list">
          {link("/elara-os/developer", t.home)}
          {link("/elara-os/developer/system", systemCopy[lang].mapLink)}
          {DEV_GROUPS.map((g) => (
            <div key={g} className="dev-side-group">
              <span>{t.groups[g]}</span>
              {pages.filter((p) => p.group === g).map((p) => link(`/elara-os/developer/${p.slug}`, p.nav))}
            </div>
          ))}
        </div>
      </details>
    </nav>
  );
}

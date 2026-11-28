"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LANG_NAME, langOfPath, locales, lp, stripLang, type Lang } from "@/i18n/config";

const VIEW_IN: Record<Lang, string> = {
  en: "View this page in English",
  es: "Ver esta página en español",
  de: "Diese Seite auf Deutsch ansehen",
};

/** Links to the current page in each language (same page, other prefix); the current one is marked. */
export function LanguageSwitcher({ lang }: { lang: Lang }) {
  const pathname = usePathname() ?? "/";
  const here = langOfPath(pathname) === lang ? lang : langOfPath(pathname);
  const path = stripLang(pathname);
  return (
    <span className="lang-switch" role="group" aria-label={LANG_NAME[here]}>
      {locales.map((l) =>
        l === here ? (
          <span key={l} className="lang-switch-item is-current" lang={l} aria-current="page" title={LANG_NAME[l]}>
            {l.toUpperCase()}
          </span>
        ) : (
          <Link key={l} className="lang-switch-item" href={lp(l, path)} hrefLang={l} lang={l} aria-label={VIEW_IN[l]} title={LANG_NAME[l]}>
            {l.toUpperCase()}
          </Link>
        ),
      )}
    </span>
  );
}

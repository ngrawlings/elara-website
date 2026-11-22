"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LANG_NAME, langOfPath, lp, stripLang, type Lang } from "@/i18n/config";

/** Switches the current page to the other language (same page, other prefix). */
export function LanguageSwitcher({ lang }: { lang: Lang }) {
  const pathname = usePathname() ?? "/";
  const here = langOfPath(pathname) === lang ? lang : langOfPath(pathname);
  const other: Lang = here === "es" ? "en" : "es";
  return (
    <Link
      className="lang-switch"
      href={lp(other, stripLang(pathname))}
      hrefLang={other}
      lang={other}
      aria-label={other === "es" ? "Ver esta página en español" : "View this page in English"}
    >
      {LANG_NAME[other]}
    </Link>
  );
}

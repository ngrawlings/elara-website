import { notFound } from "next/navigation";

export const locales = ["en", "es", "de"] as const;
export type Lang = (typeof locales)[number];
export const defaultLocale: Lang = "en";

export const isLang = (v: string): v is Lang => (locales as readonly string[]).includes(v);

export const LANG_NAME: Record<Lang, string> = { en: "English", es: "Español", de: "Deutsch" };

/**
 * Public URL for a site path in a language. English lives at the root ("/architecture"),
 * other languages under their prefix ("/es/architecture", "/de/architecture"). Accepts a trailing "#hash" or "?query".
 */
export function lp(lang: Lang, href: string): string {
  if (lang === defaultLocale || !href.startsWith("/")) return href;
  if (href === "/") return `/${lang}`;
  if (href.startsWith("/#") || href.startsWith("/?")) return `/${lang}${href.slice(1)}`;
  return `/${lang}${href}`;
}

/** Pick the string for a language from a pair. */
export const pick = <T,>(lang: Lang, v: Record<Lang, T>): T => v[lang];

/** Resolve the `lang` route param to a validated language (404 for anything else). */
export async function getLang(params: Promise<{ lang: string }>): Promise<Lang> {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return lang;
}

/** Canonical + hreflang metadata for a page. `path` is the unprefixed site path, e.g. "/architecture/memory". */
export function alternates(lang: Lang, path: string) {
  return {
    canonical: lp(lang, path),
    languages: { ...Object.fromEntries(locales.map((l) => [l, lp(l, path)])), "x-default": lp("en", path) },
  };
}

/**
 * The unprefixed site path for a pathname ("/es/architecture" -> "/architecture", "/de" -> "/").
 * Server rendering sees the internal "/en/..." path that the proxy rewrites English URLs to,
 * so that prefix is stripped too.
 */
export function stripLang(pathname: string): string {
  for (const l of locales) {
    if (pathname === `/${l}`) return "/";
    if (pathname.startsWith(`/${l}/`)) return pathname.slice(l.length + 1);
  }
  return pathname;
}

/** The language a pathname is in. */
export const langOfPath = (pathname: string): Lang =>
  locales.find((l) => l !== defaultLocale && (pathname === `/${l}` || pathname.startsWith(`/${l}/`))) ?? defaultLocale;

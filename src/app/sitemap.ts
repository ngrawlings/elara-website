import type { MetadataRoute } from "next";
import { archSlugs } from "@/content/architecture";
import { devSlugs } from "@/content/developer";
import { osContent } from "@/content/elara-os";
import { locales, lp } from "@/i18n/config";
import { site, SYSTEM_PATH } from "@/lib/system/site";

const BASE = "https://elaracore.eu";

export default function sitemap(): MetadataRoute.Sitemap {
  const { apps, guides } = osContent("en");
  const system = site();
  const paths = [
    "/",
    "/architecture",
    "/slideshow",
    "/slideshow/elara-introduction",
    "/slideshow/elara-contract",
    "/slideshow/security",
    "/slideshow/hardware",
    "/slideshow/investors",
    "/slideshow/elara",
    ...archSlugs.map((s) => `/architecture/${s}`),
    "/elara-os",
    "/elara-os/features",
    "/elara-os/apps",
    ...apps.map((a) => `/elara-os/apps/${a.slug}`),
    "/elara-os/user-guide",
    ...guides.map((g) => `/elara-os/user-guide/${g.slug}`),
    ...apps.map((a) => `/elara-os/user-guide/apps/${a.slug}`),
    "/elara-os/commands",
    "/elara-os/platform",
    "/elara-os/developer",
    ...devSlugs.map((s) => `/elara-os/developer/${s}`),
    SYSTEM_PATH,
    ...system.flows.map((f) => `${SYSTEM_PATH}/flows/${f.id}`),
    ...system.nodes.map((n) => `${SYSTEM_PATH}/${n.id}`),
    "/elara-os/community",
    "/elara-os/videos",
    "/elara-os/download",
    "/elara-os/download/licence",
    "/elara-os/download/restricted-jurisdictions",
    "/privacy",
    "/terms",
  ];
  // Every page in every language, each entry pointing at its translation.
  const both = paths.flatMap((p) =>
    locales.map((lang) => ({
      url: `${BASE}${lp(lang, p)}`,
      alternates: { languages: Object.fromEntries(locales.map((l) => [l, `${BASE}${lp(l, p)}`])) },
    })),
  );
  return both;
}

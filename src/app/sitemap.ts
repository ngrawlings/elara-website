import type { MetadataRoute } from "next";
import { archPages } from "@/content/architecture";
import { apps, guides } from "@/content/elara-os";

const BASE = "https://elaracore.eu";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/architecture",
    ...archPages.map((p) => `/architecture/${p.slug}`),
    "/elara-os",
    "/elara-os/features",
    "/elara-os/apps",
    ...apps.map((a) => `/elara-os/apps/${a.slug}`),
    "/elara-os/user-guide",
    ...guides.map((g) => `/elara-os/user-guide/${g.slug}`),
    ...apps.map((a) => `/elara-os/user-guide/apps/${a.slug}`),
    "/elara-os/commands",
    "/elara-os/platform",
  ];
  return paths.map((p) => ({ url: `${BASE}${p}` }));
}

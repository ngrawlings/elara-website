import type { Lang } from "@/i18n/config";
import { desktopApps } from "./apps-desktop";
import { everydayApps } from "./apps-everyday";
import { standaloneApps } from "./apps-standalone";
import { systemApps } from "./apps-system";
import { desktopApps as desktopAppsEs } from "./es/apps-desktop";
import { everydayApps as everydayAppsEs } from "./es/apps-everyday";
import { standaloneApps as standaloneAppsEs } from "./es/apps-standalone";
import { systemApps as systemAppsEs } from "./es/apps-system";
import { desktopApps as desktopAppsDe } from "./de/apps-desktop";
import { everydayApps as everydayAppsDe } from "./de/apps-everyday";
import { standaloneApps as standaloneAppsDe } from "./de/apps-standalone";
import { systemApps as systemAppsDe } from "./de/apps-system";
import { APP_CATEGORIES, type App } from "./types";

/** Apps ordered by category, then by the order they are written in. */
function build(all: App[]): App[] {
  const apps = APP_CATEGORIES.flatMap((c) => all.filter((a) => a.category === c));
  // Slugs become URLs: fail the build on a duplicate or on an app that fell out of the category list.
  if (apps.length !== all.length) throw new Error("An app has a category missing from APP_CATEGORIES");
  if (new Set(all.map((a) => a.slug)).size !== all.length) throw new Error("Duplicate app slug");
  return apps;
}

const en = build([...desktopApps, ...everydayApps, ...standaloneApps, ...systemApps]);
const es = build([...desktopAppsEs, ...everydayAppsEs, ...standaloneAppsEs, ...systemAppsEs]);
const de = build([...desktopAppsDe, ...everydayAppsDe, ...standaloneAppsDe, ...systemAppsDe]);

// The translation must describe exactly the same apps, in the same order.
if (en.map((a) => a.slug).join() !== es.map((a) => a.slug).join()) throw new Error("Spanish apps do not match the English apps");
if (en.map((a) => a.slug).join() !== de.map((a) => a.slug).join()) throw new Error("German apps do not match the English apps");

export const appsByLang: Record<Lang, App[]> = { en, es, de };

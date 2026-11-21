import { desktopApps } from "./apps-desktop";
import { everydayApps } from "./apps-everyday";
import { standaloneApps } from "./apps-standalone";
import { systemApps } from "./apps-system";
import { APP_CATEGORIES, type App } from "./types";

const all: App[] = [...desktopApps, ...everydayApps, ...standaloneApps, ...systemApps];

/** Apps ordered by category, then by the order they are written in. */
export const apps: App[] = APP_CATEGORIES.flatMap((c) => all.filter((a) => a.category === c));

// Slugs become URLs: fail the build on a duplicate or on an app that fell out of the category list.
if (apps.length !== all.length) throw new Error("An app has a category missing from APP_CATEGORIES");
if (new Set(all.map((a) => a.slug)).size !== all.length) throw new Error("Duplicate app slug");

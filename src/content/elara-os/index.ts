import { apps } from "./apps";
import { guides } from "./guides";
import { APP_CATEGORIES, GUIDE_GROUPS, type App, type Guide } from "./types";

export { apps } from "./apps";
export { guides } from "./guides";
export { featureGroups } from "./features";
export { commands } from "./commands";
export { platformTopics, services, libraries } from "./platform";
export * from "./types";

export const getApp = (slug: string): App | undefined => apps.find((a) => a.slug === slug);
export const getGuide = (slug: string): Guide | undefined => guides.find((g) => g.slug === slug);

export function appsByCategory() {
  return APP_CATEGORIES.map((category) => ({
    category,
    apps: apps.filter((a) => a.category === category),
  })).filter((g) => g.apps.length > 0);
}

export function guidesByGroup() {
  return GUIDE_GROUPS.map((group) => ({
    group,
    guides: guides.filter((g) => g.group === group),
  })).filter((g) => g.guides.length > 0);
}

/** Sidebar model for the user guide. */
export function guideSidebar() {
  return [
    ...guidesByGroup().map(({ group, guides: gs }) => ({
      title: group,
      links: gs.map((g) => ({ label: g.title, href: `/elara-os/user-guide/${g.slug}` })),
    })),
    {
      title: "Using the apps",
      links: apps.map((a) => ({ label: a.name, href: `/elara-os/user-guide/apps/${a.slug}` })),
    },
  ];
}

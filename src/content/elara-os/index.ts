import type { Lang } from "@/i18n/config";
import { appsByLang } from "./apps";
import { commands as commandsEn } from "./commands";
import { featureGroups as featureGroupsEn } from "./features";
import { guidesByLang } from "./guides";
import { platformTopics as topicsEn, services as servicesEn, libraries as librariesEn } from "./platform";
import { commands as commandsEs } from "./es/commands";
import { featureGroups as featureGroupsEs } from "./es/features";
import { platformTopics as topicsEs, services as servicesEs, libraries as librariesEs } from "./es/platform";
import { commands as commandsDe } from "./de/commands";
import { featureGroups as featureGroupsDe } from "./de/features";
import { platformTopics as topicsDe, services as servicesDe, libraries as librariesDe } from "./de/platform";
import { APP_CATEGORIES, GUIDE_GROUPS } from "./types";

export * from "./types";

/** Everything the Elara OS section shows, in one language. */
export function osContent(lang: Lang) {
  const apps = appsByLang[lang];
  const guides = guidesByLang[lang];
  const by = <T,>(en: T, es: T, de: T): T => ({ en, es, de })[lang];
  return {
    apps,
    guides,
    featureGroups: by(featureGroupsEn, featureGroupsEs, featureGroupsDe),
    commands: by(commandsEn, commandsEs, commandsDe),
    platformTopics: by(topicsEn, topicsEs, topicsDe),
    services: by(servicesEn, servicesEs, servicesDe),
    libraries: by(librariesEn, librariesEs, librariesDe),
    getApp: (slug: string) => apps.find((a) => a.slug === slug),
    getGuide: (slug: string) => guides.find((g) => g.slug === slug),
    appsByCategory: () =>
      APP_CATEGORIES.map((category) => ({ category, apps: apps.filter((a) => a.category === category) })).filter((g) => g.apps.length > 0),
    guidesByGroup: () =>
      GUIDE_GROUPS.map((group) => ({ group, guides: guides.filter((g) => g.group === group) })).filter((g) => g.guides.length > 0),
  };
}

/** Sidebar model for the user guide. Hrefs are unprefixed site paths; callers localise them. */
export function guideSidebar(lang: Lang) {
  const { apps, guidesByGroup } = osContent(lang);
  return [
    ...guidesByGroup().map(({ group, guides: gs }) => ({
      group,
      links: gs.map((g) => ({ label: g.title, href: `/elara-os/user-guide/${g.slug}` })),
    })),
    {
      group: null as null,
      links: apps.map((a) => ({ label: a.name, href: `/elara-os/user-guide/apps/${a.slug}` })),
    },
  ];
}

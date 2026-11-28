import type { Lang } from "@/i18n/config";
import type { Block } from "./types";
import type { DevPage } from "./types";
import { DEV_GROUPS } from "./types";
import { examples } from "./examples";
import { helloCommand } from "./hello-command";
import { helloControlPanel } from "./hello-control-panel";
import { helloGui } from "./hello-gui";
import { helloService } from "./hello-service";
import { introducingE } from "./introducing-e";
import { kernelsAndMessages } from "./kernels-and-messages";
import { languageBasics } from "./language-basics";
import { osTypes } from "./os-types";
import { packaging } from "./packaging";
import { pitfalls } from "./pitfalls";
import { programTypes } from "./program-types";
import { safety } from "./safety";
import { stateAndMemory } from "./state-and-memory";
import { stdlib } from "./stdlib";
import { toolchain } from "./toolchain";
import { overview as overviewEn } from "./overview";
import { examples as examplesEs } from "./es/examples";
import { helloCommand as helloCommandEs } from "./es/hello-command";
import { helloControlPanel as helloControlPanelEs } from "./es/hello-control-panel";
import { helloGui as helloGuiEs } from "./es/hello-gui";
import { helloService as helloServiceEs } from "./es/hello-service";
import { introducingE as introducingEEs } from "./es/introducing-e";
import { kernelsAndMessages as kernelsAndMessagesEs } from "./es/kernels-and-messages";
import { languageBasics as languageBasicsEs } from "./es/language-basics";
import { osTypes as osTypesEs } from "./es/os-types";
import { packaging as packagingEs } from "./es/packaging";
import { pitfalls as pitfallsEs } from "./es/pitfalls";
import { programTypes as programTypesEs } from "./es/program-types";
import { safety as safetyEs } from "./es/safety";
import { stateAndMemory as stateAndMemoryEs } from "./es/state-and-memory";
import { stdlib as stdlibEs } from "./es/stdlib";
import { toolchain as toolchainEs } from "./es/toolchain";
import { overview as overviewEs } from "./es/overview";
import { examples as examplesDe } from "./de/examples";
import { helloCommand as helloCommandDe } from "./de/hello-command";
import { helloControlPanel as helloControlPanelDe } from "./de/hello-control-panel";
import { helloGui as helloGuiDe } from "./de/hello-gui";
import { helloService as helloServiceDe } from "./de/hello-service";
import { introducingE as introducingEDe } from "./de/introducing-e";
import { kernelsAndMessages as kernelsAndMessagesDe } from "./de/kernels-and-messages";
import { languageBasics as languageBasicsDe } from "./de/language-basics";
import { osTypes as osTypesDe } from "./de/os-types";
import { packaging as packagingDe } from "./de/packaging";
import { pitfalls as pitfallsDe } from "./de/pitfalls";
import { programTypes as programTypesDe } from "./de/program-types";
import { safety as safetyDe } from "./de/safety";
import { stateAndMemory as stateAndMemoryDe } from "./de/state-and-memory";
import { stdlib as stdlibDe } from "./de/stdlib";
import { toolchain as toolchainDe } from "./de/toolchain";
import { overview as overviewDe } from "./de/overview";

export type { DevPage } from "./types";

const en: DevPage[] = [
  introducingE,
  toolchain,
  programTypes,
  helloCommand,
  helloGui,
  helloService,
  helloControlPanel,
  packaging,
  languageBasics,
  stateAndMemory,
  kernelsAndMessages,
  safety,
  osTypes,
  stdlib,
  examples,
  pitfalls,
];
const es: DevPage[] = [
  introducingEEs,
  toolchainEs,
  programTypesEs,
  helloCommandEs,
  helloGuiEs,
  helloServiceEs,
  helloControlPanelEs,
  packagingEs,
  languageBasicsEs,
  stateAndMemoryEs,
  kernelsAndMessagesEs,
  safetyEs,
  osTypesEs,
  stdlibEs,
  examplesEs,
  pitfallsEs,
];
const de: DevPage[] = [
  introducingEDe,
  toolchainDe,
  programTypesDe,
  helloCommandDe,
  helloGuiDe,
  helloServiceDe,
  helloControlPanelDe,
  packagingDe,
  languageBasicsDe,
  stateAndMemoryDe,
  kernelsAndMessagesDe,
  safetyDe,
  osTypesDe,
  stdlibDe,
  examplesDe,
  pitfallsDe,
];


const overview: Record<Lang, Block[]> = { en: overviewEn, es: overviewEs, de: overviewDe };

for (const list of [en, es, de]) {
  const slugs = new Set<string>();
  for (const p of list) {
    if (slugs.has(p.slug)) throw new Error(`Duplicate developer slug: ${p.slug}`);
    slugs.add(p.slug);
  }
  // Pages must already be in sidebar order, so "previous / next" follows the sidebar.
  const order = list.map((p) => DEV_GROUPS.indexOf(p.group));
  if (order.some((g, i) => i > 0 && g < order[i - 1])) throw new Error("Developer pages are not in group order");
}
for (const [name, list] of [["Spanish", es], ["German", de]] as const) {
  if (en.map((p) => p.slug).join() !== list.map((p) => p.slug).join()) throw new Error(`${name} developer pages do not match the English ones`);
}

/** The developer-guide pages in one language. */
export function devContent(lang: Lang) {
  const devPages = { en, es, de }[lang];
  return {
    devPages,
    overviewBlocks: overview[lang],
    getDevPage: (slug: string) => devPages.find((p) => p.slug === slug),
  };
}

export const devSlugs = en.map((p) => p.slug);

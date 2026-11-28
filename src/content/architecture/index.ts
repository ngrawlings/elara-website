import type { Lang } from "@/i18n/config";
import { execution } from "./execution";
import { instructionSet } from "./instruction-set";
import { language } from "./language";
import { memory } from "./memory";
import { messaging } from "./messaging";
import { overviewBlocks as overviewEn } from "./overview";
import { security } from "./security";
import { silicon } from "./silicon";
import { verification } from "./verification";
import { execution as executionEs } from "./es/execution";
import { instructionSet as instructionSetEs } from "./es/instruction-set";
import { language as languageEs } from "./es/language";
import { memory as memoryEs } from "./es/memory";
import { messaging as messagingEs } from "./es/messaging";
import { overviewBlocks as overviewEs } from "./es/overview";
import { security as securityEs } from "./es/security";
import { silicon as siliconEs } from "./es/silicon";
import { verification as verificationEs } from "./es/verification";
import { execution as executionDe } from "./de/execution";
import { instructionSet as instructionSetDe } from "./de/instruction-set";
import { language as languageDe } from "./de/language";
import { memory as memoryDe } from "./de/memory";
import { messaging as messagingDe } from "./de/messaging";
import { overviewBlocks as overviewDe } from "./de/overview";
import { security as securityDe } from "./de/security";
import { silicon as siliconDe } from "./de/silicon";
import { verification as verificationDe } from "./de/verification";
import type { ArchPage } from "./types";

export type { ArchPage } from "./types";

const en: ArchPage[] = [execution, instructionSet, memory, messaging, security, language, silicon, verification];
const es: ArchPage[] = [executionEs, instructionSetEs, memoryEs, messagingEs, securityEs, languageEs, siliconEs, verificationEs];
const de: ArchPage[] = [executionDe, instructionSetDe, memoryDe, messagingDe, securityDe, languageDe, siliconDe, verificationDe];

for (const list of [en, es, de]) {
  const slugs = new Set<string>();
  for (const p of list) {
    if (slugs.has(p.slug)) throw new Error(`Duplicate architecture slug: ${p.slug}`);
    slugs.add(p.slug);
  }
}
if (en.map((p) => p.slug).join() !== es.map((p) => p.slug).join()) throw new Error("Spanish architecture pages do not match the English ones");
if (en.map((p) => p.slug).join() !== de.map((p) => p.slug).join()) throw new Error("German architecture pages do not match the English ones");

/** The architecture pages in one language. */
export function archContent(lang: Lang) {
  const archPages = { en, es, de }[lang];
  return {
    archPages,
    overviewBlocks: { en: overviewEn, es: overviewEs, de: overviewDe }[lang],
    getArchPage: (slug: string) => archPages.find((p) => p.slug === slug),
  };
}

export const archSlugs = en.map((p) => p.slug);

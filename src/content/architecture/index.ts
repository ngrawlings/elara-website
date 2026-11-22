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
import type { ArchPage } from "./types";

export type { ArchPage } from "./types";

const en: ArchPage[] = [execution, instructionSet, memory, messaging, security, language, silicon, verification];
const es: ArchPage[] = [executionEs, instructionSetEs, memoryEs, messagingEs, securityEs, languageEs, siliconEs, verificationEs];

for (const list of [en, es]) {
  const slugs = new Set<string>();
  for (const p of list) {
    if (slugs.has(p.slug)) throw new Error(`Duplicate architecture slug: ${p.slug}`);
    slugs.add(p.slug);
  }
}
if (en.map((p) => p.slug).join() !== es.map((p) => p.slug).join()) throw new Error("Spanish architecture pages do not match the English ones");

/** The architecture pages in one language. */
export function archContent(lang: Lang) {
  const archPages = lang === "es" ? es : en;
  return {
    archPages,
    overviewBlocks: lang === "es" ? overviewEs : overviewEn,
    getArchPage: (slug: string) => archPages.find((p) => p.slug === slug),
  };
}

export const archSlugs = en.map((p) => p.slug);

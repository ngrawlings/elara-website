import { execution } from "./execution";
import { instructionSet } from "./instruction-set";
import { language } from "./language";
import { memory } from "./memory";
import { messaging } from "./messaging";
import { security } from "./security";
import { silicon } from "./silicon";
import { verification } from "./verification";
import type { ArchPage } from "./types";

export { overviewBlocks } from "./overview";
export type { ArchPage } from "./types";

export const archPages: ArchPage[] = [
  execution,
  instructionSet,
  memory,
  messaging,
  security,
  language,
  silicon,
  verification,
];

const slugs = new Set<string>();
for (const p of archPages) {
  if (slugs.has(p.slug)) throw new Error(`Duplicate architecture slug: ${p.slug}`);
  slugs.add(p.slug);
}

export function getArchPage(slug: string): ArchPage | undefined {
  return archPages.find((p) => p.slug === slug);
}

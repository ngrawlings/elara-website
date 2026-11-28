import type { Lang } from "@/i18n/config";
import { desktopGuides } from "./guides-desktop";
import { systemGuides } from "./guides-system";
import { desktopGuides as desktopGuidesEs } from "./es/guides-desktop";
import { systemGuides as systemGuidesEs } from "./es/guides-system";
import { desktopGuides as desktopGuidesDe } from "./de/guides-desktop";
import { systemGuides as systemGuidesDe } from "./de/guides-system";
import { GUIDE_GROUPS, type Guide } from "./types";

/** Guides ordered by group, then by the order they are written in (this drives prev/next). */
function build(all: Guide[]): Guide[] {
  const guides = GUIDE_GROUPS.flatMap((g) => all.filter((x) => x.group === g));
  if (guides.length !== all.length) throw new Error("A guide has a group missing from GUIDE_GROUPS");
  if (new Set(all.map((g) => g.slug)).size !== all.length) throw new Error("Duplicate guide slug");
  return guides;
}

const en = build([...desktopGuides, ...systemGuides]);
const es = build([...desktopGuidesEs, ...systemGuidesEs]);
const de = build([...desktopGuidesDe, ...systemGuidesDe]);
if (en.map((g) => g.slug).join() !== es.map((g) => g.slug).join()) throw new Error("Spanish guides do not match the English guides");
if (en.map((g) => g.slug).join() !== de.map((g) => g.slug).join()) throw new Error("German guides do not match the English guides");

export const guidesByLang: Record<Lang, Guide[]> = { en, es, de };

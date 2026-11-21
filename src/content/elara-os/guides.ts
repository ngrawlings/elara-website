import { desktopGuides } from "./guides-desktop";
import { systemGuides } from "./guides-system";
import { GUIDE_GROUPS, type Guide } from "./types";

const all: Guide[] = [...desktopGuides, ...systemGuides];

/** Guides ordered by group, then by the order they are written in (this drives prev/next). */
export const guides: Guide[] = GUIDE_GROUPS.flatMap((g) => all.filter((x) => x.group === g));

if (guides.length !== all.length) throw new Error("A guide has a group missing from GUIDE_GROUPS");
if (new Set(all.map((g) => g.slug)).size !== all.length) throw new Error("Duplicate guide slug");

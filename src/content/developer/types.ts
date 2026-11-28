import type { ArchPage } from "../architecture/types";

export type { Block, Card } from "../architecture/types";

/** Sections of the developer guide, in reading order. */
export type DevGroup = "start" | "apps" | "language" | "reference";

export const DEV_GROUPS: DevGroup[] = ["start", "apps", "language", "reference"];

/** A developer-guide page: an architecture-style page of blocks, placed in a sidebar group. */
export type DevPage = ArchPage & { group: DevGroup };

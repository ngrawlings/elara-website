/*
 * Shared vocabulary of the internal project tracker (safe to import in client components).
 * Stored values never change once used; only the labels may.
 */

export const PROJECT_KINDS = ["core", "toolchain", "app", "library", "website", "other"] as const;
export type ProjectKind = (typeof PROJECT_KINDS)[number];
export const PROJECT_KIND_LABEL: Record<ProjectKind, string> = {
  core: "Elara OS core",
  toolchain: "Toolchain",
  app: "Apps",
  library: "Libraries",
  website: "Website",
  other: "Other",
};

export const ITEM_TYPES = ["bug", "feature", "task", "discussion"] as const;
export type ItemType = (typeof ITEM_TYPES)[number];
export const ITEM_TYPE_LABEL: Record<ItemType, string> = { bug: "Bug", feature: "Feature", task: "Task", discussion: "Discussion" };

export const STATES = ["open", "planned", "in_progress", "blocked", "done", "wont_do"] as const;
export type ItemState = (typeof STATES)[number];
export const CLOSED_STATES: ItemState[] = ["done", "wont_do"];

/** Which states each type uses, and what they are called for that type. */
export const STATE_LABELS: Record<ItemType, Partial<Record<ItemState, string>>> = {
  bug: { open: "Open", in_progress: "In progress", blocked: "Blocked", done: "Fixed", wont_do: "Won't fix" },
  feature: { planned: "Planned", in_progress: "In progress", blocked: "Blocked", done: "Implemented", wont_do: "Dropped" },
  task: { open: "Open", in_progress: "In progress", blocked: "Blocked", done: "Done", wont_do: "Cancelled" },
  discussion: { open: "Open", done: "Resolved" },
};
export const DEFAULT_STATE: Record<ItemType, ItemState> = { bug: "open", feature: "planned", task: "open", discussion: "open" };
export const statesFor = (type: ItemType) => Object.keys(STATE_LABELS[type]) as ItemState[];
export const stateLabel = (type: ItemType, state: ItemState) => STATE_LABELS[type][state] ?? state;

export const PRIORITIES = ["low", "normal", "high", "critical"] as const;
export type Priority = (typeof PRIORITIES)[number];
export const PRIORITY_LABEL: Record<Priority, string> = { low: "Low", normal: "Normal", high: "High", critical: "Critical" };

export const isOneOf = <T extends string>(list: readonly T[], v: unknown): v is T => typeof v === "string" && (list as readonly string[]).includes(v);

export const PM_LIMITS = {
  slug: /^[a-z0-9][a-z0-9-]{1,47}$/,
  name: { min: 2, max: 80 },
  title: { min: 3, max: 160 },
  body: { max: 50000 },
  comment: { min: 1, max: 20000 },
};

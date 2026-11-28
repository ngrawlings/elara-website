import type { Status } from "../elara-os/types";

export type { Status };

export type Card = {
  title: string;
  body: string;
  status?: Status;
  points?: string[];
};

export type Layer = { name: string; detail: string; tone?: "vm" | "host" | "future" };

export type Block =
  | { kind: "text"; heading?: string; paragraphs: string[] }
  | { kind: "cards"; heading?: string; intro?: string; cards: Card[] }
  | { kind: "table"; heading?: string; intro?: string; columns: string[]; rows: string[][]; note?: string }
  | { kind: "code"; heading?: string; intro?: string; title: string; code: string; caption?: string; lang?: "e" | "text" }
  | { kind: "steps"; heading?: string; intro?: string; steps: string[] }
  | { kind: "callout"; title: string; body: string }
  | { kind: "layers"; heading?: string; intro?: string; layers: Layer[]; caption?: string }
  | { kind: "stats"; heading?: string; items: { value: string; label: string }[]; note?: string }
  | { kind: "list"; heading?: string; intro?: string; items: string[] }
  | { kind: "diagram"; heading?: string; intro?: string; id: DiagramId; caption?: string };

export type DiagramId = "handover" | "stale-handle" | "message-path" | "pipeline";

export type ArchPage = {
  slug: string;
  /** Short label for the sub-navigation. */
  nav: string;
  /** Page <title> and card title on the overview. */
  title: string;
  headline: string;
  lede: string;
  /** One line for the overview's link card. */
  teaser: string;
  blocks: Block[];
};

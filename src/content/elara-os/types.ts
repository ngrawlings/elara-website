/** How far a capability has actually got, judged from the Elara OS source. */
export type Status = "working" | "partial" | "planned";

import type { Lang } from "@/i18n/config";

export const STATUS_LABEL: Record<Lang, Record<Status, string>> = {
  en: { working: "Working", partial: "Partial", planned: "Planned" },
  es: { working: "Funciona", partial: "Parcial", planned: "Planificado" },
  de: { working: "Funktioniert", partial: "Teilweise", planned: "Geplant" },
};

export type Task = {
  title: string;
  steps: string[];
  /** Optional clarification shown under the steps. */
  note?: string;
};

export type AppCategory =
  | "Desktop"
  | "Everyday"
  | "Internet"
  | "Development"
  | "Security"
  | "System"
  | "Creative";

export type App = {
  slug: string;
  name: string;
  category: AppCategory;
  tagline: string;
  summary: string;
  /** Where to find it: Start menu path or launch key. */
  launch?: string;
  /** "bundled" ships on the system image; "standalone" is installed as a .eos package. */
  distribution: "bundled" | "standalone";
  features: string[];
  status: Status;
  statusNote?: string;
  tasks: Task[];
  limits?: string[];
};

export type GuideSection = {
  heading: string;
  paragraphs?: string[];
  steps?: string[];
  bullets?: string[];
  callout?: { title: string; body: string };
};

export type GuideGroup =
  | "Getting started"
  | "Desktop"
  | "Command line"
  | "Software & updates"
  | "Security & networking";

export type Guide = {
  slug: string;
  title: string;
  group: GuideGroup;
  summary: string;
  sections: GuideSection[];
  /** Slugs of apps whose pages are relevant. */
  apps?: string[];
};

export type FeatureItem = {
  name: string;
  description: string;
  status: Status;
};

export type FeatureGroup = {
  slug: string;
  title: string;
  summary: string;
  items: FeatureItem[];
};

export type PlatformTopic = {
  slug: string;
  title: string;
  summary: string;
  points: string[];
  status: Status;
  /** One-line plain-language analogy. */
  analogy?: string;
};

export type Command = {
  name: string;
  summary: string;
  /** Real usage forms, e.g. "eos install <file> --require-signed". */
  usage?: string[];
  status: Status;
  notes?: string;
};

export type Service = {
  name: string;
  summary: string;
  details: string[];
  status: Status;
};

export type Library = { name: string; summary: string };

export const APP_CATEGORIES: AppCategory[] = [
  "Desktop",
  "Everyday",
  "Internet",
  "Creative",
  "Development",
  "Security",
  "System",
];

export const GUIDE_GROUPS: GuideGroup[] = [
  "Getting started",
  "Desktop",
  "Command line",
  "Software & updates",
  "Security & networking",
];

/** Display names for the English enum values used as category/group keys. */
export const CATEGORY_LABEL: Record<Lang, Record<AppCategory, string>> = {
  en: { Desktop: "Desktop", Everyday: "Everyday", Internet: "Internet", Development: "Development", Security: "Security", System: "System", Creative: "Creative" },
  es: { Desktop: "Escritorio", Everyday: "Uso diario", Internet: "Internet", Development: "Desarrollo", Security: "Seguridad", System: "Sistema", Creative: "Creatividad" },
  de: { Desktop: "Desktop", Everyday: "Alltag", Internet: "Internet", Development: "Entwicklung", Security: "Sicherheit", System: "System", Creative: "Kreativ" },
};

export const GROUP_LABEL: Record<Lang, Record<GuideGroup, string>> = {
  en: {
    "Getting started": "Getting started",
    Desktop: "Desktop",
    "Command line": "Command line",
    "Software & updates": "Software & updates",
    "Security & networking": "Security & networking",
  },
  es: {
    "Getting started": "Primeros pasos",
    Desktop: "Escritorio",
    "Command line": "Línea de comandos",
    "Software & updates": "Software y actualizaciones",
    "Security & networking": "Seguridad y redes",
  },
  de: {
    "Getting started": "Erste Schritte",
    Desktop: "Desktop",
    "Command line": "Kommandozeile",
    "Software & updates": "Software & Updates",
    "Security & networking": "Sicherheit & Netzwerk",
  },
};

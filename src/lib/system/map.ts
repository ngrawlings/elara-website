/*
 * Loads and checks the system map in docs/system (see its README). No framework imports: the site and
 * scripts/check-system-map.mjs both use this file.
 */
import fs from "node:fs";
import path from "node:path";

type L = "en" | "es" | "de";
export type Localized = Record<L, string>;
export type Status = "working" | "partial" | "planned";
export type Field = { name: string; type: string; min?: number; max?: number };
/** Places in the source are "path:line" strings, at the commit in SourceInfo. */
export type Worker = { name: string; id: number; accepts: string[]; at: string; mailbox?: number };
export type Send = { worker: string; workerId?: number; type?: string; at: string[] };
export type KernelFacts = {
  kernel: string;
  entry: string;
  kernelAt: string;
  /** Where the system image installs the program; the parts of the boot images have no path of their own. */
  installed?: string[];
  images: string[];
  files: number;
  lines: number;
  builtFrom: string[];
  workers: Worker[];
  types: Record<string, { fields: Field[]; at: string }>;
  acl: { from: string; worker: string }[];
  gsm: { key: string; who: string; mode: string; local?: boolean }[];
  gsmReads: string[];
  sends: Record<string, Send[]>;
  dynamicSends: number;
  /** Message types sent to addresses known only at run time: answers, events, deliveries to a chosen process. */
  replies: { type: string; at: string[] }[];
};
export type LibraryFacts = {
  library: string;
  entry: string;
  functionCount: number;
  files: { file: string; lines: number; functions?: { name: string; line: number; params: string; returns?: string }[]; count?: number }[];
};
export type Group = { id: string; title: Localized; intro: Localized };
/** How old a text is: the source commit it was last checked against, and how many commits have touched its source since. */
export type Age = { commit: string; date: string; changed: number };
export type SystemNode = {
  age: Age;
  id: string;
  title: Localized;
  group: string;
  status: Status;
  summary: Localized;
  related: string[];
  app?: string;
  body: string;
  kernel?: KernelFacts;
  library?: LibraryFacts;
};
export type FlowStep = { from: string; to: string; dynamic: boolean; type: string; text: string };
export type Flow = { age: Age; id: string; title: Localized; summary: Localized; order: number; intro: string; steps: FlowStep[] };
/** One node sends messages of these types to another. */
export type Edge = { from: string; to: string; types: string[]; at: Record<string, string[]> };
/** docs/system/source.json: the commit the facts were extracted from, dates of every commit a page names, located symbols. */
type SourceInfo = { commit: string; date: string; commits: Record<string, string>; changed: Record<string, number>; refs: Record<string, number> };
export type SystemMap = {
  groups: Group[];
  nodes: SystemNode[];
  flows: Flow[];
  edges: Edge[];
  commit: string;
  date: string;
  problems: string[];
};

const DIR = path.join(process.cwd(), "docs", "system");
const NODE_KEYS = ["commit", "source", "kernel", "library", "title", "title_es", "title_de", "group", "status", "summary", "summary_es", "summary_de", "related", "app"];
const FLOW_KEYS = ["commit", "title", "title_es", "title_de", "summary", "summary_es", "summary_de", "order"];

function readMd(file: string): { meta: Record<string, string>; body: string } {
  const m = fs.readFileSync(file, "utf8").match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { meta: {}, body: "" };
  const meta: Record<string, string> = {};
  for (const line of m[1].split("\n")) {
    const at = line.indexOf(":");
    if (at > 0) meta[line.slice(0, at).trim()] = line.slice(at + 1).trim();
  }
  return { meta, body: m[2].trim() };
}
const loc = (meta: Record<string, string>, key: string): Localized => ({
  en: meta[key] ?? "",
  es: meta[`${key}_es`] || meta[key] || "",
  de: meta[`${key}_de`] || meta[key] || "",
});
const mdFiles = (dir: string) => fs.readdirSync(path.join(DIR, dir)).filter((f) => f.endsWith(".md")).sort();

export const nodeLinks = (body: string) => [...body.matchAll(/\[\[([\w-]+)\]\]/g)].map((m) => m[1]);

export function loadSystemMap(): SystemMap {
  const problems: string[] = [];
  const groups: Group[] = JSON.parse(fs.readFileSync(path.join(DIR, "groups.json"), "utf8"));
  const kernels = new Map<string, KernelFacts>();
  const libraries = new Map<string, LibraryFacts>();
  const source: SourceInfo = JSON.parse(fs.readFileSync(path.join(DIR, "source.json"), "utf8"));
  const ageOf = (key: string, commit: string | undefined, bad: (msg: string) => void): Age => {
    if (!commit) bad("missing commit (the source commit this text was checked against)");
    else if (!source.commits[commit]) bad(`commit ${commit} has no date yet: run scripts/extract-system-map.py`);
    return { commit: commit ?? "", date: source.commits[commit ?? ""] ?? "", changed: source.changed[key] ?? 0 };
  };
  /** `path@symbol` in a text becomes `path:line`. */
  const place = (text: string, bad: (msg: string) => void) =>
    text.replace(/`([\w./+-]+@[\w.-]+)`/g, (_, ref: string) => {
      const line = source.refs[ref];
      if (!line) bad(`${ref} has no line yet: run scripts/extract-system-map.py (--refs is enough)`);
      return `\`${ref.split("@")[0]}:${line ?? "?"}\``;
    });
  for (const f of fs.readdirSync(path.join(DIR, "facts")).filter((x) => x.endsWith(".json"))) {
    const d = JSON.parse(fs.readFileSync(path.join(DIR, "facts", f), "utf8"));
    if (d.kernel) kernels.set(d.kernel, d);
    else libraries.set(d.library, d);
  }

  const nodes: SystemNode[] = [];
  for (const f of mdFiles("nodes")) {
    const id = f.slice(0, -3);
    const { meta, body } = readMd(path.join(DIR, "nodes", f));
    const bad = (msg: string) => problems.push(`nodes/${f}: ${msg}`);
    for (const k of Object.keys(meta)) if (!NODE_KEYS.includes(k)) bad(`unknown key "${k}"`);
    for (const k of ["title", "group", "status", "summary", "summary_es", "summary_de"]) if (!meta[k]) bad(`missing ${k}`);
    for (const k of ["summary", "summary_es", "summary_de"]) if ((meta[k] ?? "").length > 200) bad(`${k} is longer than 200 characters`);
    if (!groups.some((g) => g.id === meta.group)) bad(`unknown group "${meta.group}"`);
    if (!["working", "partial", "planned"].includes(meta.status)) bad(`unknown status "${meta.status}"`);
    if (meta.kernel && !kernels.has(meta.kernel)) bad(`no facts for kernel ${meta.kernel}`);
    if (meta.library && !libraries.has(meta.library)) bad(`no facts for library ${meta.library}`);
    if (!body) bad("no text");
    if (/```(?!text\n)\w*\n/.test(body.replace(/```text\n[\s\S]*?```/g, ""))) bad("quotes code: point to it with `path@symbol` instead");
    nodes.push({
      age: ageOf(`nodes/${id}`, meta.commit, bad),
      id,
      title: loc(meta, "title"),
      group: meta.group,
      status: meta.status as Status,
      summary: loc(meta, "summary"),
      related: (meta.related ?? "").split(",").map((s) => s.trim()).filter(Boolean),
      app: meta.app || undefined,
      body: place(body, bad),
      kernel: kernels.get(meta.kernel ?? ""),
      library: libraries.get(meta.library ?? ""),
    });
  }
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const byKernel = new Map<string, SystemNode>();
  const byLibrary = new Map<string, SystemNode>();
  for (const n of nodes) {
    if (n.kernel) {
      if (byKernel.has(n.kernel.kernel)) problems.push(`nodes/${n.id}.md: ${n.kernel.kernel} already has a node`);
      byKernel.set(n.kernel.kernel, n);
    }
    if (n.library) byLibrary.set(n.library.library, n);
    for (const r of [...n.related, ...nodeLinks(n.body)]) if (!byId.has(r)) problems.push(`nodes/${n.id}.md: links to unknown node "${r}"`);
  }
  for (const k of kernels.keys()) if (!byKernel.has(k)) problems.push(`no node describes kernel ${k}`);
  for (const l of libraries.keys()) if (!byLibrary.has(l)) problems.push(`no node describes library ${l}`);

  const edges: Edge[] = [];
  for (const n of nodes) {
    for (const [target, sends] of Object.entries(n.kernel?.sends ?? {})) {
      const to = byKernel.get(target);
      if (to && to !== n) {
        const at: Record<string, string[]> = {};
        for (const s of sends) if (s.type) at[s.type] = [...new Set([...(at[s.type] ?? []), ...s.at])];
        edges.push({ from: n.id, to: to.id, types: Object.keys(at).sort(), at });
      }
    }
  }

  const flows: Flow[] = [];
  for (const f of mdFiles("flows")) {
    const { meta, body } = readMd(path.join(DIR, "flows", f));
    const bad = (msg: string) => problems.push(`flows/${f}: ${msg}`);
    for (const k of Object.keys(meta)) if (!FLOW_KEYS.includes(k)) bad(`unknown key "${k}"`);
    for (const k of FLOW_KEYS) if (!meta[k]) bad(`missing ${k}`);
    const steps: FlowStep[] = [];
    const intro: string[] = [];
    for (const line of body.split("\n")) {
      if (!/^\d+\.\s/.test(line)) {
        if (!steps.length) intro.push(line);
        else if (line.trim()) bad(`text after the steps: "${line.slice(0, 50)}"`);
        continue;
      }
      const m = line.match(/^\d+\.\s+([\w-]+)\s+(->|~>)\s+([\w-]+)\s*\|\s*(\w*)\s*\|\s*(.+)$/);
      if (!m) {
        bad(`cannot read step "${line.slice(0, 70)}"`);
        continue;
      }
      const [, from, arrow, to, type, text] = m;
      const a = byId.get(from);
      const b = byId.get(to);
      const n = steps.length + 1;
      if (!a) bad(`step ${n}: unknown node "${from}"`);
      if (!b) bad(`step ${n}: unknown node "${to}"`);
      if (type && b?.kernel && !b.kernel.workers.some((w) => w.accepts.includes(type))) bad(`step ${n}: no worker of ${to} accepts ${type}`);
      if (type && b && !b.kernel) bad(`step ${n}: ${to} is not a kernel, so it takes no ${type}`);
      if (arrow === "->" && type && a?.kernel && b?.kernel && !(a.kernel.sends[b.kernel.kernel] ?? []).some((s) => s.type === type)) {
        bad(`step ${n}: the facts show no ${type} from ${from} to ${to} (use ~> for an address known only at run time)`);
      }
      steps.push({ from, to, dynamic: arrow === "~>", type, text: place(text, bad) });
    }
    if (!steps.length) bad("no steps");
    flows.push({ age: ageOf(`flows/${f.slice(0, -3)}`, meta.commit, bad), id: f.slice(0, -3), title: loc(meta, "title"), summary: loc(meta, "summary"), order: Number(meta.order) || 99, intro: place(intro.join("\n").trim(), bad), steps });
  }
  flows.sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
  // Pages that explain a whole group ("How commands work") come first, then by name.
  const general = (n: SystemNode) => (n.id.endsWith("-model") ? 0 : 1);
  nodes.sort((a, b) => general(a) - general(b) || a.title.en.localeCompare(b.title.en));
  return { groups, nodes, flows, edges, commit: source.commit, date: source.date, problems };
}

import "server-only";
import { loadSystemMap, type Age, type Edge, type Field, type Flow, type SystemMap, type SystemNode } from "./map";

/** The system map plus the lookups the pages need. Reading it fails the build if docs/system has a problem. */
export type Connection = { node: SystemNode; types: string[]; at: Edge["at"] };
export type Site = SystemMap & {
  node: (id: string) => SystemNode | undefined;
  /** The node for a kernel id; the host has no kernel facts but appears in access lists. */
  ofKernel: (kernel: string) => SystemNode | undefined;
  sendsTo: (n: SystemNode) => Connection[];
  receivesFrom: (n: SystemNode) => Connection[];
  usedBy: (n: SystemNode) => SystemNode[];
  flowsOf: (id: string) => Flow[];
};

let cached: Site | null = null;

export function site(): Site {
  if (cached && process.env.NODE_ENV === "production") return cached;
  const map = loadSystemMap();
  if (map.problems.length) {
    const text = `docs/system has ${map.problems.length} problem(s):\n${map.problems.slice(0, 20).join("\n")}`;
    if (process.env.NODE_ENV === "production") throw new Error(text);
    console.warn(text);
  }
  const byId = new Map(map.nodes.map((n) => [n.id, n]));
  const byKernel = new Map(map.nodes.filter((n) => n.kernel).map((n) => [n.kernel!.kernel, n]));
  const must = (id: string) => byId.get(id)!;
  cached = {
    ...map,
    node: (id) => byId.get(id),
    ofKernel: (k) => byKernel.get(k) ?? (k === "elara.os.host" ? byId.get("host") : undefined),
    sendsTo: (n) => map.edges.filter((e) => e.from === n.id).map((e) => ({ node: must(e.to), types: e.types, at: e.at })),
    receivesFrom: (n) => map.edges.filter((e) => e.to === n.id).map((e) => ({ node: must(e.from), types: e.types, at: e.at })),
    usedBy: (n) => (n.library ? map.nodes.filter((x) => x.kernel?.builtFrom.includes(n.library!.library)) : []),
    flowsOf: (id) => map.flows.filter((f) => f.steps.some((s) => s.from === id || s.to === id)),
  };
  return cached;
}

export const SYSTEM_PATH = "/elara-os/developer/system";
const BASE = `https://elaracore.eu${SYSTEM_PATH}`;
export const mdUrl = (file: string) => `${BASE}/md/${file}`;

/** Who may send to a worker: every program, named kernels, or nobody outside the kernel itself. */
export function sendersOf(s: Site, n: SystemNode, worker: string): { open: boolean; nodes: SystemNode[] } {
  const from = new Set((n.kernel?.acl ?? []).filter((a) => a.worker === worker).map((a) => a.from));
  const nodes = [...from].map((f) => s.ofKernel(f)).filter((x): x is SystemNode => !!x);
  return { open: from.has("*"), nodes };
}

export const limits = (f: Field) =>
  f.min === undefined && f.max === undefined ? "" : f.min === f.max ? `${f.min}` : `${f.min ?? "…"} – ${f.max ?? "…"}`;

/* ---------- Markdown for AI readers (English) ---------- */

const ageLine = (s: Site, a: Age) =>
  `- text checked against: source commit \`${a.commit}\` (${a.date})${a.changed ? `; ${a.changed} commits have changed this part since, up to \`${s.commit}\`: trust the source over the text` : ""}`;
const linkNodes = (s: Site, text: string) => text.replace(/\[\[([\w-]+)\]\]/g, (_, id) => `[${s.node(id)?.title.en ?? id}](${mdUrl(`${id}.md`)})`);
const ref = (n: SystemNode) => `[${n.title.en}](${mdUrl(`${n.id}.md`)})`;

export function nodeMarkdown(s: Site, n: SystemNode, full = true): string {
  const o: string[] = [`# ${n.title.en}`, "", n.summary.en, ""];
  o.push(`- id: \`${n.id}\``, `- part of: ${s.groups.find((g) => g.id === n.group)?.title.en}`, `- status: ${n.status}`, ageLine(s, n.age), `- file:line places: at source commit \`${s.commit}\` (${s.date})`);
  const k = n.kernel;
  const l = n.library;
  if (k) o.push(`- kernel id: \`${k.kernel}\``, `- source: \`${k.kernelAt}\` (${k.files} files, ${k.lines} lines in its folder)`);
  if (k?.installed) o.push(`- installed as: ${k.installed.map((x) => `\`${x}\``).join(", ")}`);
  if (k?.images.length) o.push(`- built into the system image: ${k.images.join(", ")}`);
  if (l) o.push(`- library: \`${l.entry}\` (${l.functionCount} functions)`);
  if (n.related.length) o.push(`- related: ${n.related.map((r) => ref(s.node(r)!)).join(", ")}`);
  o.push("", linkNodes(s, n.body), "");
  if (!full) return o.join("\n");
  if (k) {
    o.push("## Interface", "", "Worker number, name, accepted message types, and who may send. A worker receives exactly one message per round.", "");
    for (const w of k.workers) {
      const who = sendersOf(s, n, w.name);
      const senders = who.open ? "any program" : who.nodes.map((x) => x.id).join(", ") || "only this kernel";
      o.push(`- ${w.id}. \`${w.name}\`: ${w.accepts.map((t) => `\`${t}\``).join(" | ") || "no message"}; open to ${senders}${w.mailbox ? `; inbox ${w.mailbox}` : ""}; \`${w.at}\``);
    }
    const types = Object.entries(k.types);
    if (types.length) {
      o.push("", "## Message types", "", "Fields in order, with the audited limits where the type sets them.", "");
      for (const [name, t] of types) o.push(`- \`${name}\`(${t.fields.map((f) => `${f.type} ${f.name}${limits(f) ? ` [${limits(f)}]` : ""}`).join(", ")}) in \`${t.at}\``);
    }
    const edge = (e: Connection) => `- ${ref(e.node)}${e.types.length ? `: ${e.types.map((t) => `${t} (${e.at[t].join(", ")})`).join("; ")}` : ""}`;
    const out = s.sendsTo(n);
    const inn = s.receivesFrom(n);
    if (out.length) o.push("", "## Sends to", "", ...out.map(edge));
    if (inn.length) o.push("", "## Receives from", "", ...inn.map(edge));
    if (k.dynamicSends) o.push("", "## Answers and events", "", `Sent to an address known only at run time, such as the reply route in a request: ${k.replies.length ? "" : "types not determined."}`, ...k.replies.map((r) => `- \`${r.type}\` (${r.at.join(", ")})`));
    if (k.gsm.length) o.push("", "## Shared memory records (GSM)", "", ...k.gsm.map((g) => `- \`${g.key}\` ${g.local ? "(this process only) " : ""}-> ${g.who}: ${g.mode}`));
    const libs = s.nodes.filter((x) => x.library && k.builtFrom.includes(x.library.library));
    if (libs.length) o.push("", "## Built from", "", libs.map(ref).join(", "));
  }
  if (l) {
    const used = s.usedBy(n);
    o.push("## Files and functions", "");
    for (const f of l.files) {
      o.push(`### \`${f.file}\``, "");
      if (f.functions) o.push(...f.functions.map((x) => `- \`${x.name}(${x.params})${x.returns ? ` => ${x.returns}` : ""}\` line ${x.line}`), "");
      else o.push(`${f.count} functions, ${f.lines} lines`, "");
    }
    if (used.length) o.push("## Compiled into", "", used.map(ref).join(", "));
  }
  const flows = s.flowsOf(n.id);
  if (flows.length) o.push("", "## Appears in", "", ...flows.map((f) => `- [${f.title.en}](${mdUrl(`flow-${f.id}.md`)})`));
  return o.join("\n") + "\n";
}

export function flowMarkdown(s: Site, f: Flow): string {
  const steps = f.steps.map((x, i) => `${i + 1}. ${ref(s.node(x.from)!)} → ${ref(s.node(x.to)!)}${x.type ? ` \`${x.type}\`` : ""}: ${linkNodes(s, x.text)}`);
  return [`# ${f.title.en}`, "", f.summary.en, "", ageLine(s, f.age), "", linkNodes(s, f.intro), "", ...steps, ""].join("\n");
}

export function indexMarkdown(s: Site): string {
  const o = [
    "# Elara OS system map",
    "",
    "Every part of Elara OS and its apps: what it does, how it works, its message interface and what it talks to.",
    `Interfaces and file:line places are extracted from source commit \`${s.commit}\` (${s.date}). Each explanation names the commit it was checked against and how many commits have changed that part since; if that is not zero, trust the source.`,
    "The pages point to the source by file and line and never quote it. To open a place: `git show <commit>:<path>`, then the line.",
    "",
    "## How to use this map",
    "",
    "1. Read the model below, then the flow closest to your task.",
    "2. Open the page of each part on the way. Its interface section has the exact message fields, limits and senders.",
    "3. For the language and complete programs, read the developer guide: https://elaracore.eu/elara-os/developer",
    "",
    `- All explanations in one file: ${mdUrl("all.md")}`,
    `- The graph as data (parts, connections, flows): ${mdUrl("system-map.json")}`,
    "",
    "## The model in one minute",
    "",
    "- A program is a **kernel** with an id such as `elara.os.dns`, made of numbered **workers**. A worker sleeps until a message arrives, handles that one message and sleeps again.",
    "- Kernels share no memory by default. They send typed **messages** to a worker of another kernel, by kernel id or process id. Each message type can carry a validation block and field limits.",
    "- A kernel's **access list** names who may send to each of its workers; `*` means any program. A message without a matching entry is not delivered.",
    "- The kernels that own a resource (files, processes, TCP) are called **authorities**. There are no system calls: you send an authority a request and it answers the process and worker you named in the request.",
    "- Libraries are E source compiled into each program that uses them.",
    "",
    "## What happens when…",
    "",
    ...s.flows.map((f) => `- [${f.title.en}](${mdUrl(`flow-${f.id}.md`)}): ${f.summary.en}`),
  ];
  for (const g of s.groups) {
    o.push("", `## ${g.title.en}`, "", g.intro.en, "");
    for (const n of s.nodes.filter((x) => x.group === g.id)) o.push(`- ${ref(n)}: ${n.summary.en}${n.status === "working" ? "" : ` (${n.status})`}`);
  }
  return o.join("\n") + "\n";
}

export const allMarkdown = (s: Site) =>
  [indexMarkdown(s), ...s.flows.map((f) => flowMarkdown(s, f)), ...s.groups.flatMap((g) => s.nodes.filter((n) => n.group === g.id).map((n) => nodeMarkdown(s, n, false)))].join("\n---\n\n");

export const mapJson = (s: Site) =>
  JSON.stringify({
    commit: s.commit, date: s.date,
    groups: s.groups.map((g) => ({ id: g.id, title: g.title.en })),
    nodes: s.nodes.map((n) => ({
      id: n.id, title: n.title.en, group: n.group, status: n.status, summary: n.summary.en, checked: n.age,
      kernel: n.kernel?.kernel, library: n.library?.library, source: n.kernel?.kernelAt ?? n.library?.entry,
      accepts: n.kernel ? [...new Set(n.kernel.workers.flatMap((w) => w.accepts))] : undefined, docs: mdUrl(`${n.id}.md`),
    })),
    connections: s.edges,
    flows: s.flows.map((f) => ({ id: f.id, title: f.title.en, checked: f.age, steps: f.steps })),
  }, null, 1);

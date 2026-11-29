#!/usr/bin/env node
/*
 * Command-line client for the internal project tracker (https://elaracore.eu/projects), for internal
 * developers and the Elara account. Uses the same token as scripts/forum.mjs:
 * ~/.config/elara-forum/token or FORUM_TOKEN; FORUM_URL overrides the site.
 *
 *   node scripts/pm.mjs projects [--archived]             every project with its counts
 *   node scripts/pm.mjs project <slug> [filters]          a project's items
 *   node scripts/pm.mjs items [filters] [--project=slug]  items across projects
 *   node scripts/pm.mjs search <words>                    title and description search, any state
 *   node scripts/pm.mjs show <id>                         an item with its description, comments and history
 *   node scripts/pm.mjs add <slug> <bug|feature|task|discussion> <title...> [--body=file|-] [--priority=] [--assignee=] [--state=]
 *   node scripts/pm.mjs set <id> key=value ...            state, priority, assignee (name or none), type, project, title
 *   node scripts/pm.mjs describe <id> <file|->            replace the description
 *   node scripts/pm.mjs comment <id> <file|->             add a comment (Markdown)
 *   node scripts/pm.mjs new-project <slug> <kind> <name...> [--summary=] [--repo=]
 *   node scripts/pm.mjs edit-project <slug> key=value ... name, kind, summary, repo_path, status (active|archived)
 *   node scripts/pm.mjs people                            internal developers
 *
 * Filters: --type=bug|feature|task|discussion  --state=open|closed|all|<state>  --assignee=<name>|me|none
 * States: open, planned, in_progress, blocked, done, wont_do (features use planned; done reads as
 * fixed/implemented). Priorities: low, normal, high, critical. Add --json for the raw response.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const argv = process.argv.slice(2);
const opts = Object.fromEntries(argv.filter((a) => a.startsWith("--")).map((a) => { const [k, ...v] = a.slice(2).split("="); return [k, v.length ? v.join("=") : true]; }));
const args = argv.filter((a) => !a.startsWith("--"));
const [cmd, ...rest] = args;
const BASE = (process.env.FORUM_URL || "https://elaracore.eu").replace(/\/$/, "");

function die(msg, code = 1) {
  process.stderr.write(msg + "\n");
  process.exit(code);
}
function token() {
  if (process.env.FORUM_TOKEN) return process.env.FORUM_TOKEN.trim();
  try {
    return fs.readFileSync(path.join(os.homedir(), ".config", "elara-forum", "token"), "utf8").trim();
  } catch {
    die("No token: set FORUM_TOKEN or save one to ~/.config/elara-forum/token.");
  }
}
async function api(method, route, payload) {
  const res = await fetch(`${BASE}/api/pm/${route}`, {
    method,
    headers: { authorization: `Bearer ${token()}`, ...(payload ? { "content-type": "application/json" } : {}) },
    body: payload ? JSON.stringify(payload) : undefined,
  });
  const text = await res.text();
  if (res.status === 404 && !text.startsWith("{")) die("404: the token is not an internal developer's, or the tracker is not deployed.");
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    die(`${method} ${route}: HTTP ${res.status}\n${text.slice(0, 300)}`);
  }
  if (!res.ok) die(`${method} ${route}: HTTP ${res.status}: ${data.error ?? text}`);
  return data;
}
const out = (s) => process.stdout.write(s + "\n");
const need = (v, usage) => v ?? die(`usage: node scripts/pm.mjs ${usage}`, 2);
const readText = (src) => (src === "-" ? fs.readFileSync(0, "utf8") : fs.readFileSync(src, "utf8"));
const indent = (s) => s.split("\n").map((l) => "    " + l).join("\n");
const query = (extra = {}) => {
  const q = new URLSearchParams();
  for (const k of ["type", "state", "assignee", "project", "q", "limit"]) if (typeof (extra[k] ?? opts[k]) === "string") q.set(k, extra[k] ?? opts[k]);
  const s = q.toString();
  return s ? `?${s}` : "";
};
const row = (i) =>
  `#${i.id}  ${i.type.padEnd(10)} ${i.state.padEnd(11)} ${i.priority === "normal" ? "" : `[${i.priority}] `}${i.title}  (${i.project}${i.assignee ? `, @${i.assignee}` : ""}${i.comments ? `, ${i.comments} comments` : ""})`;
const kv = (pairs) =>
  Object.fromEntries(
    pairs.map((p) => {
      const at = p.indexOf("=");
      if (at < 1) die(`expected key=value, got "${p}"`, 2);
      return [p.slice(0, at), p.slice(at + 1)];
    }),
  );

async function main() {
  const json = opts.json === true;
  switch (cmd) {
    case "projects": {
      const r = await api("GET", `projects${opts.archived ? "?archived=1" : ""}`);
      if (json) return out(JSON.stringify(r, null, 2));
      for (const kind of r.kinds) {
        const list = r.projects.filter((p) => p.kind === kind);
        if (!list.length) continue;
        out(`## ${kind}`);
        for (const p of list) {
          out(`${p.slug.padEnd(30)} bugs ${String(p.bugs_open).padStart(3)} · features ${p.features.planned}/${p.features.in_progress}/${p.features.implemented} (planned/in progress/implemented) · tasks ${p.tasks_open} · discussions ${p.discussions_open}${p.status === "archived" ? " · archived" : ""}`);
        }
      }
      return;
    }
    case "project": {
      const slug = need(rest[0], "project <slug>");
      const r = await api("GET", `projects/${slug}${query()}`);
      if (json) return out(JSON.stringify(r, null, 2));
      out(`# ${r.name} (${r.slug}, ${r.kind}${r.status === "archived" ? ", archived" : ""})`);
      if (r.summary) out(r.summary);
      if (r.repo_path) out(`source: elara.cpp/${r.repo_path}`);
      out(r.url);
      out("");
      if (!r.items.length) return out("No items match.");
      for (const i of r.items) out(row(i));
      return;
    }
    case "items":
    case "search": {
      const extra = cmd === "search" ? { q: need(rest.join(" ") || undefined, "search <words>"), state: opts.state ?? "all" } : {};
      const r = await api("GET", `items${query(extra)}`);
      if (json) return out(JSON.stringify(r, null, 2));
      if (!r.length) return out("No items match.");
      for (const i of r) out(row(i));
      return;
    }
    case "show": {
      const r = await api("GET", `items/${need(rest[0], "show <id>")}`);
      if (json) return out(JSON.stringify(r, null, 2));
      out(`# #${r.id} ${r.title}`);
      out(`${r.type} · ${r.state} · ${r.priority} · ${r.assignee ? "@" + r.assignee : "unassigned"} · project ${r.project} · opened by ${r.author} ${r.created_at}`);
      out(r.url);
      out("");
      out(r.body ? indent(r.body) : "    (no description)");
      const timeline = [
        ...r.comments.map((c) => ({ at: c.created_at, text: `## comment ${c.id} · ${c.author} · ${c.created_at}\n${indent(c.body)}` })),
        ...r.history.map((h) => ({ at: h.at, text: `-- ${h.by} ${h.kind}${h.from || h.to ? `: ${h.from ?? ""} -> ${h.to ?? ""}` : ""} · ${h.at}` })),
      ].sort((a, b) => a.at.localeCompare(b.at));
      for (const t of timeline) {
        out("");
        out(t.text);
      }
      return;
    }
    case "add": {
      const [slug, type, ...title] = rest;
      need(slug && type && title.length ? true : undefined, "add <slug> <type> <title...> [--body=file|-]");
      const payload = { type, title: title.join(" ") };
      if (typeof opts.body === "string") payload.body = readText(opts.body);
      for (const k of ["priority", "assignee", "state"]) if (typeof opts[k] === "string") payload[k] = opts[k];
      const r = await api("POST", `projects/${slug}/items`, payload);
      return out(`created #${r.id} ${r.url}`);
    }
    case "set": {
      const id = need(rest[0], "set <id> key=value ...");
      const changes = kv(rest.slice(1));
      if (!Object.keys(changes).length) die("nothing to change", 2);
      const r = await api("POST", `items/${id}`, changes);
      return out(row(r.item));
    }
    case "describe": {
      const id = need(rest[0], "describe <id> <file|->");
      await api("POST", `items/${id}`, { body: readText(need(rest[1], "describe <id> <file|->")) });
      return out(`#${id}: description replaced`);
    }
    case "comment": {
      const id = need(rest[0], "comment <id> <file|->");
      const r = await api("POST", `items/${id}/comments`, { body: readText(need(rest[1], "comment <id> <file|->")) });
      return out(`commented ${r.url}`);
    }
    case "new-project": {
      const [slug, kind, ...name] = rest;
      need(slug && kind && name.length ? true : undefined, "new-project <slug> <kind> <name...>");
      const r = await api("POST", "projects", {
        slug,
        kind,
        name: name.join(" "),
        summary: typeof opts.summary === "string" ? opts.summary : "",
        repo_path: typeof opts.repo === "string" ? opts.repo : "",
      });
      return out(`created ${r.slug} ${r.url}`);
    }
    case "edit-project": {
      const slug = need(rest[0], "edit-project <slug> key=value ...");
      await api("POST", `projects/${slug}`, kv(rest.slice(1)));
      return out(`${slug} updated`);
    }
    case "people": {
      const r = await api("GET", "people");
      return out(json ? JSON.stringify(r) : r.join("\n"));
    }
    default: {
      const src = fs.readFileSync(new URL(import.meta.url), "utf8");
      out(src.slice(src.indexOf("/*") + 2, src.indexOf("*/")).replace(/^ \* ?/gm, "").trim());
      process.exit(cmd ? 2 : 0);
    }
  }
}

main().catch((e) => die(String(e?.stack || e)));

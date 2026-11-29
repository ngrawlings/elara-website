#!/usr/bin/env node
/*
 * Command-line client for the Elara community forum's admin API, written for people and for
 * AI assistants (Claude Code) clearing the moderation queue and answering questions.
 *
 * Setup: create a token on https://elaracore.eu/elara-os/community/admin and save it to
 * ~/.config/elara-forum/token (or set FORUM_TOKEN). FORUM_URL overrides the site
 * (default https://elaracore.eu; use http://localhost:3000 for a local server).
 *
 *   node scripts/forum.mjs stats
 *   node scripts/forum.mjs queue                       waiting posts, with full text
 *   node scripts/forum.mjs approve <post_id> [...]     approve one or more
 *   node scripts/forum.mjs reject <post_id> [reason]   the reason is shown to the author
 *   node scripts/forum.mjs remove <post_id> [reason]   take down a published post
 *   node scripts/forum.mjs awaiting [--lang=es]        open topics waiting for the team
 *   node scripts/forum.mjs show <topic_id>             a whole thread, with any poll's results
 *   node scripts/forum.mjs search <words> [--lang=de]
 *   node scripts/forum.mjs reply <topic_id> <file.md | ->  [--human]
 *                                                     post an answer (marked AI-assisted unless --human)
 *   node scripts/forum.mjs solve <topic_id> <post_id | none>
 *   node scripts/forum.mjs lock|unlock <topic_id>
 *   node scripts/forum.mjs topic <file.json>           start a topic, optionally with a poll:
 *       {"lang": "en", "category": "polls", "title": "...", "body": "markdown",
 *        "poll": {"question": "...", "options": ["...", "..."], "multi": false, "closes_at": "2027-01-31T23:59:00Z"}}
 *   node scripts/forum.mjs close-poll|reopen-poll <topic_id>
 *
 * Each language (en, es, de) has its own forum. Answer a topic in its own language.
 *   node scripts/forum.mjs ban|unban <username>
 *
 * Add --json to any read command for the raw API response.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const argv = process.argv.slice(2);
const flags = new Set(argv.filter((a) => a.startsWith("--")));
const langFlag = argv.find((a) => a.startsWith("--lang="))?.slice(7);
const langQuery = langFlag ? `lang=${encodeURIComponent(langFlag)}` : "";
const args = argv.filter((a) => !a.startsWith("--"));
const [cmd, ...rest] = args;

const BASE = (process.env.FORUM_URL || "https://elaracore.eu").replace(/\/$/, "");

function token() {
  if (process.env.FORUM_TOKEN) return process.env.FORUM_TOKEN.trim();
  const file = path.join(os.homedir(), ".config", "elara-forum", "token");
  try {
    return fs.readFileSync(file, "utf8").trim();
  } catch {
    die(`No token. Create one on ${BASE}/elara-os/community/admin and save it to ${file}, or set FORUM_TOKEN.`);
  }
}

function die(msg, code = 1) {
  process.stderr.write(msg + "\n");
  process.exit(code);
}

async function api(method, route, payload) {
  const res = await fetch(`${BASE}/api/forum/${route}`, {
    method,
    headers: { authorization: `Bearer ${token()}`, ...(payload ? { "content-type": "application/json" } : {}) },
    body: payload ? JSON.stringify(payload) : undefined,
  });
  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    die(`${method} ${route}: HTTP ${res.status}\n${text.slice(0, 500)}`);
  }
  if (!res.ok) die(`${method} ${route}: HTTP ${res.status}: ${data.error ?? text}`);
  return data;
}

const out = (s) => process.stdout.write(s + "\n");
const indent = (s) => s.split("\n").map((l) => "    " + l).join("\n");
const need = (v, usage) => v ?? die(`usage: node scripts/forum.mjs ${usage}`, 2);

async function main() {
  switch (cmd) {
    case "stats": {
      const s = await api("GET", "stats");
      if (flags.has("--json")) return out(JSON.stringify(s, null, 2));
      return out(`pending ${s.pending} · topics ${s.topics} · members ${s.members} · approval needed for a member's first ${s.approval_threshold} posts`);
    }
    case "queue": {
      const q = await api("GET", "queue");
      if (flags.has("--json")) return out(JSON.stringify(q, null, 2));
      if (!q.length) return out("Queue is empty.");
      for (const p of q) {
        out(`## post ${p.post_id} · ${p.kind} · [${p.lang}] topic ${p.topic_id}: ${p.topic_title}`);
        out(`category ${p.category} · by ${p.author} <${p.author_email}>${p.author_email_verified ? "" : " (email unverified)"}${p.author_signs_in_with_google ? " (Google)" : ""} · joined ${p.author_joined.slice(0, 10)} · ${p.author_approved_posts} approved, ${p.author_pending_posts} waiting · ${p.created_at}`);
        out(p.url);
        out(indent(p.body));
        out("");
      }
      return out(`${q.length} waiting.`);
    }
    case "approve": {
      if (!rest.length) need(undefined, "approve <post_id> [...]");
      for (const id of rest) {
        await api("POST", `posts/${id}/approve`);
        out(`approved ${id}`);
      }
      return;
    }
    case "reject":
    case "remove": {
      const id = need(rest[0], `${cmd} <post_id> [reason]`);
      await api("POST", `posts/${id}/${cmd}`, { reason: rest.slice(1).join(" ") || undefined });
      return out(`${cmd === "reject" ? "rejected" : "removed"} ${id}`);
    }
    case "awaiting": {
      const list = await api("GET", `awaiting${langQuery ? "?" + langQuery : ""}`);
      if (flags.has("--json")) return out(JSON.stringify(list, null, 2));
      if (!list.length) return out("Nothing is waiting for an answer.");
      for (const t of list) out(`topic ${t.topic_id} · [${t.lang}] ${t.category} · ${t.replies} replies · last by ${t.last_post_by} ${t.last_post_at.slice(0, 16)} · ${t.title}`);
      return;
    }
    case "search": {
      const list = await api("GET", `topics?q=${encodeURIComponent(need(rest.join(" ") || undefined, "search <words>"))}${langQuery ? "&" + langQuery : ""}`);
      if (flags.has("--json")) return out(JSON.stringify(list, null, 2));
      if (!list.length) return out("No matches.");
      for (const t of list) out(`topic ${t.topic_id} · [${t.lang}] ${t.category}${t.poll ? " · poll" : ""}${t.solved ? " · solved" : ""} · ${t.replies} replies · ${t.title}`);
      return;
    }
    case "show": {
      const t = await api("GET", `topics/${need(rest[0], "show <topic_id>")}`);
      if (flags.has("--json")) return out(JSON.stringify(t, null, 2));
      out(`# ${t.title}`);
      out(`topic ${t.topic_id} · [${t.lang}] ${t.category} · ${t.status}${t.locked ? " · closed" : ""}${t.solved_post_id ? ` · solved by post ${t.solved_post_id}` : ""}`);
      out(t.url);
      if (t.poll) {
        out("");
        out(`## poll: ${t.poll.question} (${t.poll.open ? "open" : "closed"}${t.poll.closes_at ? `, closes ${t.poll.closes_at}` : ""}, ${t.poll.multi ? "multiple choice" : "single choice"}, ${t.poll.voters} voters)`);
        for (const o of t.poll.options) out(`    ${String(o.votes).padStart(4)}  ${o.label}`);
      }
      for (const p of t.posts) {
        out("");
        out(`## post ${p.post_id} · ${p.author}${p.author_is_team ? " (Elara team)" : ""}${p.opening_post ? " · opening post" : ""}${p.status !== "published" ? ` · ${p.status}` : ""}${p.ai_assisted ? " · AI-assisted" : ""} · ${p.created_at}`);
        out(indent(p.body));
      }
      return;
    }
    case "reply": {
      const id = need(rest[0], "reply <topic_id> <file.md | ->");
      const src = need(rest[1], "reply <topic_id> <file.md | ->");
      const text = src === "-" ? fs.readFileSync(0, "utf8") : fs.readFileSync(src, "utf8");
      const r = await api("POST", `topics/${id}/reply`, { body: text, ai_assisted: !flags.has("--human") });
      return out(`posted ${r.post_id} (${r.status}) ${r.url}`);
    }
    case "solve": {
      const id = need(rest[0], "solve <topic_id> <post_id | none>");
      const post = need(rest[1], "solve <topic_id> <post_id | none>");
      await api("POST", `topics/${id}/solve`, { post_id: post === "none" ? null : Number(post) });
      return out(post === "none" ? `topic ${id}: answer cleared` : `topic ${id}: post ${post} marked as the answer`);
    }
    case "topic": {
      const spec = JSON.parse(fs.readFileSync(need(rest[0], "topic <file.json>"), "utf8"));
      const r = await api("POST", "topics", spec);
      return out(`created topic ${r.topic_id} (${r.status}) ${r.url}`);
    }
    case "close-poll":
    case "reopen-poll": {
      const id = need(rest[0], `${cmd} <topic_id>`);
      await api("POST", `topics/${id}/poll`, { closed: cmd === "close-poll" });
      return out(`topic ${id}: poll ${cmd === "close-poll" ? "closed" : "reopened"}`);
    }
    case "lock":
    case "unlock": {
      const id = need(rest[0], `${cmd} <topic_id>`);
      await api("POST", `topics/${id}/lock`, { locked: cmd === "lock" });
      return out(`topic ${id} ${cmd === "lock" ? "closed" : "reopened"}`);
    }
    case "ban":
    case "unban": {
      const name = need(rest[0], `${cmd} <username>`);
      await api("POST", `users/${encodeURIComponent(name)}/${cmd}`);
      return out(`${name} ${cmd === "ban" ? "banned" : "unbanned"}`);
    }
    default: {
      const src = fs.readFileSync(new URL(import.meta.url), "utf8");
      out(src.slice(src.indexOf("/*") + 2, src.indexOf("*/")).replace(/^ \* ?/gm, "").trim());
      process.exit(cmd ? 2 : 0);
    }
  }
}

main().catch((e) => die(String(e?.stack || e)));

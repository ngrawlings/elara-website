#!/usr/bin/env node
/*
 * Server-side forum administration, run on the machine that holds the database.
 * Used to make the first admin and to issue an API token without the web page.
 *
 *   node scripts/forum-admin.mjs promote <username>        make a registered member an admin
 *   node scripts/forum-admin.mjs demote <username>
 *   node scripts/forum-admin.mjs token <username> [label]  print a new API token for an admin
 *   node scripts/forum-admin.mjs create-assistant [name] [email]
 *                                                          create the assistant account (default "Elara",
 *                                                          elara@elaracore.eu) and print an API token for it
 *   node scripts/forum-admin.mjs internal <username>       give an account the internal project tracker (/projects)
 *   node scripts/forum-admin.mjs external <username>       take it away again
 *   node scripts/forum-admin.mjs users                     list members
 *   node scripts/forum-admin.mjs verify <username>         mark a member's email as verified by hand
 *   node scripts/forum-admin.mjs outbox [--all]            mail waiting for delivery (or all mail)
 *
 * On elaracore.eu:
 *   cd /srv/elara-silicon/app && runuser -u web -- env FORUM_DB=/srv/elara-silicon/data/forum.db node scripts/forum-admin.mjs promote <you>
 *
 * The database is created by the site on first use; open the forum once before running this.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";

const file = process.env.FORUM_DB || path.join(process.cwd(), ".data", "forum.db");
if (!fs.existsSync(file)) {
  console.error(`No database at ${file}. Open the forum in a browser once (or set FORUM_DB).`);
  process.exit(1);
}
const db = new Database(file);
db.pragma("busy_timeout = 5000");

const [cmd, name, ...rest] = process.argv.slice(2);
const user = (n) => db.prepare("SELECT id, username, role FROM users WHERE username = ?").get(n);

switch (cmd) {
  case "promote":
  case "demote": {
    const u = user(name);
    if (!u) throw new Error(`no member called ${name}`);
    db.prepare("UPDATE users SET role = ? WHERE id = ?").run(cmd === "promote" ? "admin" : "user", u.id);
    console.log(`${u.username} is now ${cmd === "promote" ? "an admin" : "a member"}`);
    break;
  }
  case "token": {
    const u = user(name);
    if (!u || u.role !== "admin") throw new Error(`${name} is not an admin`);
    const token = "efa_" + crypto.randomBytes(32).toString("base64url");
    const hash = crypto.createHash("sha256").update(token).digest("hex");
    db.prepare("INSERT INTO api_tokens (token_hash, user_id, label, created_at) VALUES (?, ?, ?, ?)").run(hash, u.id, rest.join(" ") || "cli", Date.now());
    console.log(token);
    break;
  }
  case "create-assistant": {
    // A team account for the AI helper: no password and no Google link, so it cannot sign in on the
    // website at all; it acts only through API tokens. Its address is never mailed.
    const username = name || "Elara";
    const email = rest[0] || "elara@elaracore.eu";
    let u = user(username);
    if (!u) {
      const now = Date.now();
      db.prepare("INSERT INTO users (username, email, password_hash, role, email_verified_at, created_at) VALUES (?, ?, '', 'admin', ?, ?)").run(username, email, now, now);
      u = user(username);
      console.error(`created ${username} (team account, no web sign-in)`);
    } else if (u.role !== "admin") {
      throw new Error(`${username} exists and is not a team account`);
    }
    const token = "efa_" + crypto.randomBytes(32).toString("base64url");
    db.prepare("INSERT INTO api_tokens (token_hash, user_id, label, created_at) VALUES (?, ?, ?, ?)").run(
      crypto.createHash("sha256").update(token).digest("hex"), u.id, "assistant", Date.now());
    console.log(token);
    break;
  }
  case "users": {
    const rows = db
      .prepare("SELECT username, email, role, status, created_at, email_verified_at, google_sub IS NOT NULL AS google, is_internal FROM users ORDER BY id")
      .all();
    for (const u of rows) {
      const verified = u.email_verified_at ? "verified" : "unverified";
      console.log(`${u.username}\t${u.email}\t${u.role}\t${u.status}\t${verified}${u.google ? "\tgoogle" : ""}${u.is_internal ? "\tinternal" : ""}\t${new Date(u.created_at).toISOString().slice(0, 10)}`);
    }
    break;
  }
  case "internal":
  case "external": {
    const r = db.prepare("UPDATE users SET is_internal = ? WHERE username = ?").run(cmd === "internal" ? 1 : 0, name);
    console.log(r.changes ? `${name} is now ${cmd === "internal" ? "an internal developer" : "not an internal developer"}` : `no member called ${name}`);
    break;
  }
  case "verify": {
    const r = db.prepare("UPDATE users SET email_verified_at = ? WHERE username = ? AND email_verified_at IS NULL").run(Date.now(), name);
    console.log(r.changes ? `${name}: email marked as verified` : `${name}: no such member, or already verified`);
    break;
  }
  case "outbox": {
    const all = process.argv.includes("--all");
    const rows = db.prepare(`SELECT * FROM mail_outbox ${all ? "" : "WHERE sent_at IS NULL"} ORDER BY id`).all();
    for (const m of rows) {
      console.log(`--- #${m.id} ${new Date(m.created_at).toISOString()} to ${m.to_addr}${m.sent_at ? " (sent)" : ""}${m.error ? ` (error: ${m.error})` : ""}`);
      console.log(`Subject: ${m.subject}\n\n${m.body}\n`);
    }
    console.log(`${rows.length} message(s)`);
    break;
  }
  default: {
    const src = fs.readFileSync(new URL(import.meta.url), "utf8");
    console.log(src.slice(src.indexOf("/*") + 2, src.indexOf("*/")).replace(/^ \* ?/gm, "").trim());
  }
}

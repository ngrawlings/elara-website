#!/usr/bin/env node
/*
 * Build the IP ranges of the Restricted Jurisdictions for the Elara OS download filter.
 *
 *   node scripts/update-geoip.mjs [--out FILE] [--month YYYY-MM]
 *
 * Downloads DB-IP's free "IP to City Lite" database (CC BY 4.0, https://db-ip.com), keeps only the ranges whose
 * country, or country + state, is listed in src/content/restricted-jurisdictions.json, merges neighbours and writes
 * them as JSON. Default output: $GEOIP_FILE, else .data/geoip-restricted.json. deploy.sh runs this on the server
 * when the file is missing, older than 30 days or older than the jurisdiction list.
 */
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { Readable } from "node:stream";
import zlib from "node:zlib";

const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
const root = path.join(path.dirname(new URL(import.meta.url).pathname), "..");
const out = opt("--out") || process.env.GEOIP_FILE || path.join(root, ".data", "geoip-restricted.json");
const list = JSON.parse(fs.readFileSync(path.join(root, "src/content/restricted-jurisdictions.json"), "utf8"));

const countries = new Set(list.entries.filter((e) => !e.region).map((e) => e.country));
const regions = new Set(list.entries.filter((e) => e.region).map((e) => `${e.country}|${e.region}`));

function months() {
  if (opt("--month")) return [opt("--month")];
  const d = new Date();
  const m = (x) => x.toISOString().slice(0, 7);
  const prev = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - 1, 1));
  return [m(d), m(prev)];
}

function splitCsv(line) {
  const f = [];
  let cur = "", q = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (q) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') q = false;
      else cur += ch;
    } else if (ch === '"') q = true;
    else if (ch === ",") { f.push(cur); cur = ""; }
    else cur += ch;
  }
  f.push(cur);
  return f;
}

function v4(ip) { return ip.split(".").reduce((a, o) => a * 256 + Number(o), 0); }
function v6hex(ip) {
  let [h, t] = ip.split("::");
  const hs = h ? h.split(":") : [];
  const ts = t !== undefined ? (t ? t.split(":") : []) : [];
  const fill = t !== undefined ? Array(8 - hs.length - ts.length).fill("0") : [];
  return [...hs, ...fill, ...ts].map((g) => g.padStart(4, "0")).join("").toLowerCase();
}

let res;
let used;
for (const m of months()) {
  const url = `https://download.db-ip.com/free/dbip-city-lite-${m}.csv.gz`;
  res = await fetch(url);
  if (res.ok) { used = m; break; }
}
if (!res?.ok) { console.error("could not download the DB-IP city lite database"); process.exit(1); }

const r4 = [], r6 = [];
const rl = readline.createInterface({ input: Readable.fromWeb(res.body).pipe(zlib.createGunzip()), crlfDelay: Infinity });
let rows = 0;
for await (const line of rl) {
  rows++;
  const [start, end, , country, state] = splitCsv(line);
  if (!(countries.has(country) || regions.has(`${country}|${state}`))) continue;
  if (start.includes(":")) r6.push([v6hex(start), v6hex(end)]);
  else r4.push([v4(start), v4(end)]);
}
if (rows < 1_000_000) { console.error(`only ${rows} rows read; refusing to write a partial filter`); process.exit(1); }

r4.sort((a, b) => a[0] - b[0]);
r6.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
const merge4 = [];
for (const r of r4) { const l = merge4.at(-1); if (l && r[0] <= l[1] + 1) l[1] = Math.max(l[1], r[1]); else merge4.push([...r]); }
const merge6 = [];
for (const r of r6) {
  const l = merge6.at(-1);
  if (l && BigInt("0x" + r[0]) <= BigInt("0x" + l[1]) + 1n) { if (r[1] > l[1]) l[1] = r[1]; } else merge6.push([...r]);
}

fs.mkdirSync(path.dirname(out), { recursive: true });
const tmp = `${out}.tmp`;
fs.writeFileSync(tmp, JSON.stringify({
  source: `DB-IP IP to City Lite ${used} (CC BY 4.0, https://db-ip.com)`,
  built: new Date().toISOString(),
  listUpdated: list.updated,
  codes: list.entries.map((e) => e.code),
  v4: merge4,
  v6: merge6,
}));
fs.renameSync(tmp, out);
console.log(`${out}: ${merge4.length} IPv4 and ${merge6.length} IPv6 ranges for ${list.entries.map((e) => e.code).join(", ")} from ${rows} rows (${used})`);

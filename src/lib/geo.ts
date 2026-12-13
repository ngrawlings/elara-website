import "server-only";
import fs from "node:fs";
import path from "node:path";
import net from "node:net";

/*
 * IP filter for the Elara OS downloads: is an address inside a Restricted Jurisdiction?
 * The ranges come from scripts/update-geoip.mjs (DB-IP City Lite, CC BY 4.0), in GEOIP_FILE
 * (deploy.sh: /srv/elara-silicon/data/geoip-restricted.json; locally .data/geoip-restricted.json).
 * The file is reloaded when it changes. If it is missing, downloads stay closed (fail closed).
 */

type Ranges = { v4: [number, number][]; v6: [string, string][]; codes: string[]; mtime: number };
const g = globalThis as unknown as { __geo?: Ranges };

export function geoFile(): string {
  return process.env.GEOIP_FILE || path.join(process.cwd(), ".data", "geoip-restricted.json");
}

function load(): Ranges | null {
  const f = geoFile();
  let mtime: number;
  try {
    mtime = fs.statSync(f).mtimeMs;
  } catch {
    return null;
  }
  if (g.__geo?.mtime === mtime) return g.__geo;
  try {
    const j = JSON.parse(fs.readFileSync(f, "utf8"));
    g.__geo = { v4: j.v4, v6: j.v6, codes: j.codes, mtime };
    return g.__geo;
  } catch {
    return null;
  }
}

function find<T>(ranges: [T, T][], x: T): boolean {
  let lo = 0, hi = ranges.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const [a, b] = ranges[mid];
    if (x < a) hi = mid - 1;
    else if (x > b) lo = mid + 1;
    else return true;
  }
  return false;
}

function v6hex(ip: string): string {
  const [h, t] = ip.split("::");
  const hs = h ? h.split(":") : [];
  const ts = t !== undefined ? (t ? t.split(":") : []) : [];
  const fill = t !== undefined ? Array(8 - hs.length - ts.length).fill("0") : [];
  return [...hs, ...fill, ...ts].map((x) => x.padStart(4, "0")).join("").toLowerCase();
}

export type GeoResult = "allowed" | "blocked" | "unavailable";

/** Whether downloads are allowed from this address. Non-IP values (local development) are allowed. */
export function geoCheck(ip: string): GeoResult {
  const r = load();
  if (!r) return "unavailable";
  let a = ip.trim();
  const mapped = a.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/i);
  if (mapped) a = mapped[1];
  const kind = net.isIP(a);
  if (kind === 4) return find(r.v4, a.split(".").reduce((s, o) => s * 256 + Number(o), 0)) ? "blocked" : "allowed";
  if (kind === 6) return find(r.v6, v6hex(a.split("%")[0])) ? "blocked" : "allowed";
  return "allowed";
}

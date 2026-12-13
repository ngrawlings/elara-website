import "server-only";
import fs from "node:fs";
import path from "node:path";
import { cookies, headers } from "next/headers";
import { EULA_VERSION } from "@/content/eula";
import { EDITIONS } from "@/content/download";
import type { Lang } from "@/i18n/config";
import { db } from "./forum/db";
import { clientIp, newToken, sha256 } from "./forum/auth";
import { geoCheck, type GeoResult } from "./geo";

/*
 * Elara OS downloads, gated by the end user licence agreement.
 *
 * Accepting stores a random token in the elara_eula cookie and, in the forum database, its SHA-256 with the
 * agreement version and time (no IP address). A download is served only when the cookie's token was accepted
 * under the current EULA_VERSION; bumping the version makes everyone accept again.
 *
 * Images live outside the app folder, in DOWNLOADS_DIR (deploy.sh sets /srv/elara-silicon/downloads; locally
 * .data/downloads). An edition is offered once its file exists there.
 */

export const EULA_COOKIE = "elara_eula";
const COOKIE_DAYS = 365;

export function downloadsDir(): string {
  return process.env.DOWNLOADS_DIR || path.join(process.cwd(), ".data", "downloads");
}

/** Path of an edition's image if it is published, else null. Only files named in EDITIONS are ever served. */
export function editionPath(file: string): string | null {
  if (!EDITIONS.some((e) => e.file === file)) return null;
  const p = path.join(downloadsDir(), file);
  try {
    return fs.statSync(p).isFile() ? p : null;
  } catch {
    return null;
  }
}

export function editionSize(file: string): number | null {
  const p = editionPath(file);
  return p ? fs.statSync(p).size : null;
}

export type Acceptance = { version: string; acceptedAt: number } | null;

/** This browser's acceptance, whatever version it was for. */
export async function currentAcceptance(): Promise<Acceptance> {
  const token = (await cookies()).get(EULA_COOKIE)?.value;
  if (!token) return null;
  const row = db()
    .prepare("SELECT eula_version, accepted_at FROM eula_acceptances WHERE token_hash = ?")
    .get(sha256(token)) as { eula_version: string; accepted_at: number } | undefined;
  return row ? { version: row.eula_version, acceptedAt: row.accepted_at } : null;
}

/** The token hash if this browser accepted the current version of the agreement. */
export async function validAcceptanceHash(): Promise<string | null> {
  const token = (await cookies()).get(EULA_COOKIE)?.value;
  if (!token) return null;
  const h = sha256(token);
  const row = db().prepare("SELECT 1 FROM eula_acceptances WHERE token_hash = ? AND eula_version = ?").get(h, EULA_VERSION);
  return row ? h : null;
}

export async function recordAcceptance(lang: Lang): Promise<void> {
  const token = newToken();
  db()
    .prepare("INSERT INTO eula_acceptances (token_hash, eula_version, lang, accepted_at) VALUES (?, ?, ?, ?)")
    .run(sha256(token), EULA_VERSION, lang, Date.now());
  (await cookies()).set(EULA_COOKIE, token, {
    httpOnly: true,
    secure: (await headers()).get("x-forwarded-proto") === "https",
    sameSite: "lax",
    path: "/",
    maxAge: COOKIE_DAYS * 86400,
  });
}

export function recordDownload(tokenHash: string, file: string): void {
  db().prepare("INSERT INTO eula_downloads (token_hash, file, created_at) VALUES (?, ?, ?)").run(tokenHash, file, Date.now());
}

/** The IP filter for this request: downloads are closed in Restricted Jurisdictions (EULA section 6). */
export async function downloadGeo(): Promise<GeoResult> {
  return geoCheck(await clientIp());
}

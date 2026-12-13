import { EULA_VERSION } from "@/content/eula";
import { isLang } from "@/i18n/config";
import { clientIp, rateLimit } from "@/lib/forum/auth";
import { downloadGeo, recordAcceptance } from "@/lib/download";

export const dynamic = "force-dynamic";

/**
 * POST /api/download/accept  {"version": "2026-12-13", "lang": "en", "eula": true, "territory": true}
 * Records that this browser accepted the current end user licence agreement and sets the elara_eula cookie.
 * Both confirmations must be true and the version must be the current one (an old page cannot accept old terms).
 */
export async function POST(req: Request) {
  if (!rateLimit(`eula:${await clientIp()}`, 20, 3600_000)) return Response.json({ error: "rate" }, { status: 429 });
  const geo = await downloadGeo();
  if (geo !== "allowed") return Response.json({ error: geo === "blocked" ? "restricted-jurisdiction" : "geo-unavailable" }, { status: geo === "blocked" ? 451 : 503 });
  let body: { version?: unknown; lang?: unknown; eula?: unknown; territory?: unknown };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "bad-request" }, { status: 400 });
  }
  if (body.eula !== true || body.territory !== true) return Response.json({ error: "not-accepted" }, { status: 400 });
  if (body.version !== EULA_VERSION) return Response.json({ error: "stale-version", version: EULA_VERSION }, { status: 409 });
  const lang = typeof body.lang === "string" && isLang(body.lang) ? body.lang : "en";
  await recordAcceptance(lang);
  return Response.json({ ok: true, version: EULA_VERSION });
}

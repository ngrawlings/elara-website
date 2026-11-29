import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { BASE } from "@/app/[lang]/elara-os/community/copy";
import { isLang, lp, type Lang } from "@/i18n/config";
import { clientIp, rateLimit } from "@/lib/forum/auth";
import { beginGoogle, googleEnabled } from "@/lib/forum/google";

export const dynamic = "force-dynamic";

/** GET /api/auth/google/start?lang=es&next=/elara-os/community/t/4 — sends the browser to Google. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const l = url.searchParams.get("lang") ?? "en";
  const lang: Lang = isLang(l) ? l : "en";
  const n = url.searchParams.get("next") ?? BASE;
  const next = n.startsWith(BASE) && !n.includes("//") ? n : BASE;
  if (!googleEnabled()) redirect(lp(lang, `${BASE}/login?error=google`));
  if (!rateLimit(`google:${await clientIp()}`, 20, 15 * 60_000)) redirect(lp(lang, `${BASE}/login?error=rate`));
  const { url: to, state } = beginGoogle(lang, next);
  const opts = {
    httpOnly: true,
    secure: (await headers()).get("x-forwarded-proto") === "https",
    sameSite: "lax" as const,
    path: "/api/auth/google",
    maxAge: 600,
  };
  const jar = await cookies();
  jar.set("elara_oauth_state", state, opts);
  jar.set("elara_oauth_lang", lang, opts); // so a failed sign-in returns to the right language
  redirect(to);
}

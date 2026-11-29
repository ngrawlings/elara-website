import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { BASE } from "@/app/[lang]/elara-os/community/copy";
import { isLang, lp, type Lang } from "@/i18n/config";
import { startSession } from "@/lib/forum/auth";
import { finishGoogle, resolveGoogle, type GoogleIdentity } from "@/lib/forum/google";

export const dynamic = "force-dynamic";

/** Google sends the browser back here with ?code&state (or ?error when the user cancelled). */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const jar = await cookies();
  const cookieState = jar.get("elara_oauth_state")?.value;
  const l = jar.get("elara_oauth_lang")?.value ?? "en";
  const failLang: Lang = isLang(l) ? l : "en";
  jar.delete({ name: "elara_oauth_state", path: "/api/auth/google" });
  jar.delete({ name: "elara_oauth_lang", path: "/api/auth/google" });

  let id: GoogleIdentity;
  try {
    if (url.searchParams.get("error")) throw new Error(`google: ${url.searchParams.get("error")}`);
    id = await finishGoogle(url.searchParams.get("code") ?? "", url.searchParams.get("state") ?? "", cookieState);
  } catch (e) {
    console.warn("google sign-in failed:", String(e));
    return redirect(lp(failLang, `${BASE}/login?error=google`));
  }

  const outcome = resolveGoogle(id);
  if (outcome.kind === "banned") redirect(lp(id.lang, `${BASE}/login?error=login`));
  if (outcome.kind === "choose-username") {
    jar.set("elara_signup", outcome.token, {
      httpOnly: true,
      secure: (await headers()).get("x-forwarded-proto") === "https",
      sameSite: "lax",
      path: "/",
      maxAge: 1800,
    });
    redirect(lp(id.lang, `${BASE}/welcome`));
  }
  await startSession(outcome.userId);
  redirect(lp(id.lang, id.next));
}

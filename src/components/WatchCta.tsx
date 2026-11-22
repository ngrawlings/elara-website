import Link from "next/link";
import { lp, type Lang } from "@/i18n/config";
import { GlassPanel } from "./GlassPanel";

const copy = {
  en: {
    title: "Watch: why Elara is secure",
    text: "A five-minute animated explanation of how programs are isolated by design.",
  },
  es: {
    title: "Mira: por qué Elara es segura",
    text: "Una explicación animada de cinco minutos sobre cómo se aíslan los programas por diseño.",
  },
} satisfies Record<Lang, { title: string; text: string }>;

/** Prominent link to the animated "Why Elara is secure" slide show. */
export function WatchCta({ lang, className = "" }: { lang: Lang; className?: string }) {
  const t = copy[lang];
  return (
    <Link href={lp(lang, "/slideshow/security")} className={`watch-cta ${className}`.trim()}>
      <GlassPanel className="watch-panel" variant="strong">
        <span className="watch-play" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22"><path d="M8 5v14l11-7z" fill="currentColor" /></svg>
        </span>
        <span className="watch-copy">
          <strong>{t.title}</strong>
          <span>{t.text}</span>
        </span>
        <span className="watch-arrow" aria-hidden="true">→</span>
      </GlassPanel>
    </Link>
  );
}

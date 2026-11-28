import Link from "next/link";
import { lp, type Lang } from "@/i18n/config";
import { GlassPanel } from "./GlassPanel";

type Show = "security" | "hardware";

const copy = {
  security: {
    en: {
      title: "Watch: why Elara is secure",
      text: "A five-minute animated explanation of how programs are isolated by design.",
    },
    es: {
      title: "Mira: por qué Elara es segura",
      text: "Una explicación animada de cinco minutos sobre cómo se aíslan los programas por diseño.",
    },
    de: {
      title: "Ansehen: Warum Elara sicher ist",
      text: "Eine fünfminütige animierte Erklärung, wie Programme von Grund auf isoliert werden.",
    },
  },
  hardware: {
    en: {
      title: "Watch: beyond hardware trust",
      text: "A twenty-minute narrated look at how Elara limits what untrusted hardware can do.",
    },
    es: {
      title: "Mira: más allá de la confianza en el hardware",
      text: "Una presentación narrada de veinte minutos sobre cómo Elara limita lo que puede hacer un hardware no fiable.",
    },
    de: {
      title: "Ansehen: Jenseits des Hardware-Vertrauens",
      text: "Ein zwanzigminütiger Film mit Erzählstimme darüber, wie Elara begrenzt, was nicht vertrauenswürdige Hardware tun kann.",
    },
  },
} satisfies Record<Show, Record<Lang, { title: string; text: string }>>;

/** Prominent link to one of the narrated security slide shows. */
export function WatchCta({ lang, show = "security", className = "" }: { lang: Lang; show?: Show; className?: string }) {
  const t = copy[show][lang];
  return (
    <Link href={lp(lang, `/slideshow/${show}`)} className={`watch-cta ${className}`.trim()}>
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

/** The software-isolation show and the hardware-security show, side by side. */
export function WatchPair({ lang, className = "" }: { lang: Lang; className?: string }) {
  return (
    <div className={`watch-pair ${className}`.trim()}>
      <WatchCta lang={lang} show="security" />
      <WatchCta lang={lang} show="hardware" />
    </div>
  );
}

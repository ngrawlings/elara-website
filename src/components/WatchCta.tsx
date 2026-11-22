import Link from "next/link";
import { GlassPanel } from "./GlassPanel";

/** Prominent link to the animated "Why Elara is secure" slide show. */
export function WatchCta({ className = "" }: { className?: string }) {
  return (
    <Link href="/slideshow/security" className={`watch-cta ${className}`.trim()}>
      <GlassPanel className="watch-panel" variant="strong">
        <span className="watch-play" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22"><path d="M8 5v14l11-7z" fill="currentColor" /></svg>
        </span>
        <span className="watch-copy">
          <strong>Watch: why Elara is secure</strong>
          <span>A six-minute animated explanation of how programs are isolated by design.</span>
        </span>
        <span className="watch-arrow" aria-hidden="true">→</span>
      </GlassPanel>
    </Link>
  );
}

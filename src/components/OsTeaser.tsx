import Link from "next/link";
import { GlassPanel } from "./GlassPanel";

export function OsTeaser() {
  return (
    <section className="content-section section-shell" id="elara-os">
      <GlassPanel className="os-teaser" variant="strong">
        <div>
          <p className="eyebrow">ELARA OS</p>
          <h2>The operating system is part of the architecture.</h2>
          <p>
            Authority-based security, a native desktop, a full set of apps and a
            command line, all built on the same worker model as the silicon beneath it.
          </p>
        </div>
        <div className="hero-actions">
          <Link className="button button--primary" href="/elara-os">
            Explore Elara OS <span aria-hidden="true">↗</span>
          </Link>
          <Link className="button button--secondary" href="/elara-os/user-guide">
            Read the user guide
          </Link>
        </div>
      </GlassPanel>
    </section>
  );
}

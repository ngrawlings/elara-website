import Link from "next/link";
import { GlassPanel } from "./GlassPanel";
import { WatchCta } from "./WatchCta";

export function SecurityRoadmap() {
  return (
    <>
      <section className="content-section section-shell split-section" id="security">
        <div className="section-heading section-heading--compact">
          <p className="eyebrow">SECURITY</p>
          <h2>Designed so compromise has less room to exist.</h2>
          <p>
            Elara&apos;s security direction is architectural: constrained execution,
            explicit authorities, memory boundaries enforced by the machine
            itself, and a deliberately reduced privileged surface. Today the
            virtual machine enforces them; silicon is the goal.
          </p>
        </div>

        <GlassPanel className="security-panel">
          <div className="security-ring"><span /></div>
          <div className="security-copy">
            <span className="spec-label">DESIGN PRINCIPLE</span>
            <strong>Security should be the default physical behaviour.</strong>
            <p>
              Software policy still matters, but the machine should enforce the
              boundaries software depends on.
            </p>
          </div>
        </GlassPanel>
        <WatchCta className="security-watch" />
      </section>

      <section className="content-section section-shell" id="roadmap">
        <div className="section-heading">
          <p className="eyebrow">DEVELOPMENT ROADMAP</p>
          <h2>From virtual machine to physical silicon.</h2>
        </div>

        <div className="roadmap-grid">
          <GlassPanel className="roadmap-card roadmap-card--active">
            <span className="roadmap-state">CURRENT</span>
            <h3>Virtual platform</h3>
            <p>Execution model, operating system and tooling validated in software.</p>
          </GlassPanel>
          <GlassPanel className="roadmap-card">
            <span className="roadmap-state">NEXT</span>
            <h3>FPGA prototype</h3>
            <p>Physical implementation of the processor, memory and routing model.</p>
          </GlassPanel>
          <GlassPanel className="roadmap-card">
            <span className="roadmap-state">TARGET</span>
            <h3>Genesis silicon</h3>
            <p>First integrated Elara architecture manufactured as dedicated hardware.</p>
          </GlassPanel>
        </div>
        <p className="section-more">
          <Link href="/architecture/silicon">See exactly where each stage stands →</Link>
        </p>
      </section>
    </>
  );
}

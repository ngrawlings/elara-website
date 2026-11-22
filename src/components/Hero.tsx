import Image from "next/image";
import { GlassPanel } from "./GlassPanel";
import { WatchCta } from "./WatchCta";

export function Hero() {
  return (
    <section className="hero section-shell" id="top">
      <div className="hero-glow hero-glow--one" />
      <div className="hero-glow hero-glow--two" />

      <div className="hero-copy">
        <p className="eyebrow">ELARA · GENESIS</p>
        <h1>Computing, rebuilt from the silicon upward.</h1>
        <p className="hero-lede">
          A secure, massively parallel architecture designed together with its
          operating system, execution model and AI-native software stack.
        </p>

        <div className="hero-actions">
          <a className="button button--primary" href="#architecture">
            Explore the architecture
            <span aria-hidden="true">↗</span>
          </a>
          <a className="button button--secondary" href="#roadmap">
            View development status
          </a>
        </div>

        <WatchCta className="hero-watch" />

        <div className="hero-notes" aria-label="Project principles">
          <span>Massively parallel</span>
          <span>Isolation by design</span>
          <span>AI-native execution</span>
        </div>
      </div>

      <div className="hero-visual" aria-label="Elara event horizon identity">
        <div className="logo-aura" />
        <Image
          src="/images/elara-dark.png"
          alt="Elara event horizon logo"
          width={1248}
          height={1248}
          priority
          className="hero-logo"
        />
        <GlassPanel className="hero-spec hero-spec--left" variant="subtle">
          <span className="spec-label">Execution model</span>
          <strong>Worker-native parallelism</strong>
        </GlassPanel>
        <GlassPanel className="hero-spec hero-spec--right" variant="subtle">
          <span className="spec-label">System design</span>
          <strong>Silicon + OS as one architecture</strong>
        </GlassPanel>
      </div>

      <GlassPanel className="hero-strip" variant="strong">
        <div>
          <span className="strip-kicker">A clean-slate platform</span>
          <strong>Processor, operating system and language designed together.</strong>
        </div>
        <p>
          Elara removes legacy assumptions at the lowest level so security,
          concurrency and system orchestration can be built into the machine.
        </p>
      </GlassPanel>
    </section>
  );
}

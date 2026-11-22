import Link from "next/link";
import { GlassPanel } from "./GlassPanel";

const features = [
  {
    number: "01",
    title: "Massively parallel by default",
    text: "Programs are built from many small workers that share nothing by default and are spread across every available core, in a design intended to scale into a compact multi-core fabric.",
  },
  {
    number: "02",
    title: "Memory safety below software",
    text: "Bounds, ownership and process isolation are designed into the architecture instead of being left entirely to language conventions.",
  },
  {
    number: "03",
    title: "Built for system intelligence",
    text: "The execution model is designed for event-driven services, large-scale orchestration and continuously resident intelligent workloads.",
  },
];

export function FeatureGrid() {
  return (
    <section className="content-section section-shell" id="architecture">
      <div className="section-heading">
        <p className="eyebrow">ARCHITECTURE</p>
        <h2>A different foundation for modern computing.</h2>
        <p>
          Elara Silicon is being developed as a complete computing platform,
          not another compatibility layer over legacy processor design.
        </p>
      </div>

      <div className="feature-grid">
        {features.map((feature) => (
          <GlassPanel key={feature.number} className="feature-card">
            <div className="feature-number">{feature.number}</div>
            <div>
              <h3>{feature.title}</h3>
              <p>{feature.text}</p>
            </div>
          </GlassPanel>
        ))}
      </div>
      <p className="section-more">
        <Link href="/architecture">Read how it works, and where each part stands →</Link>
      </p>
    </section>
  );
}

import type { Metadata } from "next";
import { PageHeader } from "@/components/os/PageHeader";
import { StatusBadge } from "@/components/os/StatusBadge";
import { GlassPanel } from "@/components/GlassPanel";
import { featureGroups } from "@/content/elara-os";

export const metadata: Metadata = { title: "Features" };

export default function FeaturesPage() {
  return (
    <>
      <PageHeader
        eyebrow="ELARA OS · FEATURES"
        title="What Elara OS does."
        lede="A catalogue of Elara OS capabilities, grouped by area. Each is marked Working, Partial or Planned according to what exists in the source today."
      />
      <div className="filter-row" aria-label="Feature areas">
        {featureGroups.map((g) => (
          <a key={g.slug} href={`#${g.slug}`}>{g.title}</a>
        ))}
      </div>
      {featureGroups.map((g) => (
        <section key={g.slug} id={g.slug} className="feature-group">
          <h2>{g.title}</h2>
          <p>{g.summary}</p>
          <div className="feature-rows">
            {g.items.map((it) => (
              <GlassPanel key={it.name} className="feature-row" variant="subtle">
                <div className="feature-row-head">
                  <strong>{it.name}</strong>
                  <StatusBadge status={it.status} />
                </div>
                <p>{it.description}</p>
              </GlassPanel>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}

import Link from "next/link";
import { ArchBlocks } from "@/components/arch/ArchBlocks";
import { GlassPanel } from "@/components/GlassPanel";
import { WatchCta } from "@/components/WatchCta";
import { PageHeader } from "@/components/os/PageHeader";
import { archPages, overviewBlocks } from "@/content/architecture";

export default function ArchitectureOverview() {
  return (
    <>
      <PageHeader
        eyebrow="ELARA · ARCHITECTURE"
        title="A machine designed around isolation and parallelism."
        lede="How the Elara Parallel Assembly (EPA) virtual machine works today, what it is designed to become in silicon, and exactly how far each part has got."
      />

      <WatchCta />

      <ArchBlocks blocks={overviewBlocks} />

      <section className="section-block">
        <h2>Explore the architecture</h2>
        <div className="link-grid" style={{ marginTop: 26 }}>
          {archPages.map((p) => (
            <Link key={p.slug} href={`/architecture/${p.slug}`}>
              <GlassPanel className="link-card" variant="subtle">
                <div>
                  <h3>{p.title}</h3>
                  <p>{p.teaser}</p>
                </div>
                <span className="more">Read more →</span>
              </GlassPanel>
            </Link>
          ))}
        </div>
      </section>

      <p className="draft-note" style={{ marginTop: 56 }}>
        <span className="status-dot" /> Written from the project source at toolchain build 61
        (22 November 2026). Statuses are conservative: working means it runs and is tested in the
        virtual machine.
      </p>
    </>
  );
}

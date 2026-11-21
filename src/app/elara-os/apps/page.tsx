import type { Metadata } from "next";
import Link from "next/link";
import { GlassPanel } from "@/components/GlassPanel";
import { PageHeader } from "@/components/os/PageHeader";
import { StatusBadge } from "@/components/os/StatusBadge";
import { appsByCategory } from "@/content/elara-os";

export const metadata: Metadata = { title: "Apps" };

export default function AppsPage() {
  const groups = appsByCategory();
  return (
    <>
      <PageHeader
        eyebrow="ELARA OS · APPS"
        title="Apps for the Elara desktop."
        lede="Bundled apps ship on the system image. Standalone apps are signed .eos packages you install from the Software Centre."
      />
      <div className="filter-row" aria-label="App categories">
        {groups.map((g) => (
          <a key={g.category} href={`#${g.category.toLowerCase()}`}>{g.category}</a>
        ))}
      </div>
      {groups.map((g) => (
        <section key={g.category} id={g.category.toLowerCase()} style={{ scrollMarginTop: 110 }}>
          <h2 className="cat-heading">{g.category}</h2>
          <div className="app-grid">
            {g.apps.map((a) => (
              <Link key={a.slug} href={`/elara-os/apps/${a.slug}`}>
                <GlassPanel className="app-card" variant="subtle">
                  <div className="app-card-top">
                    <span className="app-cat">{a.distribution === "bundled" ? "Bundled" : "Standalone"}</span>
                    <StatusBadge status={a.status} />
                  </div>
                  <h3>{a.name}</h3>
                  <p>{a.tagline}</p>
                  <span className="more">Details →</span>
                </GlassPanel>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}

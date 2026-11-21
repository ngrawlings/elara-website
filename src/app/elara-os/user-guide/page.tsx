import type { Metadata } from "next";
import Link from "next/link";
import { GlassPanel } from "@/components/GlassPanel";
import { PageHeader } from "@/components/os/PageHeader";
import { appsByCategory, guidesByGroup } from "@/content/elara-os";

export const metadata: Metadata = { title: "User guide" };

export default function UserGuideIndex() {
  return (
    <>
      <PageHeader
        eyebrow="ELARA OS · USER GUIDE"
        title="Using Elara OS."
        lede="How to do things in Elara OS: logging in, working on the desktop, using each app and running commands. Steps use the labels shown in the apps themselves."
      >
        <p className="draft-note"><span className="status-dot" /> Preliminary: steps marked unverified still need checking on a running system.</p>
      </PageHeader>

      {guidesByGroup().map(({ group, guides }) => (
        <section key={group} className="section-block" style={{ marginTop: 56 }}>
          <h2 className="cat-heading" style={{ marginTop: 0 }}>{group}</h2>
          <div className="app-grid" style={{ gridTemplateColumns: "repeat(2, 1fr)" }}>
            {guides.map((g) => (
              <Link key={g.slug} href={`/elara-os/user-guide/${g.slug}`}>
                <GlassPanel className="app-card" variant="subtle" style={{ minHeight: 0 }}>
                  <h3>{g.title}</h3>
                  <p>{g.summary}</p>
                  <span className="more">Read →</span>
                </GlassPanel>
              </Link>
            ))}
          </div>
        </section>
      ))}

      <section className="section-block" style={{ marginTop: 72 }}>
        <h2>Using the apps</h2>
        <p className="section-sub">A how-to guide for every app, grouped by category.</p>
        {appsByCategory().map(({ category, apps }) => (
          <div key={category}>
            <h3 className="cat-heading">{category}</h3>
            <div className="filter-row">
              {apps.map((a) => (
                <Link key={a.slug} href={`/elara-os/user-guide/apps/${a.slug}`}>{a.name}</Link>
              ))}
            </div>
          </div>
        ))}
      </section>
    </>
  );
}

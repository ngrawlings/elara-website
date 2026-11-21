import Link from "next/link";
import { GlassPanel } from "@/components/GlassPanel";
import { OsWindowMock } from "@/components/os/OsWindowMock";
import { apps, commands, guides, services, featureGroups } from "@/content/elara-os";

export default function ElaraOsOverview() {
  const working = apps.filter((a) => a.status === "working").length;
  const sections = [
    { href: "/elara-os/features", title: "Features", text: "Everything Elara OS does today, grouped by area and marked with how far each capability has actually got.", more: "Browse features" },
    { href: "/elara-os/apps", title: "Apps", text: "The bundled desktop apps and the standalone apps you install from the Software Centre.", more: "See all apps" },
    { href: "/elara-os/user-guide", title: "User guide", text: "Step-by-step guides for getting started, the desktop and every app.", more: "Open the guide" },
    { href: "/elara-os/commands", title: "Command line", text: "The shell, the built-in commands and how to use them from the Terminal.", more: "Command reference" },
    { href: "/elara-os/platform", title: "Platform", text: "Authorities, services, packages and how the OS is built and runs today.", more: "How it works" },
  ];

  return (
    <>
      <GlassPanel className="os-stage" variant="strong">
        <div className="os-copy">
          <p className="eyebrow">ELARA OS</p>
          <h1 className="page-title" style={{ fontSize: "clamp(2.4rem, 4.2vw, 4.2rem)" }}>
            The operating system is part of the architecture.
          </h1>
          <p>
            Elara OS is designed around the same worker, authority and memory model as the
            silicon beneath it. The security model stays visible from the hardware through to
            the apps on the desktop.
          </p>
          <div className="os-list">
            <div>
              <strong>Authority-first security</strong>
              <span>Capabilities are explicit and constrained by design.</span>
            </div>
            <div>
              <strong>A native glass desktop</strong>
              <span>Login, taskbar, Start menu and windows rendered by the OS itself.</span>
            </div>
            <div>
              <strong>Clean user-space model</strong>
              <span>Modern services without decades of inherited kernel surface.</span>
            </div>
          </div>
        </div>
        <OsWindowMock />
      </GlassPanel>

      <p className="draft-note">
        <span className="status-dot" /> Preliminary content: this section is being expanded
        from the Elara OS source.
      </p>

      <section className="section-block">
        <div className="stat-row">
          <GlassPanel className="stat-card" variant="subtle"><strong>{apps.length}</strong><span>Apps documented</span></GlassPanel>
          <GlassPanel className="stat-card" variant="subtle"><strong>{commands.length}</strong><span>Commands documented</span></GlassPanel>
          <GlassPanel className="stat-card" variant="subtle"><strong>{services.length}</strong><span>System services</span></GlassPanel>
          <GlassPanel className="stat-card" variant="subtle"><strong>{guides.length + apps.length}</strong><span>Guides and how-tos</span></GlassPanel>
        </div>
        <p className="section-sub" style={{ marginTop: 16 }}>
          {working} of {apps.length} apps are marked working; {featureGroups.length} feature
          areas are catalogued. Every item carries an honest status: working, partial or planned.
        </p>
      </section>

      <section className="section-block">
        <h2>Explore Elara OS</h2>
        <div className="link-grid" style={{ marginTop: 26 }}>
          {sections.map((s) => (
            <Link key={s.href} href={s.href}>
              <GlassPanel className="link-card" variant="subtle">
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
                <span className="more">{s.more} →</span>
              </GlassPanel>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}

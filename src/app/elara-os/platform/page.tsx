import type { Metadata } from "next";
import { GlassPanel } from "@/components/GlassPanel";
import { PageHeader } from "@/components/os/PageHeader";
import { StatusBadge } from "@/components/os/StatusBadge";
import { libraries, platformTopics, services } from "@/content/elara-os";

export const metadata: Metadata = { title: "Platform" };

export default function PlatformPage() {
  return (
    <>
      <PageHeader
        eyebrow="ELARA OS · PLATFORM"
        title="How Elara OS is built."
        lede="Elara OS is built from small authorities that each own one thing: display, input, storage, network, users, processes. Apps and services talk to them through typed messages instead of a shared kernel."
      />

      <div className="filter-row" aria-label="Platform topics">
        {platformTopics.map((t) => <a key={t.slug} href={`#${t.slug}`}>{t.title}</a>)}
        <a href="#services">Services</a>
        <a href="#libraries">Libraries</a>
      </div>

      <div className="topic-list">
        {platformTopics.map((t) => (
          <GlassPanel key={t.slug} id={t.slug} className="topic-card" variant="subtle">
            <header><h3>{t.title}</h3><StatusBadge status={t.status} /></header>
            <p>{t.summary}</p>
            <ul className="bullets">{t.points.map((p, k) => <li key={k}>{p}</li>)}</ul>
            {t.analogy ? <p className="analogy">{t.analogy}</p> : null}
          </GlassPanel>
        ))}
      </div>

      <section id="services" className="section-block">
        <h2>System services</h2>
        <p className="section-sub">Long-running components managed by the service manager.</p>
        <div className="topic-list">
          {services.map((s) => (
            <GlassPanel key={s.name} className="topic-card" variant="subtle">
              <header><h3>{s.name}</h3><StatusBadge status={s.status} /></header>
              <p>{s.summary}</p>
              <ul className="bullets">{s.details.map((d, k) => <li key={k}>{d}</li>)}</ul>
            </GlassPanel>
          ))}
        </div>
      </section>

      <section id="libraries" className="section-block">
        <h2>Runtime libraries</h2>
        <p className="section-sub">Capabilities the OS ships as libraries for apps and commands.</p>
        <div className="feature-rows">
          {libraries.map((l) => (
            <GlassPanel key={l.name} className="feature-row" variant="subtle">
              <strong>{l.name}</strong>
              <p>{l.summary}</p>
            </GlassPanel>
          ))}
        </div>
      </section>
    </>
  );
}

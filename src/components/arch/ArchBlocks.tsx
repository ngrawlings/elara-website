import { GlassPanel } from "@/components/GlassPanel";
import { HandoverDiagram, MessagePathDiagram, PipelineDiagram, StaleHandleDiagram } from "@/components/arch/Diagrams";
import { HighlightE } from "@/components/dev/HighlightE";
import { StatusBadge } from "@/components/os/StatusBadge";
import type { Block } from "@/content/architecture/types";
import type { Lang } from "@/i18n/config";

function Heading({ heading, intro }: { heading?: string; intro?: string }) {
  if (!heading && !intro) return null;
  return (
    <>
      {heading ? <h2>{heading}</h2> : null}
      {intro ? <p className="section-sub">{intro}</p> : null}
    </>
  );
}

export function ArchBlocks({ blocks, lang }: { blocks: Block[]; lang: Lang }) {
  return (
    <>
      {blocks.map((b, i) => {
        switch (b.kind) {
          case "text":
            return (
              <section key={i} className="section-block arch-text">
                {b.heading ? <h2>{b.heading}</h2> : null}
                {b.paragraphs.map((p, k) => <p key={k}>{p}</p>)}
              </section>
            );

          case "cards":
            return (
              <section key={i} className="section-block">
                <Heading heading={b.heading} intro={b.intro} />
                <div className="topic-list">
                  {b.cards.map((c) => (
                    <GlassPanel key={c.title} className="topic-card" variant="subtle">
                      <header>
                        <h3>{c.title}</h3>
                        {c.status ? <StatusBadge status={c.status} lang={lang} /> : null}
                      </header>
                      <p>{c.body}</p>
                      {c.points ? (
                        <ul className="bullets">{c.points.map((p, k) => <li key={k}>{p}</li>)}</ul>
                      ) : null}
                    </GlassPanel>
                  ))}
                </div>
              </section>
            );

          case "table":
            return (
              <section key={i} className="section-block">
                <Heading heading={b.heading} intro={b.intro} />
                <GlassPanel className="cmd-table-wrap" variant="subtle">
                  <table className="arch-table">
                    <thead>
                      <tr>{b.columns.map((c) => <th key={c}>{c}</th>)}</tr>
                    </thead>
                    <tbody>
                      {b.rows.map((r, k) => (
                        <tr key={k}>{r.map((cell, j) => <td key={j}>{cell}</td>)}</tr>
                      ))}
                    </tbody>
                  </table>
                </GlassPanel>
                {b.note ? <p className="table-note">{b.note}</p> : null}
              </section>
            );

          case "code":
            return (
              <section key={i} className="section-block">
                <Heading heading={b.heading} intro={b.intro} />
                <figure className="code-block">
                  <figcaption>{b.title}</figcaption>
                  <pre><code>{b.lang === "e" ? <HighlightE code={b.code} /> : b.code}</code></pre>
                </figure>
                {b.caption ? <p className="table-note">{b.caption}</p> : null}
              </section>
            );

          case "callout":
            return (
              <section key={i} className="section-block arch-callout">
                <GlassPanel className="callout-panel" variant="subtle">
                  <strong>{b.title}</strong>
                  <p>{b.body}</p>
                </GlassPanel>
              </section>
            );

          case "layers":
            return (
              <section key={i} className="section-block">
                <Heading heading={b.heading} intro={b.intro} />
                <div className="layers">
                  {b.layers.map((l) => (
                    <div key={l.name} className={`layer layer--${l.tone ?? "vm"}`}>
                      <strong>{l.name}</strong>
                      <span>{l.detail}</span>
                    </div>
                  ))}
                </div>
                {b.caption ? <p className="table-note">{b.caption}</p> : null}
              </section>
            );

          case "stats":
            return (
              <section key={i} className="section-block">
                <Heading heading={b.heading} />
                <div className="stat-row">
                  {b.items.map((s) => (
                    <GlassPanel key={s.label} className="stat-card" variant="subtle">
                      <strong>{s.value}</strong>
                      <span>{s.label}</span>
                    </GlassPanel>
                  ))}
                </div>
                {b.note ? <p className="table-note">{b.note}</p> : null}
              </section>
            );

          case "diagram":
            return (
              <section key={i} className="section-block">
                <Heading heading={b.heading} intro={b.intro} />
                {b.id === "handover" ? <HandoverDiagram lang={lang} /> : null}
                {b.id === "stale-handle" ? <StaleHandleDiagram lang={lang} /> : null}
                {b.id === "message-path" ? <MessagePathDiagram lang={lang} /> : null}
                {b.id === "pipeline" ? <PipelineDiagram lang={lang} /> : null}
                {b.caption ? <p className="table-note">{b.caption}</p> : null}
              </section>
            );

          case "steps":
            return (
              <section key={i} className="section-block">
                <Heading heading={b.heading} intro={b.intro} />
                <ol className="dev-steps">{b.steps.map((t, k) => <li key={k}>{t}</li>)}</ol>
              </section>
            );

          case "list":
            return (
              <section key={i} className="section-block">
                <Heading heading={b.heading} intro={b.intro} />
                <ul className="bullets">{b.items.map((t, k) => <li key={k}>{t}</li>)}</ul>
              </section>
            );
        }
      })}
    </>
  );
}

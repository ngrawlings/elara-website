import { GlassPanel } from "@/components/GlassPanel";
import type { Privacy as LegalPage } from "@/content/privacy";

/** The numbered sections of a legal page (privacy policy, terms, licence agreement). */
export function LegalSections({ page, compact = false }: { page: LegalPage; compact?: boolean }) {
  return (
    <div className="topic-list">
      {page.sections.map((s) => (
        <GlassPanel key={s.id} id={compact ? undefined : s.id} className="topic-card" variant="subtle">
          <header>{compact ? <h3>{s.title}</h3> : <h2>{s.title}</h2>}</header>
          {s.paras.map((t, i) => <p key={i}>{t}</p>)}
          {s.bullets ? <ul className="bullets">{s.bullets.map((b, i) => <li key={i}>{b}</li>)}</ul> : null}
          {s.after?.map((t, i) => <p key={`a${i}`}>{t}</p>)}
        </GlassPanel>
      ))}
    </div>
  );
}

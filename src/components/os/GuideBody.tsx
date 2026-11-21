import type { GuideSection } from "@/content/elara-os/types";

export function GuideBody({ sections }: { sections: GuideSection[] }) {
  return (
    <>
      {sections.map((s) => (
        <section key={s.heading} className="doc-section">
          <h2>{s.heading}</h2>
          {s.paragraphs?.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
          {s.steps ? (
            <ol className="steps">
              {s.steps.map((x, i) => (
                <li key={i}>{x}</li>
              ))}
            </ol>
          ) : null}
          {s.bullets ? (
            <ul className="bullets">
              {s.bullets.map((x, i) => (
                <li key={i}>{x}</li>
              ))}
            </ul>
          ) : null}
          {s.callout ? (
            <aside className="callout">
              <strong>{s.callout.title}</strong>
              <p>{s.callout.body}</p>
            </aside>
          ) : null}
        </section>
      ))}
    </>
  );
}

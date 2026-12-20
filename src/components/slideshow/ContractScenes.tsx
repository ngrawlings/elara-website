import type { CSSProperties } from "react";
import { contractSlides, contractSlidesDe, contractSlidesEs, type ContractItem, type ContractSlide } from "@/content/slideshow/contract-1";
import type { Lang } from "@/i18n/config";
import { SceneCtx, useCue, type Warp } from "./Scenes";

/*
 * Scenes for "Elara Contract": the slide is the text itself. Each slide is split into frames (a sub-heading or a
 * "~~~" in the script); a frame fades in when its first sentence starts and out when the next frame begins, and each
 * item appears as its sentence is spoken. Cues use the English sentence starts, which the show warps onto the
 * language being played (same sentence counts in every language). Text comes from the page language.
 */

const bySlide: Record<Lang, ContractSlide[]> = { en: contractSlides, es: contractSlidesEs, de: contractSlidesDe };

const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");

function Item({ it, delay, dense }: { it: ContractItem; delay: string; dense: boolean }) {
  const style: CSSProperties = { animationDelay: delay };
  if (it.k === "h") return <p className="ct-h sc-in" style={style}>{it.t}</p>;
  if (it.k === "p") return <p className="ct-p sc-in" style={style}>{it.t}</p>;
  if (it.k === "b") return <li className="ct-b sc-in" style={style}>{it.t}</li>;
  if (it.k === "r")
    return (
      <div className="ct-r sc-in" style={style}>
        <span>{it.t}</span>
        <strong>{it.v}</strong>
      </div>
    );
  const m = it.t.match(/^([^.\s]+)\.\s+(.+)$/); // "Describe. The customer …" -> a bold step name
  return (
    <li className={`ct-s sc-in${dense ? " ct-dense" : ""}`} style={style}>
      {m ? (
        <>
          <strong>{m[1]}.</strong> {m[2]}
        </>
      ) : (
        it.t
      )}
    </li>
  );
}

function Frame({ slide, en, f, lang }: { slide: ContractSlide; en: ContractSlide; f: number; lang: Lang }) {
  const at = useCue();
  const items = slide.items.filter((x) => x.f === f);
  const start = en.at[en.frames[f].s] ?? 0;
  const next = en.frames[f + 1] ? en.at[en.frames[f + 1].s] : null;
  const cue = (it: ContractItem) => at(Math.max(start, (en.at[it.s] ?? start) - 0.15));
  const bullets = items.filter((x) => x.k === "b");
  const steps = items.filter((x) => x.k === "s");
  const rows = items.filter((x) => x.k === "r");
  const cols = bullets.length > 10 ? 3 : bullets.length > 5 ? 2 : 1;
  const hero = slide.n === 1 || (slide.n === bySlide[lang].length && f === slide.frames.length - 1);
  return (
    <div className="ct-frame sc-in" style={{ animationDelay: at(start), animationDuration: "0.7s" }}>
      <div
        className={`ct-inner${next !== null ? " sc-out" : ""}${hero ? " ct-hero" : ""}`}
        style={next !== null ? { animationDelay: at(next - 0.5), animationDuration: "0.5s" } : undefined}
      >
        {items.filter((x) => x.k === "h" || x.k === "p").map((it, i) => <Item key={`t${i}`} it={it} delay={cue(it)} dense={false} />)}
        {bullets.length ? (
          <ul className={`ct-list ct-cols-${cols}`}>
            {bullets.map((it, i) => <Item key={`b${i}`} it={it} delay={cue(it)} dense={false} />)}
          </ul>
        ) : null}
        {steps.length ? (
          <ol className={`ct-steps${steps.length > 7 ? " ct-cols-2" : ""}`}>
            {steps.map((it, i) => <Item key={`s${i}`} it={it} delay={cue(it)} dense={steps.length > 7} />)}
          </ol>
        ) : null}
        {rows.length ? <div className="ct-table">{rows.map((it, i) => <Item key={`r${i}`} it={it} delay={cue(it)} dense={false} />)}</div> : null}
      </div>
    </div>
  );
}

export function ContractScene({ n, lang = "en", warp }: { n: number; lang?: Lang; warp: Warp }) {
  const slide = bySlide[lang][n - 1];
  const en = contractSlides[n - 1];
  if (!slide || !en) return null;
  const showHeadline = slide.headline && norm(slide.headline) !== norm(slide.title) && n !== 1;
  return (
    <SceneCtx.Provider value={{ lang, warp }}>
      <svg viewBox="0 0 1600 900" className="show-svg" role="img" aria-hidden="true" fontFamily="Inter, ui-sans-serif, system-ui, sans-serif">
        <foreignObject x={110} y={60} width={1380} height={780}>
          <div className="ct-stage">
            {n !== 1 ? (
              <header className="ct-head sc-in" style={{ animationDelay: "0.1s" }}>
                <h2>{slide.title}</h2>
                {showHeadline ? <p>{slide.headline}</p> : null}
              </header>
            ) : null}
            <div className="ct-frames">
              {slide.frames.map((_, f) => <Frame key={f} slide={slide} en={en} f={f} lang={lang} />)}
            </div>
          </div>
        </foreignObject>
      </svg>
    </SceneCtx.Provider>
  );
}

import { useContext, type ReactNode } from "react";
import type { Lang } from "@/i18n/config";
import { invSlides, invSlidesDe, invSlidesEs } from "@/content/slideshow/investors-1";
import { INV_DE } from "./investors-de";
import { INV_ES } from "./investors-es";
import { ACCENT, DIM, FAINT, FILL, INK, LINE, In, Line, Rect, SceneCtx, T, useCue, type Warp } from "./Scenes";

/*
 * Scenes for "Investor & Partnership Information". Same stage and palette as the other shows
 * (1600 x 900, black, silver-white, one blue accent). Cues come from the sentence starts of the
 * narration: s[i] is when sentence i of the slide begins, so a new recording only needs new timings.
 * Scene text is written in English and swapped for Spanish or German by exact string (investors-es/de.ts).
 */

const starts = (n: number) => invSlides[n - 1]?.at ?? [];
const length = (n: number) => invSlides[n - 1]?.seconds ?? 0;
/** k-th of `count` beats spread across sentence i (for lists read inside one sentence). */
const beat = (n: number, i: number, k: number, count: number) => {
  const s = starts(n);
  const a = s[i] ?? 0;
  const b = s[i + 1] ?? length(n) - 1;
  return a + ((b - a) * (k + 0.4)) / (count + 0.6);
};

/* -------------------------------------------------------------- vocabulary */

function Headline({ n }: { n: number }) {
  const { lang } = useContext(SceneCtx);
  const line = { en: invSlides, es: invSlidesEs, de: invSlidesDe }[lang][n - 1]?.headline ?? "";
  return (
    <In d={0.1} dur={1.2}>
      <text x={800} y={118} textAnchor="middle" fill={INK} fontSize={line.length > 62 ? 30 : 36} fontWeight={500}>{line}</text>
    </In>
  );
}

type Key = "computers" | "silicon" | "design" | "memory";
const ENT: Record<Key, { name: string; sub: string }> = {
  computers: { name: "ELARA COMPUTERS", sub: "computer manufacturing & distribution" },
  silicon: { name: "ELARA SILICON", sub: "processor architecture" },
  design: { name: "ELARA INDUSTRIAL DESIGN", sub: "product design & engineering" },
  memory: { name: "ELARA MEMORY R&D", sub: "memory & interconnect" },
};
const POS: Record<Key, [number, number]> = { computers: [430, 320], silicon: [1170, 320], design: [430, 590], memory: [1170, 590] };
const ORDER: Key[] = ["computers", "silicon", "design", "memory"];

/** One enterprise as a card centred on (x, y). */
function Ent({ k, x, y, w = 440, h = 112, hi = false, sub = true, size = 22 }: { k: Key; x: number; y: number; w?: number; h?: number; hi?: boolean; sub?: boolean; size?: number }) {
  return (
    <g>
      <Rect x={x - w / 2} y={y - h / 2} w={w} h={h} r={20} stroke={hi ? ACCENT : LINE} sw={hi ? 3 : 2} />
      <T x={x} y={sub ? y - 4 : y + 8} size={size} spacing={3} weight={600} color={hi ? ACCENT : INK}>{ENT[k].name}</T>
      {sub ? <T x={x} y={y + 30} size={18} color={DIM}>{ENT[k].sub}</T> : null}
    </g>
  );
}

/** The Elara mark: a ring with a bright centre. */
export function Mark({ x, y, r = 46 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r * 1.7} fill="rgba(157,184,255,.10)" className="sc-breathe" />
      <circle cx={x} cy={y} r={r} fill="#05070d" stroke={ACCENT} strokeWidth={3} />
      <circle cx={x} cy={y} r={r * 0.6} fill="none" stroke={INK} strokeWidth={1.5} opacity={0.7} />
      <circle cx={x} cy={y} r={r * 0.2} fill={ACCENT} />
    </g>
  );
}

/** The four enterprises around the mark; `hi` cards are lit, the rest dimmed if `dimOthers`. */
function EcoMap({ d = 0, hi = [], stagger = 0.35, links = true, dimOthers = false }: { d?: number; hi?: Key[]; stagger?: number; links?: boolean; dimOthers?: boolean }) {
  return (
    <>
      <In d={d}><Mark x={800} y={455} /></In>
      {ORDER.map((k, i) => {
        const [x, y] = POS[k];
        const lit = hi.includes(k);
        return (
          <g key={k} opacity={dimOthers && !lit ? 0.35 : 1}>
            {links ? <Line x1={800 + (x < 800 ? -60 : 60)} y1={455 + (y < 455 ? -30 : 30)} x2={x + (x < 800 ? 220 : -220)} y2={y} d={d + 0.3 + i * stagger} color={FAINT} w={2} /> : null}
            <In d={d + 0.2 + i * stagger}><Ent k={k} x={x} y={y} hi={lit} /></In>
          </g>
        );
      })}
    </>
  );
}

const textWidth = (t: string, size: number) => t.length * size * 0.56;

/** The string as it will be drawn in the page language (scene text is swapped by exact English string). */
function useShown() {
  const { lang, dict } = useContext(SceneCtx);
  return (t: string) => (lang === "en" ? t : (dict?.[t] ?? t));
}

/** A rounded label; centred on x. */
export function Tag({ x, y, children, size = 20, color = INK, stroke = LINE, fill = FILL }: { x: number; y: number; children: string; size?: number; color?: string; stroke?: string; fill?: string }) {
  const shown = useShown();
  const w = textWidth(shown(children), size) + 44;
  const h = size + 26;
  return (
    <g>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={h / 2} fill={fill} stroke={stroke} strokeWidth={1.6} />
      <T x={x} y={y + size * 0.35} size={size} color={color}>{children}</T>
    </g>
  );
}

/** A row of tags, centred on the stage, each appearing at its own cue. */
export function TagRow({ y, items, ds, size = 19, color = INK, stroke = LINE, gap = 18 }: { y: number; items: string[]; ds: number[]; size?: number; color?: string; stroke?: string; gap?: number }) {
  const shown = useShown();
  const ws = items.map((t) => textWidth(shown(t), size) + 44);
  const total = ws.reduce((a, b) => a + b, 0) + gap * (items.length - 1);
  const x0 = 800 - total / 2;
  const centres = ws.map((w, i) => x0 + ws.slice(0, i).reduce((a, b) => a + b + gap, 0) + w / 2);
  return (
    <>
      {items.map((t, i) => {
        const cx = centres[i];
        return <In key={t} d={ds[i] ?? ds[ds.length - 1]}><Tag x={cx} y={y} size={size} color={color} stroke={stroke}>{t}</Tag></In>;
      })}
    </>
  );
}

/** A vertical list with small accent marks. */
function Items({ x, y, items, ds, size = 24, gap = 52, color = INK }: { x: number; y: number; items: string[]; ds: number[]; size?: number; gap?: number; color?: string }) {
  return (
    <>
      {items.map((t, i) => (
        <In key={t} d={ds[i] ?? ds[ds.length - 1]}>
          <circle cx={x} cy={y + i * gap - size * 0.32} r={5} fill={ACCENT} />
          <T x={x + 24} y={y + i * gap} anchor="start" size={size} color={color}>{t}</T>
        </In>
      ))}
    </>
  );
}

/** Investment status: open (accent) or closed (dim, with a bar). */
export function Status({ x, y, open, children }: { x: number; y: number; open: boolean; children: string }) {
  const shown = useShown();
  const w = shown(children).length * 14.2 + 110; // uppercase, letter-spaced, semi-bold
  return (
    <g>
      <rect x={x - w / 2} y={y - 30} width={w} height={60} rx={30} fill={open ? "rgba(157,184,255,.12)" : "rgba(255,255,255,.03)"} stroke={open ? ACCENT : DIM} strokeWidth={2} />
      {open ? (
        <circle cx={x - w / 2 + 34} cy={y} r={8} fill={ACCENT} className="sc-breathe" />
      ) : (
        <path d={`M${x - w / 2 + 26} ${y} h16`} stroke={DIM} strokeWidth={3} strokeLinecap="round" />
      )}
      <T x={x + 18} y={y + 7} size={20} spacing={2} color={open ? ACCENT : DIM} weight={600}>{children}</T>
    </g>
  );
}

/** "Risk profile" card. */
function Risk({ x, y, w = 760, label, strong = false }: { x: number; y: number; w?: number; label: string; strong?: boolean }) {
  return (
    <g>
      <Rect x={x - w / 2} y={y - 62} w={w} h={124} r={20} stroke={strong ? INK : LINE} sw={strong ? 3 : 2} />
      <T x={x} y={y - 16} size={17} spacing={4} color={DIM}>RISK PROFILE</T>
      <T x={x} y={y + 28} size={30} weight={600} color={INK}>{label}</T>
    </g>
  );
}

function Chip({ x, y, s = 150, stroke = LINE, accent = false }: { x: number; y: number; s?: number; stroke?: string; accent?: boolean }) {
  const h = s / 2;
  const p: string[] = [];
  for (let i = 0; i < 6; i++) {
    const o = -h + (s / 7) * (i + 1);
    p.push(`M${x + o} ${y - h} v-14`, `M${x + o} ${y + h} v14`, `M${x - h} ${y + o} h-14`, `M${x + h} ${y + o} h14`);
  }
  return (
    <g>
      <path d={p.join(" ")} stroke={stroke} strokeWidth={2} fill="none" strokeLinecap="round" />
      <rect x={x - h} y={y - h} width={s} height={s} rx={s * 0.08} fill={FILL} stroke={accent ? ACCENT : stroke} strokeWidth={accent ? 3 : 2.5} />
      <rect x={x - h * 0.5} y={y - h * 0.5} width={s * 0.5} height={s * 0.5} rx={6} fill="none" stroke={accent ? ACCENT : FAINT} strokeWidth={2} />
    </g>
  );
}

/** A desktop computer: tower and screen. */
export function Computer({ x, y, s = 1, stroke = LINE }: { x: number; y: number; s?: number; stroke?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-120} y={-80} width={170} height={120} rx={10} fill={FILL} stroke={stroke} strokeWidth={2.5} />
      <path d="M-35 40 v22 M-70 66 h70" stroke={stroke} strokeWidth={2.5} strokeLinecap="round" />
      <rect x={70} y={-90} width={60} height={156} rx={8} fill={FILL} stroke={stroke} strokeWidth={2.5} />
      <circle cx={100} cy={-66} r={5} fill={ACCENT} />
      <path d="M84 -40 h32 M84 -28 h32" stroke={FAINT} strokeWidth={2} />
    </g>
  );
}

/** A thin client: a small screen. */
export function Thin({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x - 46} y={y - 32} width={92} height={62} rx={7} fill={FILL} stroke={LINE} strokeWidth={2} />
      <path d={`M${x} ${y + 30} v12 M${x - 22} ${y + 44} h44`} stroke={LINE} strokeWidth={2} strokeLinecap="round" />
    </g>
  );
}

/** An enterprise mainframe: a cabinet with drive bays. */
export function Mainframe({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x - 70} y={y - 120} width={140} height={240} rx={12} fill={FILL} stroke={ACCENT} strokeWidth={3} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path key={i} d={`M${x - 46} ${y - 86 + i * 32} h70`} stroke={i < 2 ? ACCENT : FAINT} strokeWidth={3} strokeLinecap="round" />
      ))}
      <circle cx={x + 40} cy={y - 86} r={5} fill={ACCENT} className="sc-breathe" />
    </g>
  );
}

export function Arrow({ x1, y1, x2, y2, d = 0, color = LINE, w = 2.5 }: { x1: number; y1: number; x2: number; y2: number; d?: number; color?: string; w?: number }) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = 13;
  const p = `M${x2 - h * Math.cos(a - 0.45)} ${y2 - h * Math.sin(a - 0.45)} L${x2} ${y2} L${x2 - h * Math.cos(a + 0.45)} ${y2 - h * Math.sin(a + 0.45)}`;
  return (
    <>
      <Line x1={x1} y1={y1} x2={x2} y2={y2} d={d} color={color} w={w} />
      <In d={d + 0.7}><path d={p} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" /></In>
    </>
  );
}

/** Boxes in a row joined by arrows (a pathway or a process). */
export function Steps({ y, items, ds, w = 250, gap = 60, hiLast = false, size = 20 }: { y: number; items: string[]; ds: number[]; w?: number; gap?: number; hiLast?: boolean; size?: number }) {
  const total = items.length * w + (items.length - 1) * gap;
  const x0 = 800 - total / 2;
  return (
    <>
      {items.map((t, i) => {
        const x = x0 + i * (w + gap);
        const last = hiLast && i === items.length - 1;
        return (
          <g key={t}>
            <In d={ds[i] ?? 0}>
              <Rect x={x} y={y - 46} w={w} h={92} r={16} stroke={last ? ACCENT : LINE} sw={last ? 3 : 2} />
              <T x={x + w / 2} y={y + 7} size={size} color={last ? ACCENT : INK}>{t}</T>
            </In>
            {i > 0 ? <Arrow x1={x - gap + 8} y1={y} x2={x - 8} y2={y} d={(ds[i] ?? 0) - 0.3} color={DIM} w={2} /> : null}
          </g>
        );
      })}
    </>
  );
}

/* -------------------------------------------------------------- scenes */

/* 1 ecosystem, not a company */
function Scene1() {
  const s = starts(1);
  return (
    <>
      <Headline n={1} />
      <EcoMap d={s[0] + 0.6} stagger={0.5} />
      <TagRow y={700} items={["commercial objectives", "technological responsibilities", "investment characteristics"]} ds={[s[1], s[1] + 1.4, s[1] + 2.8]} />
    </>
  );
}

/* 2 the four enterprises */
function Scene2() {
  const s = starts(2);
  return (
    <>
      <Headline n={2} />
      <EcoMap d={s[0]} hi={[]} stagger={0.15} />
      {ORDER.map((k, i) => {
        const [x, y] = POS[k];
        return <In key={k} d={s[i + 1]} dur={0.6}><Ent k={k} x={x} y={y} hi /></In>;
      })}
      {ORDER.map((k, i) => {
        const [x, y] = POS[k];
        return <Line key={k} x1={x + (x < 800 ? 220 : -220)} y1={y} x2={800 + (x < 800 ? -60 : 60)} y2={455 + (y < 455 ? -30 : 30)} d={s[5] + i * 0.3} color={ACCENT} w={2.5} />;
      })}
      <In d={s[5] + 1.4}><T x={800} y={705} size={22} color={DIM}>distinct specialisms · shared cooperation</T></In>
    </>
  );
}

/* 3 different risk, different horizon */
function Scene3() {
  const s = starts(3);
  const marks: [Key, number][] = [["computers", 330], ["design", 610], ["silicon", 990], ["memory", 1270]];
  return (
    <>
      <Headline n={3} />
      <TagRow y={250} items={["appetite for risk", "investment horizon", "technological uncertainty"]} ds={[s[0] + 1, s[0] + 2.2, s[0] + 3.4]} />
      <In d={s[1]}>
        <Line x1={240} y1={470} x2={1360} y2={470} d={s[1]} color={LINE} w={3} />
        <T x={240} y={520} anchor="start" size={19} color={DIM}>established technologies</T>
        <T x={1360} y={520} anchor="end" size={19} color={DIM}>long-term research</T>
      </In>
      {marks.map(([k, x], i) => (
        <In key={k} d={s[1] + 2 + i * 0.9}>
          <circle cx={x} cy={470} r={11} fill={i < 2 ? INK : ACCENT} />
          <T x={x} y={430} size={18} spacing={2} color={i < 2 ? INK : ACCENT}>{ENT[k].name.replace("ELARA ", "")}</T>
        </In>
      ))}
      <TagRow y={660} items={["risk", "capital requirements", "potential rewards"]} ds={[s[2], s[2] + 0.8, s[2] + 1.6]} color={ACCENT} stroke={ACCENT} />
    </>
  );
}

/* 4 Elara Silicon */
function Scene4() {
  const s = starts(4);
  return (
    <>
      <Headline n={4} />
      <In d={s[0]}><Chip x={800} y={265} s={110} accent /></In>
      <TagRow y={395} items={["general-purpose computing", "massively parallel processing", "hardware-level security"]} ds={[beat(4, 0, 0, 3), beat(4, 0, 1, 3), beat(4, 0, 2, 3)]} />
      <Steps y={515} items={["software execution", "hardware description", "FPGA", "semiconductor"]} ds={[beat(4, 1, 0, 4), beat(4, 1, 1, 4), beat(4, 1, 2, 4), beat(4, 1, 3, 4)]} w={250} gap={56} hiLast />
      <In d={s[2]}><T x={800} y={612} size={22} color={DIM}>processor developer and supplier · not a computer manufacturer</T></In>
      <In d={s[3]}><Status x={800} y={682} open={false}>NOT CURRENTLY ACCEPTING APPLICATIONS</Status></In>
    </>
  );
}

/* 5 Silicon: risk and reward */
function Scene5() {
  const s = starts(5);
  return (
    <>
      <Headline n={5} />
      <In d={s[0]}><Risk x={800} y={240} label="Very high technological and capital risk" strong /></In>
      <TagRow y={385} items={["substantial investment", "extensive validation", "manufacturing partnerships", "long development cycles"]} ds={[beat(5, 1, 0, 4), beat(5, 1, 1, 4), beat(5, 1, 2, 4), beat(5, 1, 3, 4)]} size={18} />
      <In d={s[2]}><T x={800} y={480} size={17} spacing={4} color={DIM}>POTENTIAL REWARDS</T></In>
      <TagRow y={535} items={["processor sales", "architectural IP", "technology licensing", "semiconductor industry"]} ds={[beat(5, 2, 0, 4), beat(5, 2, 1, 4), beat(5, 2, 2, 4), beat(5, 2, 3, 4)]} color={ACCENT} stroke={ACCENT} size={18} />
      <In d={s[3]}>
        <Line x1={300} y1={660} x2={1300} y2={660} d={s[3]} color={FAINT} w={2} />
        <T x={300} y={700} anchor="start" size={20} color={DIM}>substantial potential</T>
        <T x={1300} y={700} anchor="end" size={20} color={DIM}>equally substantial uncertainty</T>
      </In>
    </>
  );
}

/* 6 Elara Computers */
function Scene6() {
  const s = starts(6);
  return (
    <>
      <Headline n={6} />
      <In d={s[0]}><Computer x={800} y={290} s={1.05} stroke={INK} /></In>
      <Steps y={470} items={["design", "manufacture", "assembly", "distribution", "sale"]} ds={[beat(6, 1, 0, 5), beat(6, 1, 1, 5), beat(6, 1, 2, 5), beat(6, 1, 3, 5), beat(6, 1, 4, 5)]} w={190} gap={44} />
      <TagRow y={600} items={["security", "reliability", "architectural control"]} ds={[beat(6, 2, 0, 3), beat(6, 2, 1, 3), beat(6, 2, 2, 3)]} color={ACCENT} stroke={ACCENT} />
      <In d={s[3]}><Status x={800} y={688} open>OPEN TO EXPRESSIONS OF INTEREST</Status></In>
    </>
  );
}

/* 7 a computer company from day one */
function Scene7() {
  const s = starts(7);
  return (
    <>
      <Headline n={7} />
      <In d={s[0]}>
        <T x={210} y={232} anchor="start" size={19} spacing={3} color={DIM}>ELARA SILICON</T>
        <path d="M210 260 L1380 260" stroke={FAINT} strokeWidth={10} strokeLinecap="round" />
        <T x={1380} y={232} anchor="end" size={18} color={DIM}>semiconductor programme</T>
      </In>
      <In d={s[0] + 1.6}>
        <T x={210} y={342} anchor="start" size={19} spacing={3} color={ACCENT}>ELARA COMPUTERS</T>
        <circle cx={222} cy={372} r={10} fill={ACCENT} />
        <T x={250} y={379} anchor="start" size={19} color={ACCENT}>day one</T>
      </In>
      <Line x1={340} y1={372} x2={1380} y2={372} d={s[1]} dur={2} color={ACCENT} w={4} />
      <In d={s[1] + 1}><T x={800} y={420} size={19} color={DIM}>established processors · existing supply chains · Elara software and security</T></In>
      <TagRow y={540} items={["secure desktops", "workstations", "enterprise mainframes", "thin-client environments"]} ds={[beat(7, 2, 0, 4), beat(7, 2, 1, 4), beat(7, 2, 2, 4), beat(7, 2, 3, 4)]} />
      <In d={s[3]}><T x={800} y={670} size={24} color={ACCENT}>independent of the semiconductor timeline</T></In>
    </>
  );
}

/* 8 the processor may change, the company does not */
function Scene8() {
  const s = starts(8);
  const at = useCue();
  return (
    <>
      <Headline n={8} />
      <In d={s[0]}>
        <Rect x={480} y={180} w={640} h={310} r={26} stroke={INK} sw={2.5} />
        <T x={800} y={226} size={22} spacing={4} color={INK}>ELARA COMPUTERS</T>
        <T x={800} y={470} size={17} color={DIM}>every generation of Elara technology</T>
      </In>
      <g className="sc-out" style={{ animationDelay: at(s[2] + 1.2), animationDuration: "1s" }}>
        <In d={s[0] + 0.6}><Chip x={800} y={330} s={100} /><T x={800} y={422} size={17} color={DIM}>conventional processor</T></In>
      </g>
      <In d={s[2] + 1.6} dur={1.2}><Chip x={800} y={330} s={100} accent /><T x={800} y={422} size={17} color={ACCENT}>Elara processor</T></In>
      <In d={s[3]}><T x={640} y={548} size={26} color={DIM}>The processor may change.</T></In>
      <In d={s[4]}><T x={960} y={590} size={26} color={INK}>The company does not.</T></In>
      <In d={s[5]}>
        <T x={430} y={695} size={20} spacing={2} color={DIM}>ELARA SILICON</T>
        <Arrow x1={540} y1={688} x2={690} y2={688} d={s[5]} color={ACCENT} />
        <T x={800} y={695} size={20} spacing={2} color={INK}>ELARA COMPUTERS</T>
        <Arrow x1={912} y1={688} x2={1062} y2={688} d={s[5] + 1.6} color={ACCENT} />
        <T x={1170} y={695} size={20} spacing={2} color={DIM}>CUSTOMERS</T>
      </In>
      <In d={s[5] + 0.6}><T x={615} y={667} size={15} color={DIM}>processors</T></In>
      <In d={s[5] + 2.2}><T x={987} y={667} size={15} color={DIM}>complete systems</T></In>
    </>
  );
}

/* 9 the initial commercial opportunity */
function Scene9() {
  const s = starts(9);
  const at = useCue();
  const clients: [number, number][] = [[430, 280], [380, 430], [430, 580], [1170, 280], [1220, 430], [1170, 580]];
  return (
    <>
      <Headline n={9} />
      <g className="sc-out" style={{ animationDelay: at(s[1] - 0.2), animationDuration: "0.8s" }}>
        <In d={s[0] + 0.4}>
          <Tag x={800} y={330} size={22} color={DIM} stroke={DIM}>commoditised consumer market</Tag>
          <path d="M600 330 L1000 330" stroke={DIM} strokeWidth={3} />
        </In>
      </g>
      <TagRow y={190} items={["security", "infrastructure control", "specialised environments"]} ds={[beat(9, 1, 0, 3), beat(9, 1, 1, 3), beat(9, 1, 2, 3)]} color={ACCENT} stroke={ACCENT} />
      <In d={s[2]}><Mainframe x={800} y={420} /><T x={800} y={575} size={19} spacing={3} color={ACCENT}>ELARA MAINFRAME</T></In>
      {clients.map(([x, y], i) => (
        <g key={i}>
          <In d={s[2] + 1 + i * 0.25}><Thin x={x} y={y} /></In>
          <Line x1={x < 800 ? x + 60 : x - 60} y1={y} x2={x < 800 ? 728 : 872} y2={420} d={s[2] + 1.6 + i * 0.25} color={FAINT} w={2} />
        </g>
      ))}
      <In d={s[2] + 2.6}><T x={800} y={650} size={19} color={DIM}>existing computers kept as thin clients</T></In>
      <In d={s[3]}><T x={800} y={698} size={22} color={ACCENT}>a migration pathway, not a full replacement</T></In>
    </>
  );
}

/* 10 measured manufacturing */
function Scene10() {
  const s = starts(10);
  const at = useCue();
  return (
    <>
      <Headline n={10} />
      <Steps y={240} items={["customer specification", "build", "dispatch"]} ds={[s[0] + 0.4, s[0] + 1.4, s[0] + 2.4]} w={300} gap={70} />
      <In d={s[1]}>
        <rect x={300} y={360} width={1000} height={70} rx={14} fill="none" stroke={LINE} strokeWidth={2} />
      </In>
      <rect x={300} y={360} width={600} height={70} rx={14} fill="rgba(157,184,255,.22)" stroke={ACCENT} strokeWidth={2} className="sc-in" style={{ animationDelay: at(beat(10, 1, 0, 2)) }} />
      <In d={beat(10, 1, 0, 2)}>
        <T x={600} y={407} size={30} weight={600} color={INK}>60%</T>
        <T x={600} y={470} size={19} color={DIM}>upon order confirmation</T>
      </In>
      <In d={beat(10, 1, 1, 2)}>
        <T x={1100} y={407} size={30} weight={600} color={INK}>40%</T>
        <T x={1100} y={470} size={19} color={DIM}>prior to dispatch</T>
      </In>
      <TagRow y={570} items={["speculative inventory ↓", "manufacturing exposure ↓", "working capital ↓"]} ds={[beat(10, 2, 0, 3), beat(10, 2, 1, 3), beat(10, 2, 2, 3)]} />
      <In d={s[3]}>
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={620 + i * 76} y={690 - (i + 1) * 18} width={52} height={(i + 1) * 18} rx={4} fill={i > 2 ? ACCENT : FAINT} />
        ))}
        <T x={600} y={684} anchor="end" size={18} color={DIM}>built to order</T>
        <T x={1020} y={684} anchor="start" size={18} color={ACCENT}>standard lines, larger volumes</T>
      </In>
    </>
  );
}

/* 11 Computers: risk and reward */
function Scene11() {
  const s = starts(11);
  return (
    <>
      <Headline n={11} />
      <In d={s[0]}><Risk x={800} y={225} label="Primarily commercial and operational" /></In>
      <In d={s[1]}><T x={800} y={340} size={20} color={DIM}>established manufacturing · available components</T></In>
      <TagRow y={405} items={["customer acquisition", "manufacturing costs", "supply chain", "product support", "market adoption"]} ds={[0, 1, 2, 3, 4].map((k) => beat(11, 2, k, 5))} size={17} gap={14} />
      <In d={s[3]}><T x={800} y={490} size={17} spacing={4} color={DIM}>POTENTIAL REWARDS</T></In>
      <TagRow y={545} items={["hardware sales", "enterprise deployments", "bespoke manufacturing", "support and services"]} ds={[0, 1, 2, 3].map((k) => beat(11, 3, k, 4))} color={ACCENT} stroke={ACCENT} size={17} gap={14} />
      <TagRow y={615} items={["brand development", "future access to Elara technologies"]} ds={[beat(11, 4, 0, 2), beat(11, 4, 1, 2)]} color={ACCENT} stroke={ACCENT} size={17} gap={14} />
      <In d={s[5]}><T x={800} y={700} size={22} color={INK}>a nearer-term opportunity, without financing a new semiconductor architecture</T></In>
    </>
  );
}

/* 12 the long-term competitive advantage */
function Scene12() {
  const s = starts(12);
  const gens = ["generation 1", "generation 2", "generation 3", "future"];
  return (
    <>
      <Headline n={12} />
      {gens.map((g, i) => (
        <In key={g} d={s[0] + i * 0.6}>
          <Rect x={240 + i * 300} y={210} w={240} h={190} r={18} />
          <T x={360 + i * 300} y={250} size={17} spacing={2} color={DIM}>{g.toUpperCase()}</T>
        </In>
      ))}
      {gens.map((g, i) => (
        <In key={g} d={s[1] + i * 0.7}>
          <Chip x={360 + i * 300} y={315} s={64} accent={i >= 2} />
          <T x={360 + i * 300} y={380} size={15} color={i >= 2 ? ACCENT : DIM}>{i >= 2 ? "Elara processor" : "conventional"}</T>
        </In>
      ))}
      <In d={s[2]}>
        <rect x={240} y={450} width={1140} height={74} rx={16} fill="rgba(157,184,255,.10)" stroke={ACCENT} strokeWidth={2} />
        <T x={810} y={496} size={21} color={INK}>commercial identity · manufacturing operations · customer relationships</T>
      </In>
      <In d={s[3]}><T x={810} y={600} size={22} color={ACCENT}>market presence today</T></In>
      <In d={s[3] + 2}><T x={810} y={650} size={19} color={DIM}>future advances subject to successful development and commercial availability</T></In>
    </>
  );
}

/* 13 Elara Industrial Design */
function Scene13() {
  const s = starts(13);
  const left = ["computer enclosures", "thermal management", "modular hardware"];
  const right = ["industrial equipment", "mechanical integration", "specialised appliances"];
  return (
    <>
      <Headline n={13} />
      <In d={s[0]}>
        <path d="M720 230 h160 l40 40 v260 h-200 z" fill={FILL} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        <path d="M740 300 h120 M740 330 h120 M740 360 h120" stroke={FAINT} strokeWidth={3} strokeLinecap="round" />
        <path d="M680 230 v300 M670 230 h20 M670 530 h20" stroke={ACCENT} strokeWidth={1.5} />
        <path d="M720 570 h200 M720 560 v20 M920 560 v20" stroke={ACCENT} strokeWidth={1.5} />
        <circle cx={880} cy={480} r={12} fill="none" stroke={ACCENT} strokeWidth={2} />
      </In>
      <Items x={220} y={300} items={left} ds={[0, 1, 2].map((k) => beat(13, 1, k, 3))} size={23} gap={70} />
      <Items x={1010} y={300} items={right} ds={[0, 1, 2].map((k) => beat(13, 2, k, 3))} size={23} gap={70} />
      <In d={s[3]}>
        <Arrow x1={760} y1={600} x2={580} y2={652} d={s[3]} color={ACCENT} />
        <Arrow x1={880} y1={600} x2={1060} y2={652} d={s[3] + 0.8} color={ACCENT} />
        <T x={520} y={695} size={20} color={INK}>the Elara ecosystem</T>
        <T x={1120} y={695} size={20} color={INK}>independent clients</T>
      </In>
    </>
  );
}

/* 14 Industrial Design: risk and reward */
function Scene14() {
  const s = starts(14);
  return (
    <>
      <Headline n={14} />
      <In d={s[0]}><Risk x={800} y={225} label="Engineering and project delivery" /></In>
      <In d={s[1]}><T x={800} y={340} size={20} color={DIM}>within established engineering and manufacturing disciplines</T></In>
      <Steps y={440} items={["feasibility", "prototyping", "tooling", "production cost", "demand", "delivery"]} ds={[0, 1, 2, 3, 4, 5].map((k) => beat(14, 2, k, 6))} w={170} gap={30} size={18} />
      <TagRow y={580} items={["design contracts", "engineering services", "IP licensing", "product development"]} ds={[0, 1, 2, 3].map((k) => beat(14, 3, k, 4))} color={ACCENT} stroke={ACCENT} size={18} />
      <In d={s[4]}><T x={800} y={690} size={22} color={INK}>returns depend on individual projects and contracts</T></In>
    </>
  );
}

/* 15 Elara Memory Research and Development */
function Scene15() {
  const s = starts(15);
  const cores: [number, number][] = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) cores.push([520 + c * 62, 330 + r * 62]);
  return (
    <>
      <Headline n={15} />
      <In d={s[0]}>
        {cores.map(([x, y], i) => <rect key={i} x={x} y={y} width={46} height={46} rx={6} fill={FILL} stroke={LINE} strokeWidth={1.6} />)}
        <T x={613} y={545} size={17} spacing={2} color={DIM}>PARALLEL CORES</T>
      </In>
      <In d={s[1]}>
        <Rect x={1000} y={300} w={190} h={180} r={14} stroke={ACCENT} sw={3} />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M1024 ${336 + i * 36} h142`} stroke={FAINT} strokeWidth={10} strokeLinecap="round" />)}
        <T x={1095} y={520} size={24} weight={600} color={ACCENT}>ERAM</T>
        <T x={1095} y={552} size={16} color={DIM}>proposed memory architecture</T>
      </In>
      <In d={s[2]}>
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={`M780 ${330 + i * 34} L1000 ${330 + i * 34}`} stroke={ACCENT} strokeWidth={2} className="hw-packets" pathLength={100} style={{ animationDuration: "1.8s", animationDelay: `${-i * 0.3}s` }} />
        ))}
        <T x={890} y={282} size={24} weight={600} color={INK}>IBIC</T>
        <T x={890} y={310} size={16} color={DIM}>Interpose Bus InterConnect</T>
      </In>
      <In d={s[3]}>
        <T x={800} y={660} size={21} color={INK}>complementing Elara Silicon&apos;s massively parallel architecture</T>
        <T x={800} y={705} size={19} color={DIM}>with potential applications beyond the Elara ecosystem</T>
      </In>
    </>
  );
}

/* 16 Memory R&D: risk and reward */
function Scene16() {
  const s = starts(16);
  return (
    <>
      <Headline n={16} />
      <In d={s[0]}><Risk x={800} y={220} label="Very high research and technological risk" strong /></In>
      <TagRow y={350} items={["scientific", "engineering", "manufacturing uncertainty"]} ds={[0, 1, 2].map((k) => beat(16, 1, k, 3))} size={18} />
      <TagRow y={420} items={["specialised materials", "fabrication facilities", "extensive testing", "lengthy programmes"]} ds={[0, 1, 2, 3].map((k) => beat(16, 2, k, 4))} size={18} />
      <In d={s[3]}><T x={800} y={505} size={17} spacing={4} color={DIM}>POTENTIAL REWARDS</T></In>
      <TagRow y={560} items={["memory IP", "interconnect licensing", "specialised components"]} ds={[0, 1, 2].map((k) => beat(16, 3, k, 3))} color={ACCENT} stroke={ACCENT} size={18} />
      <TagRow y={630} items={["manufacturer relationships", "applications beyond computers"]} ds={[beat(16, 4, 0, 2), beat(16, 4, 1, 2)]} color={ACCENT} stroke={ACCENT} size={18} />
      <In d={s[5]}><T x={800} y={705} size={22} color={INK}>considerable uncertainty · potentially significant value</T></In>
    </>
  );
}

/* 17 how the enterprises cooperate */
function Scene17() {
  const s = starts(17);
  const P: Record<Key, [number, number]> = { memory: [330, 280], silicon: [800, 280], design: [330, 540], computers: [800, 540] };
  return (
    <>
      <Headline n={17} />
      {(Object.keys(P) as Key[]).map((k, i) => (
        <In key={k} d={s[0] + i * 0.4}><g opacity={0.45}><Ent k={k} x={P[k][0]} y={P[k][1]} w={400} sub={false} /></g></In>
      ))}
      <In d={s[1]}><Ent k="silicon" x={800} y={280} w={400} hi sub={false} /><T x={800} y={208} size={17} color={DIM}>processor technologies</T></In>
      <In d={s[2]}><Ent k="memory" x={330} y={280} w={400} hi sub={false} /><T x={330} y={360} size={17} color={DIM}>memory and interconnect</T></In>
      <Arrow x1={532} y1={280} x2={598} y2={280} d={s[2] + 0.6} color={ACCENT} />
      <In d={s[3]}><Ent k="design" x={330} y={540} w={400} hi sub={false} /><T x={330} y={620} size={17} color={DIM}>physical engineering and design</T></In>
      <Arrow x1={532} y1={540} x2={598} y2={540} d={s[3] + 0.6} color={ACCENT} />
      <Arrow x1={800} y1={340} x2={800} y2={482} d={s[3] + 1} color={ACCENT} />
      <In d={s[4]}><Ent k="computers" x={800} y={540} w={400} hi sub={false} /></In>
      <Arrow x1={1002} y1={540} x2={1180} y2={540} d={s[4] + 0.5} color={ACCENT} w={3} />
      <In d={s[4] + 1}><Tag x={1300} y={540} size={22} color={ACCENT} stroke={ACCENT}>MARKET</Tag></In>
      <In d={s[5]}><T x={800} y={700} size={22} color={INK}>specialised capabilities · distinct commercial purposes</T></In>
    </>
  );
}

/* 18 the investment landscape */
function Scene18() {
  const s = starts(18);
  const cols = [210, 520, 890, 1100];
  const rows: [string, string, string, string][] = [
    ["Elara Computers", "Commercial and operational", "Nearer-term", "Hardware, contracts, brand"],
    ["Elara Industrial Design", "Engineering, project delivery", "Project-dependent", "Design services, contracts, IP"],
    ["Elara Silicon", "Very high technological, capital", "Long-term", "Processors, architectural IP"],
    ["Elara Memory R&D", "Very high research, technological", "Long-term", "Memory, interconnect, licensing"],
  ];
  return (
    <>
      <Headline n={18} />
      <In d={s[0]}>
        {["ENTERPRISE", "PRINCIPAL RISK", "HORIZON", "POTENTIAL REWARDS"].map((h, i) => (
          <T key={h} x={cols[i]} y={225} anchor="start" size={16} spacing={3} color={DIM}>{h}</T>
        ))}
        <path d="M190 245 H1410" stroke={FAINT} strokeWidth={2} />
      </In>
      {rows.map((r, i) => (
        <In key={r[0]} d={s[i + 1]}>
          <Rect x={190} y={262 + i * 96} w={1220} h={80} r={14} stroke={i === 0 ? ACCENT : LINE} sw={i === 0 ? 2.5 : 1.6} />
          {r.map((c, j) => (
            <T key={j} x={cols[j]} y={310 + i * 96} anchor="start" size={j === 0 ? 20 : 18} weight={j === 0 ? 600 : 400} color={j === 0 && i === 0 ? ACCENT : j === 1 && i >= 2 ? INK : j === 0 ? INK : DIM}>{c}</T>
          ))}
        </In>
      ))}
      <In d={s[5]}><T x={800} y={680} size={21} color={INK}>qualitative assessments, not guarantees of commercial performance</T></In>
    </>
  );
}

/* 19 enterprise-specific participation */
function Scene19() {
  const s = starts(19);
  const xs = [230, 610, 990, 1370];
  return (
    <>
      <Headline n={19} />
      {ORDER.map((k, i) => (
        <In key={k} d={s[0] + i * 0.3}>
          <g opacity={i === 0 ? 1 : 0.5}><Ent k={k} x={xs[i]} y={300} w={340} sub={false} hi={i === 0} size={17} /></g>
        </In>
      ))}
      <In d={s[0] + 2}>
        <circle cx={230} cy={470} r={26} fill="none" stroke={ACCENT} strokeWidth={3} />
        <circle cx={230} cy={462} r={8} fill={ACCENT} />
        <path d="M216 484 q14 -14 28 0" stroke={ACCENT} strokeWidth={3} fill="none" />
        <Line x1={230} y1={444} x2={230} y2={358} d={s[0] + 2.2} color={ACCENT} w={2.5} />
        <T x={230} y={530} size={18} color={ACCENT}>investor or partner</T>
      </In>
      {[0, 1, 2].map((i) => (
        <In key={i} d={s[1] + i * 0.4}>
          <circle cx={(xs[i] + xs[i + 1]) / 2} cy={300} r={18} fill="#000" stroke={DIM} strokeWidth={2} />
          <path d={`M${(xs[i] + xs[i + 1]) / 2 - 7} 293 l14 14 M${(xs[i] + xs[i + 1]) / 2 + 7} 293 l-14 14`} stroke={DIM} strokeWidth={2.5} strokeLinecap="round" />
        </In>
      ))}
      <In d={s[1] + 1.5}><T x={800} y={420} size={20} color={DIM}>no automatic ownership or participation in another</T></In>
      {xs.map((x, i) => (
        <In key={x} d={s[2] + i * 0.4}>
          <path d={`M${x - 34} 570 h52 l16 16 v66 h-68 z`} fill={FILL} stroke={LINE} strokeWidth={2} strokeLinejoin="round" />
          <path d={`M${x - 22} 600 h40 M${x - 22} 616 h40 M${x - 22} 632 h28`} stroke={FAINT} strokeWidth={2} />
        </In>
      ))}
      <In d={s[2] + 1.8}><T x={800} y={700} size={20} color={INK}>its own agreements, responsibilities and commercial terms</T></In>
    </>
  );
}

/* 20 current partnership opportunity */
function Scene20() {
  const s = starts(20);
  const a = ["strategic investment", "manufacturing and assembly", "electronics engineering", "supply-chain development"];
  const b = ["commercial distribution", "enterprise sales", "business development", "operational management"];
  return (
    <>
      <Headline n={20} />
      <In d={s[0]}><Status x={800} y={225} open>ELARA COMPUTERS · OPEN</Status></In>
      <Items x={330} y={340} items={a} ds={[0, 1, 2, 3].map((k) => beat(20, 1, k, 4))} size={24} gap={62} />
      <Items x={900} y={340} items={b} ds={[0, 1, 2, 3].map((k) => beat(20, 2, k, 4))} size={24} gap={62} />
      <In d={s[3]}><Status x={800} y={655} open={false}>ELARA SILICON · NOT CURRENTLY ACCEPTING</Status></In>
    </>
  );
}

/* 21 participate early */
function Scene21() {
  const s = starts(21);
  return (
    <>
      <Headline n={21} />
      <In d={s[0]}>
        <Line x1={240} y1={300} x2={1360} y2={300} d={s[0]} dur={2} color={LINE} w={3} />
        <circle cx={330} cy={300} r={12} fill={ACCENT} />
        <T x={330} y={260} size={19} color={ACCENT}>now</T>
        <circle cx={1260} cy={300} r={10} fill="none" stroke={DIM} strokeWidth={2.5} />
        <T x={1260} y={260} size={19} color={DIM}>ecosystem maturity</T>
      </In>
      <In d={s[0] + 2}><T x={330} y={350} size={18} color={DIM}>Elara Computers</T></In>
      {["established manufacturing", "differentiated products", "proprietary technologies as available"].map((t, i) => (
        <In key={t} d={beat(21, 1, i, 3)}>
          <Rect x={210 + i * 410} y={420} w={360} h={130} r={18} stroke={i === 2 ? DIM : LINE} />
          <T x={390 + i * 410} y={493} size={20} color={i === 2 ? DIM : INK}>{t}</T>
        </In>
      ))}
      <In d={s[2]}><T x={800} y={650} size={26} color={ACCENT}>viable in its own right</T></In>
      <In d={s[2] + 2.5}><T x={800} y={700} size={20} color={DIM}>not waiting for future research</T></In>
    </>
  );
}

/* 22 become part of Elara */
function Scene22() {
  const s = starts(22);
  return (
    <>
      <In d={s[0]}><T x={800} y={180} size={30} color={INK}>Independent enterprises.</T></In>
      <In d={s[1]}><T x={800} y={228} size={30} color={INK}>Complementary technologies.</T></In>
      <In d={s[2]}><T x={800} y={276} size={30} color={ACCENT}>A shared technological future.</T></In>
      <In d={s[3]}><Mark x={800} y={385} r={44} /></In>
      <In d={s[3] + 1}><T x={800} y={490} size={22} spacing={6} color={INK}>ELARA COMPUTERS</T></In>
      <In d={s[4]}>
        <Status x={800} y={560} open>EXPRESS YOUR INTEREST</Status>
        <T x={800} y={628} size={26} spacing={1} weight={600} color={ACCENT}>info@elaracore.eu</T>
      </In>
      <In d={s[4] + 0.5}>
        <T x={800} y={680} size={14} color={DIM}>This information is provided for preliminary commercial discussion and does not constitute a formal offer of securities.</T>
        <T x={800} y={702} size={14} color={DIM}>Any investment or partnership is subject to due diligence, definitive agreements and applicable regulatory requirements.</T>
      </In>
    </>
  );
}

const SCENES: Record<number, () => ReactNode> = {
  1: Scene1, 2: Scene2, 3: Scene3, 4: Scene4, 5: Scene5, 6: Scene6, 7: Scene7, 8: Scene8, 9: Scene9, 10: Scene10, 11: Scene11,
  12: Scene12, 13: Scene13, 14: Scene14, 15: Scene15, 16: Scene16, 17: Scene17, 18: Scene18, 19: Scene19, 20: Scene20, 21: Scene21, 22: Scene22,
};

export function InvestorScene({ n, lang = "en", warp }: { n: number; lang?: Lang; warp: Warp }) {
  const S = SCENES[n];
  return (
    <SceneCtx.Provider value={{ lang, warp, dict: lang === "de" ? INV_DE : INV_ES }}>
      <svg viewBox="0 0 1600 900" className="show-svg" role="img" aria-hidden="true" fontFamily="Inter, ui-sans-serif, system-ui, sans-serif">
        {S ? <S /> : null}
      </svg>
    </SceneCtx.Provider>
  );
}

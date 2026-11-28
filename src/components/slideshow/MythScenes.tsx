import { createContext, useContext, type CSSProperties, type ReactNode } from "react";
import type { MythChapter } from "@/content/slideshow/elara-myth";
import { mythFor } from "@/content/slideshow/myth";
import type { Lang } from "@/i18n/config";
import { MYTH_DE } from "./myth-de";
import { MYTH_ES } from "./myth-es";

/*
 * Procedural scenes for "Who was Elara?". One scene per chapter, drawn on a 1600x900 stage.
 * Cues are given as a sentence number within the chapter (k) plus an optional offset in seconds,
 * so every picture lands on the words it illustrates. Animations are CSS (see "Myth show" in
 * globals.css); `offset` is how far into the chapter the audio already was when the scene mounted.
 */

const GOLD = "#f2c879";
const GOLD_D = "#b88a3e";
const INK = "#eef2fb";
const DIM = "rgba(238,242,251,.55)";
const FAINT = "rgba(238,242,251,.16)";
const SKY = "#9db8ff";
const TEAL = "#6fd9c3";
const RED = "#e0705f";
/* Cinzel (Roman capitals) for names and Cormorant Garamond for phrases; both are loaded in MythShow. */
const CAPS = 'var(--font-cinzel), "Times New Roman", serif';
const SOFT = 'var(--font-cormorant), Georgia, serif';

const Ctx = createContext<{ offset: number; ch: MythChapter; lang: Lang }>({ offset: 0, ch: mythFor("en").chapters[0], lang: "en" });

/* Scene text is written in English; Spanish swaps it by exact string. */
function useTr() {
  const { lang } = useContext(Ctx);
  return (x: ReactNode): ReactNode => (lang !== "en" && typeof x === "string" ? (lang === "de" ? MYTH_DE : MYTH_ES)[x] ?? x : x);
}

function useCue() {
  const { offset, ch } = useContext(Ctx);
  return {
    /** Animation delay for sentence k (plus seconds), relative to when this scene mounted. */
    at: (k: number, plus = 0) => `${(ch.sentences[k].at - ch.start + plus - offset).toFixed(3)}s`,
    /** Length of sentence k in seconds. */
    len: (k: number) => (ch.sentences[k + 1]?.at ?? ch.end) - ch.sentences[k].at,
  };
}

type Anim = { k: number; plus?: number; dur?: number; cls?: string; children: ReactNode; style?: CSSProperties };
function A({ k, plus = 0, dur = 0.9, cls = "sc-in", children, style }: Anim) {
  const { at } = useCue();
  return <g className={cls} style={{ animationDelay: at(k, plus), animationDuration: `${dur}s`, ...style }}>{children}</g>;
}

function Draw({ d, k, plus = 0, dur = 1.2, color = GOLD, w = 3, fill = "none", dash, glow }: { d: string; k: number; plus?: number; dur?: number; color?: string; w?: number; fill?: string; dash?: string; glow?: boolean }) {
  const { at } = useCue();
  return (
    <path
      d={d}
      pathLength={1}
      className={dash ? "sc-in" : "sc-draw"}
      style={{ animationDelay: at(k, plus), animationDuration: `${dur}s`, strokeDasharray: dash }}
      stroke={color}
      strokeWidth={w}
      fill={fill}
      strokeLinecap="round"
      strokeLinejoin="round"
      filter={glow ? "url(#m-glow)" : undefined}
    />
  );
}

function Tx({ x, y, children, size = 30, color = INK, anchor = "middle", weight = 500, spacing, face }: { x: number; y: number; children: ReactNode; size?: number; color?: string; anchor?: "start" | "middle" | "end"; weight?: number; spacing?: number; face?: "caps" | "serif" | "italic" }) {
  const tr = useTr();
  return (
    <text x={x} y={y} textAnchor={anchor} fill={color} fontSize={size} fontWeight={weight} letterSpacing={spacing} style={face ? { fontFamily: face === "caps" ? CAPS : SOFT, fontStyle: face === "italic" ? "italic" : undefined } : undefined}>
      {tr(children)}
    </text>
  );
}

/* ------------------------------------------------------------------ shared pieces */

const STARS = (() => {
  let s = 11;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: 84 }, () => ({
    x: +(r() * 1600).toFixed(1),
    y: +(r() * 900).toFixed(1),
    r: +(0.6 + r() * 1.5).toFixed(2),
    o: +(0.25 + r() * 0.55).toFixed(2),
    tw: r() < 0.35,
    d: +(r() * 5).toFixed(2),
  }));
})();

function Defs() {
  return (
    <defs>
      <filter id="m-glow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="7" result="b" />
        <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
      </filter>
      <filter id="m-blur" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="7" /></filter>
      <radialGradient id="m-halo" cx="50%" cy="50%" r="50%">
        <stop offset="62%" stopColor="#ffb870" stopOpacity=".3" />
        <stop offset="100%" stopColor="#ffb870" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="m-shade" cx="38%" cy="32%" r="85%">
        <stop offset="0%" stopColor="#fff4e1" stopOpacity=".22" />
        <stop offset="50%" stopColor="#000" stopOpacity="0" />
        <stop offset="100%" stopColor="#00000c" stopOpacity=".85" />
      </radialGradient>
      <radialGradient id="m-warm" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor={GOLD} stopOpacity=".55" />
        <stop offset="100%" stopColor={GOLD} stopOpacity="0" />
      </radialGradient>
      <radialGradient id="m-teal" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor={TEAL} stopOpacity=".4" />
        <stop offset="100%" stopColor={TEAL} stopOpacity="0" />
      </radialGradient>
      <radialGradient id="m-rock" cx="36%" cy="30%" r="80%">
        <stop offset="0%" stopColor="#8d8579" />
        <stop offset="60%" stopColor="#4a443d" />
        <stop offset="100%" stopColor="#15120f" />
      </radialGradient>
      <linearGradient id="m-earth" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#5a3f29" />
        <stop offset="100%" stopColor="#140d08" />
      </linearGradient>
    </defs>
  );
}

function Stars({ dim = 1 }: { dim?: number }) {
  return (
    <g opacity={dim}>
      {STARS.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" opacity={s.o} className={s.tw ? "myth-tw" : undefined} style={s.tw ? { animationDelay: `${s.d}s` } : undefined} />
      ))}
    </g>
  );
}

/** A full-stage colour wash for a scene's mood. */
function Wash({ id, top, bottom, glowAt, glow }: { id: string; top: string; bottom: string; glowAt?: [number, number]; glow?: string }) {
  const { offset } = useContext(Ctx);
  return (
    <g className="sc-in" style={{ animationDuration: "1.2s", animationDelay: `${-offset}s` }}>
      <linearGradient id={`w-${id}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={top} />
        <stop offset="100%" stopColor={bottom} />
      </linearGradient>
      <rect width="1600" height="900" fill={`url(#w-${id})`} />
      {glowAt ? (
        <>
          <radialGradient id={`g-${id}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={glow ?? GOLD} stopOpacity=".26" />
            <stop offset="100%" stopColor={glow ?? GOLD} stopOpacity="0" />
          </radialGradient>
          <circle cx={glowAt[0]} cy={glowAt[1]} r="620" fill={`url(#g-${id})`} />
        </>
      ) : null}
    </g>
  );
}

const BANDS: [number, number, string][] = [
  [0.06, 0.09, "#e8c9a4"], [0.15, 0.07, "#a8693f"], [0.22, 0.1, "#f0d9b8"], [0.32, 0.08, "#9a5a36"], [0.4, 0.12, "#e3bd93"],
  [0.52, 0.07, "#b8764a"], [0.59, 0.1, "#efd3ae"], [0.69, 0.08, "#a2623b"], [0.77, 0.1, "#e6c49c"], [0.87, 0.1, "#b57a4f"],
];

function Jupiter({ id, cx, cy, r }: { id: string; cx: number; cy: number; r: number }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r * 1.5} fill="url(#m-halo)" />
      <clipPath id={`jc-${id}`}><circle cx={cx} cy={cy} r={r} /></clipPath>
      <g clipPath={`url(#jc-${id})`}>
        <rect x={cx - r} y={cy - r} width={2 * r} height={2 * r} fill="#c9946a" />
        <g filter="url(#m-blur)">
          {BANDS.map(([y0, h, c], i) => <rect key={i} x={cx - r - 20} y={cy - r + y0 * 2 * r} width={2 * r + 40} height={h * 2 * r} fill={c} />)}
          <ellipse cx={cx + r * 0.3} cy={cy + r * 0.28} rx={r * 0.2} ry={r * 0.1} fill="#b5523b" />
        </g>
        <circle cx={cx} cy={cy} r={r} fill="url(#m-shade)" />
      </g>
    </g>
  );
}

/** A small body moving round an ellipse. x and y are two sine-eased slides a quarter turn apart. */
function Orbiter({ cx, cy, rx, ry, tilt = 0, period, phase = 0, r = 8, color = GOLD, glow = true, ring = true, ringColor = FAINT }: { cx: number; cy: number; rx: number; ry: number; tilt?: number; period: number; phase?: number; r?: number; color?: string; glow?: boolean; ring?: boolean; ringColor?: string }) {
  const half = period / 2;
  return (
    <g transform={`translate(${cx} ${cy}) rotate(${tilt})`}>
      {ring ? <ellipse rx={rx} ry={ry} fill="none" stroke={ringColor} strokeWidth="1.6" strokeDasharray="3 7" /> : null}
      <g className="myth-ox" style={{ ["--a" as string]: `${rx}px`, animationDuration: `${half}s`, animationDelay: `${-phase * period}s` }}>
        <g className="myth-oy" style={{ ["--b" as string]: `${ry}px`, animationDuration: `${half}s`, animationDelay: `${-(phase * period + period / 4)}s` }}>
          <circle r={r} fill={color} filter={glow ? "url(#m-glow)" : undefined} />
        </g>
      </g>
    </g>
  );
}

/** A robed figure, standing on (x, y). */
function Person({ x, y, s = 1, color = GOLD, fill = "rgba(242,200,121,.12)", glow = false }: { x: number; y: number; s?: number; color?: string; fill?: string; glow?: boolean }) {
  const d = `M${x - 36 * s} ${y} Q${x - 40 * s} ${y - 62 * s} ${x - 15 * s} ${y - 116 * s} L${x + 15 * s} ${y - 116 * s} Q${x + 40 * s} ${y - 62 * s} ${x + 36 * s} ${y} Z`;
  return (
    <g filter={glow ? "url(#m-glow)" : undefined}>
      <path d={d} fill={fill} stroke={color} strokeWidth={2.5} strokeLinejoin="round" />
      <circle cx={x} cy={y - 146 * s} r={22 * s} fill={fill} stroke={color} strokeWidth={2.5} />
    </g>
  );
}

const BOLT = "M0 0 L-34 78 L-6 78 L-40 168 L44 58 L14 58 L40 0 Z";

function Bolt({ x, y, s = 1, color = GOLD }: { x: number; y: number; s?: number; color?: string }) {
  return <path d={BOLT} transform={`translate(${x} ${y}) scale(${s})`} fill={color} filter="url(#m-glow)" />;
}

/** The watching eye of Hera, centred on (x, y). `w` is half its width. */
function Eye({ x, y, w = 240, open }: { x: number; y: number; w?: number; open?: { k: number; plus?: number } }) {
  const h = w * 0.58;
  const lid = `M${x - w} ${y} Q${x} ${y - h * 1.7} ${x + w} ${y} Q${x} ${y + h * 1.7} ${x - w} ${y} Z`;
  const body = (
    <g>
      <path d={lid} fill="rgba(111,217,195,.06)" stroke={TEAL} strokeWidth={3} />
      <clipPath id={`eye-${Math.round(x)}-${Math.round(y)}`}><path d={lid} /></clipPath>
      <g clipPath={`url(#eye-${Math.round(x)}-${Math.round(y)})`}>
        <circle cx={x} cy={y} r={w * 0.42} fill="#0d3d37" />
        <circle cx={x} cy={y} r={w * 0.42} fill="none" stroke={GOLD} strokeWidth={3} />
        <circle cx={x} cy={y} r={w * 0.3} fill="#1b8f7e" />
        <circle cx={x} cy={y} r={w * 0.3} fill="none" stroke={GOLD_D} strokeWidth={2} strokeDasharray="4 6" />
        <circle cx={x} cy={y} r={w * 0.17} fill="#03100e" />
        <circle cx={x - w * 0.07} cy={y - w * 0.08} r={w * 0.04} fill="#fff" opacity=".85" />
      </g>
      <circle cx={x} cy={y} r={w * 0.7} fill="url(#m-teal)" className="sc-breathe" />
    </g>
  );
  return open ? <A k={open.k} plus={open.plus} dur={1.2} cls="myth-open">{body}</A> : body;
}

/* ------------------------------------------------------------------ the scenes */

/* 1 -------------------------------------------------- a name in the sky */
function Sky({ withText }: { withText: boolean }) {
  return (
    <>
      <Wash id="s1" top="#060a1c" bottom="#02030a" glowAt={[1180, 450]} glow="#ff9d55" />
      <Jupiter id="a" cx={1180} cy={450} r={235} />
      <Orbiter cx={1180} cy={450} rx={400} ry={112} tilt={-14} period={26} phase={0.18} r={9} />
      {withText ? (
        <>
          <A k={0} plus={0.1} dur={1.8}>
            <text x="108" y="430" fill={GOLD} fontSize="150" style={{ fontFamily: CAPS }} fontWeight={400} className="myth-track" filter="url(#m-glow)">ELARA</text>
          </A>
          <A k={0} plus={1.2} dur={1.2}><Tx x={116} y={494} anchor="start" size={26} color={DIM} spacing={6}>THE NAME IN THE SKY</Tx></A>
          <A k={1} plus={0.1} dur={1}>
            <path d="M116 548 L470 548" stroke={GOLD} strokeWidth={2} opacity=".7" />
            <Tx x={116} y={606} anchor="start" size={42} color={INK} face="italic" weight={400}>the woman it belonged to</Tx>
          </A>
        </>
      ) : null}
    </>
  );
}

/* 2 ------------------------------------------------ a princess of Boeotia */
function Columns({ x, flip }: { x: number; flip?: boolean }) {
  const xs = flip ? [x, x - 120] : [x, x + 120];
  return (
    <g stroke={GOLD} strokeWidth={2} fill="rgba(242,200,121,.05)" opacity=".5">
      {xs.map((cx) => (
        <g key={cx}>
          <rect x={cx - 30} y={168} width={60} height={30} />
          <rect x={cx - 24} y={198} width={48} height={470} />
          {[-12, 0, 12].map((o) => <path key={o} d={`M${cx + o} 204 L${cx + o} 662`} stroke={GOLD} opacity=".35" strokeWidth={1.4} />)}
          <rect x={cx - 34} y={668} width={68} height={22} />
        </g>
      ))}
    </g>
  );
}

function Scene2() {
  return (
    <>
      <Wash id="s2" top="#0b1033" bottom="#16102a" glowAt={[800, 640]} glow="#d08a3c" />
      <A k={0} dur={2}>
        <path d="M96 138 L1504 138" stroke={GOLD} strokeWidth={2} opacity=".4" />
        <rect x={96} y={144} width={1408} height={22} fill="rgba(242,200,121,.05)" stroke={GOLD} strokeWidth={1.5} opacity=".4" />
        <Columns x={150} />
        <Columns x={1450} flip />
      </A>
      <A k={0} plus={0.2} dur={1}>
        <Tx x={520} y={238} size={38} color={GOLD} face="caps" weight={500}>ORCHOMENUS</Tx>
        <Tx x={520} y={274} size={22} color={DIM} spacing={4}>KING IN BOEOTIA</Tx>
      </A>
      <Draw d="M560 300 C 640 380, 740 410, 780 452" k={0} plus={2.3} dur={1.4} color={GOLD} w={2.5} />
      <A k={0} plus={3} dur={1.2}>
        <Person x={800} y={640} s={1.25} glow />
        <Tx x={800} y={704} size={34} color={GOLD} face="caps" spacing={8}>ELARA</Tx>
      </A>
      <A k={1} plus={0.2} dur={1}>
        <Tx x={800} y={262} size={30} color={DIM} face="italic">or</Tx>
        <Tx x={1080} y={238} size={38} color="rgba(242,200,121,.7)" face="caps" weight={500}>MINYAS</Tx>
        <Tx x={1080} y={274} size={22} color={DIM} spacing={4}>SOME TELLERS SAY</Tx>
      </A>
      <Draw d="M1040 300 C 960 380, 860 410, 820 452" k={1} plus={0.9} dur={1.4} color={GOLD} w={2.5} dash="2 10" />
      <A k={2} plus={0.1} dur={2.3} cls="myth-flicker">
        <Tx x={800} y={340} size={58} color={GOLD} face="italic" weight={400}>?</Tx>
      </A>
      <A k={3} plus={1.6} dur={0.4} cls="myth-flash">
        <circle cx={800} cy={540} r={260} fill="url(#m-warm)" />
      </A>
      <Draw d="M1290 140 L1252 262 L1286 262 L1190 384 L1222 384 L890 512" k={3} plus={1.6} dur={0.55} color="#fff3c8" w={9} glow />
      <A k={3} plus={1.7} dur={1}>
        <Tx x={1302} y={116} size={30} color={GOLD} spacing={8}>ZEUS</Tx>
      </A>
    </>
  );
}

/* 3 ------------------------------------------------------ Hera's jealousy */
function Scene3() {
  const { at } = useCue();
  const lovers = [250, 520, 1080, 1350];
  return (
    <>
      <Wash id="s3" top="#031a1a" bottom="#05060d" glowAt={[800, 290]} glow={TEAL} />
      <Eye x={800} y={280} w={250} open={{ k: 0, plus: 1.2 }} />
      <A k={0} plus={2.2} dur={1.4}>
        {Array.from({ length: 14 }, (_, i) => {
          const a = (Math.PI * (i + 0.5)) / 14;
          return <path key={i} d={`M${800 + Math.cos(a + Math.PI) * 300} ${280 + Math.sin(a + Math.PI) * 170} L${800 + Math.cos(a + Math.PI) * 360} ${280 + Math.sin(a + Math.PI) * 220}`} stroke={TEAL} strokeWidth={2} opacity=".35" />;
        })}
      </A>
      <A k={1} plus={0.3} dur={1}>
        <Tx x={800} y={500} size={34} color={TEAL} face="caps" spacing={14}>JEALOUSY</Tx>
      </A>
      {lovers.map((x, i) => (
        <g key={x}>
          <A k={2} plus={0.4 + i * 1.1} dur={0.8}>
            <g className="myth-dim" style={{ animationDelay: at(2, 1.6 + i * 1.1) }}>
              <Person x={x} y={700} s={0.72} color={GOLD} fill="rgba(242,200,121,.1)" />
            </g>
          </A>
          <Draw d={`M800 280 L${x} ${700 - 100}`} k={2} plus={0.9 + i * 1.1} dur={0.7} color={TEAL} w={2} dash="1 8" />
        </g>
      ))}
      <A k={3} plus={0.3} dur={1.4}>
        <circle cx={800} cy={600} r={150} fill="url(#m-warm)" />
        <Person x={800} y={706} s={0.95} glow />
        <circle cx={800} cy={640} r={13} fill={GOLD} filter="url(#m-glow)" className="sc-breathe" />
        <Tx x={800} y={754} size={26} color={GOLD} face="caps" spacing={8}>ELARA</Tx>
      </A>
      <Draw d="M800 330 L800 530" k={3} plus={2.4} dur={2.2} color={TEAL} w={3} dash="2 12" />
    </>
  );
}

/* 4 -------------------------------------------------- hidden beneath the earth */
function Scene4() {
  const { at, len } = useCue();
  return (
    <>
      <Wash id="s4" top="#0a1230" bottom="#251c1a" />
      <rect x="0" y="430" width="1600" height="470" fill="url(#m-earth)" />
      <path d="M0 430 L1600 430" stroke="#8a7a46" strokeWidth={4} />
      {[520, 610, 700].map((y, i) => <path key={y} d={`M0 ${y} Q400 ${y - 18} 800 ${y + 4} T1600 ${y - 6}`} stroke="#9c7a52" strokeWidth={2} fill="none" opacity={0.22 - i * 0.04} />)}
      {[[260, 560], [420, 690], [1160, 580], [1340, 720], [1000, 770], [560, 770]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={7 + ((x + y) % 4) * 2} fill="#2a1d14" opacity=".7" />)}

      {/* "Not in a tower, and not on a distant island." */}
      <A k={1} plus={0.2} dur={0.9}>
        <g className="sc-out" style={{ animationDelay: at(1, len(1) - 0.5), animationDuration: "0.7s" }}>
          <path d="M330 430 L330 270 L316 270 L316 226 L338 226 L338 246 L356 246 L356 226 L378 226 L378 246 L396 246 L396 226 L418 226 L418 270 L404 270 L404 430" fill="none" stroke={GOLD} strokeWidth={2.5} strokeDasharray="8 8" opacity=".75" />
          <Tx x={367} y={180} size={46} color={RED} weight={600}>✕</Tx>
          <path d="M1060 430 Q 1160 330 1260 430" fill="none" stroke={GOLD} strokeWidth={2.5} strokeDasharray="8 8" opacity=".75" />
          <path d="M980 442 q 20 -10 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0" fill="none" stroke={SKY} strokeWidth={2} opacity=".5" />
          <Tx x={1160} y={282} size={46} color={RED} weight={600}>✕</Tx>
        </g>
      </A>

      {/* The shaft, the cave, and the figure going down. */}
      <A k={2} plus={0.3} dur={1.6} cls="myth-shaft">
        <g className="sc-out" style={{ animationDelay: at(2, 4.4), animationDuration: "1.4s" }}>
          <rect x={766} y={430} width={68} height={140} fill="#0a0605" />
        </g>
      </A>
      <A k={2} plus={1} dur={1.6} cls="myth-grow">
        <ellipse cx={800} cy={650} rx={215} ry={135} fill="#0b0706" stroke={GOLD_D} strokeWidth={2} />
        <ellipse cx={800} cy={650} rx={280} ry={178} fill="url(#m-warm)" opacity=".5" />
      </A>
      <A k={0} plus={0.1} dur={1}>
        <g className="myth-sink" style={{ animationDelay: at(2, 0.8), animationDuration: "2.8s" }}>
          <Person x={800} y={430} s={1} glow />
        </g>
      </A>
      <A k={2} plus={4} dur={1.4}>
        <circle cx={800} cy={634} r={14} fill={GOLD} filter="url(#m-glow)" className="sc-breathe" />
      </A>

      {/* Hera's gaze sweeps the surface and never reaches her. */}
      <A k={3} plus={0.2} dur={1}>
        <g>
          <clipPath id="m4-sky"><rect x="0" y="0" width="1600" height="430" /></clipPath>
          <g clipPath="url(#m4-sky)">
            <g transform="translate(1230 150)">
              <g className="myth-sweep"><path d="M0 0 L-150 330 L150 330 Z" fill="url(#m-teal)" opacity=".8" /></g>
            </g>
          </g>
          <Eye x={1230} y={150} w={96} />
        </g>
      </A>
    </>
  );
}

/* 5 ------------------------------------------------------- the giant */
function Giant() {
  return (
    <g>
      <path d="M640 280 Q800 236 960 280 L934 540 L666 540 Z" fill="rgba(242,200,121,.07)" stroke={GOLD} strokeWidth={3} strokeLinejoin="round" />
      <rect x={766} y={226} width={68} height={48} rx={14} fill="rgba(242,200,121,.07)" stroke={GOLD} strokeWidth={3} />
      <circle cx={800} cy={172} r={62} fill="rgba(242,200,121,.07)" stroke={GOLD} strokeWidth={3} />
      <path d="M648 300 Q 560 400 548 540" fill="none" stroke={GOLD} strokeWidth={34} strokeLinecap="round" opacity=".22" />
      <path d="M648 300 Q 560 400 548 540" fill="none" stroke={GOLD} strokeWidth={3} strokeLinecap="round" transform="translate(-17 0)" />
      <path d="M952 300 Q 1040 400 1052 540" fill="none" stroke={GOLD} strokeWidth={34} strokeLinecap="round" opacity=".22" />
      <path d="M952 300 Q 1040 400 1052 540" fill="none" stroke={GOLD} strokeWidth={3} strokeLinecap="round" transform="translate(17 0)" />
      <path d="M668 500 L932 500" stroke={GOLD} strokeWidth={2.5} opacity=".6" />
      <path d="M800 290 L800 500" stroke={GOLD} strokeWidth={1.6} opacity=".3" />
      <circle cx={548} cy={560} r={26} fill="rgba(242,200,121,.07)" stroke={GOLD} strokeWidth={3} />
      <circle cx={1052} cy={560} r={26} fill="rgba(242,200,121,.07)" stroke={GOLD} strokeWidth={3} />
      <rect x={690} y={540} width={100} height={300} rx={30} fill="rgba(242,200,121,.07)" stroke={GOLD} strokeWidth={3} />
      <rect x={810} y={540} width={100} height={300} rx={30} fill="rgba(242,200,121,.07)" stroke={GOLD} strokeWidth={3} />
    </g>
  );
}

function Scene5() {
  const { at, len } = useCue();
  const tr = useTr();
  return (
    <>
      <Wash id="s5" top="#0b0d26" bottom="#1d1410" glowAt={[800, 640]} glow="#c9893a" />
      <clipPath id="m5-above"><rect x="0" y="0" width="1600" height="650" /></clipPath>
      <rect x="0" y="650" width="1600" height="250" fill="url(#m-earth)" />
      <path d="M0 650 L1600 650" stroke="#8a7a46" strokeWidth={4} />
      <Draw d="M800 650 L772 700 L816 740 L780 800" k={0} plus={0.3} dur={1.4} color={GOLD} w={3} glow />
      <Draw d="M800 650 L836 690 L810 730" k={0} plus={0.8} dur={1.2} color={GOLD} w={2} />
      <A k={1} plus={0.2} dur={1}>
        <g className="sc-out" style={{ animationDelay: at(2, 0.5), animationDuration: "0.8s" }}>
          <Tx x={800} y={300} size={38} color={DIM} face="italic">no ordinary child</Tx>
        </g>
      </A>
      <g clipPath="url(#m5-above)">
        <A k={2} plus={0.5} dur={0.6}>
          <g className="myth-rise" style={{ ["--from" as string]: "520px", animationDelay: at(2, 0.5), animationDuration: `${len(2) - 0.6}s` }}>
            <Giant />
          </g>
        </A>
      </g>
      <A k={3} plus={0.4} dur={1}>
        <Draw d="M650 560 L420 560 L300 640" k={3} plus={0.4} dur={1.2} color={DIM} w={2} />
        <Tx x={420} y={540} size={34} color={INK} face="caps" spacing={10}>GAIA</Tx>
        <Tx x={420} y={600} size={22} color={DIM} spacing={4}>THE EARTH</Tx>
      </A>
      <A k={3} plus={2.8} dur={1}>
        <Bolt x={1250} y={380} s={0.75} />
        <Tx x={1250} y={340} size={34} color={GOLD} face="caps" spacing={10}>ZEUS</Tx>
      </A>
      <Draw d="M1190 430 L1010 280 L880 190" k={3} plus={3} dur={1.2} color={GOLD_D} w={2} />
      <A k={4} plus={0.3} dur={0.8} cls="myth-flash"><circle cx={800} cy={300} r={420} fill="url(#m-warm)" /></A>
      <A k={5} plus={0.2} dur={1.6}>
        <text x="800" y="78" textAnchor="middle" fill={GOLD} fontSize="70" style={{ fontFamily: CAPS }} letterSpacing="14" filter="url(#m-glow)">{tr("TITYOS")}</text>
      </A>
      <A k={5} plus={1.3} dur={1}>
        <Person x={1350} y={650} s={0.7} color={INK} fill="rgba(255,255,255,.08)" />
        <path d="M1425 650 L1425 170" stroke={DIM} strokeWidth={1.5} strokeDasharray="3 8" />
        <Tx x={1350} y={700} size={20} color={DIM} spacing={3}>A PERSON</Tx>
      </A>
    </>
  );
}

/* 6 ----------------------------------------------------- the Odyssey */
function Vulture({ x, y, delay = 0, s = 1 }: { x: number; y: number; delay?: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="myth-flap" style={{ animationDelay: `${delay}s` }}>
        <path d="M-64 0 Q-32 -36 0 -6 Q32 -36 64 0 Q32 -16 0 16 Q-32 -16 -64 0 Z" fill="#0a0507" stroke={RED} strokeWidth={2.5} />
      </g>
    </g>
  );
}

function Scene6() {
  const { at } = useCue();
  return (
    <>
      <Wash id="s6" top="#1a0508" bottom="#050204" glowAt={[800, 500]} glow={RED} />
      {Array.from({ length: 22 }, (_, i) => (
        <circle key={i} cx={(i * 197) % 1600} cy={480 + ((i * 131) % 380)} r={2 + (i % 3)} fill="#ff8c6a" opacity=".5" className="myth-ember" style={{ animationDelay: `${(i % 7) * 0.9}s`, animationDuration: `${6 + (i % 5)}s` }} />
      ))}
      <A k={0} plus={0.1} dur={1.2}>
        <g className="sc-out" style={{ animationDelay: at(1, 0.3), animationDuration: "0.8s" }}>
          <Tx x={800} y={380} size={78} color={GOLD} face="caps" spacing={8}>THE ODYSSEY</Tx>
          <Tx x={800} y={440} size={26} color={DIM} spacing={8}>BOOK XI · THE UNDERWORLD</Tx>
        </g>
      </A>
      <A k={1} plus={0.4} dur={1.4}>
        <g transform="translate(0 0)">
          <path d="M120 600 L1480 600" stroke={RED} strokeWidth={2} opacity=".5" />
          {/* the reclining giant */}
          <circle cx={200} cy={500} r={56} fill="rgba(224,112,95,.08)" stroke={GOLD} strokeWidth={3} />
          <rect x={256} y={456} width={900} height={118} rx={59} fill="rgba(224,112,95,.08)" stroke={GOLD} strokeWidth={3} />
          <path d="M1120 470 L1480 520 L1480 560 L1120 566" fill="rgba(224,112,95,.08)" stroke={GOLD} strokeWidth={3} strokeLinejoin="round" />
          <path d="M330 560 L470 598" stroke={GOLD} strokeWidth={26} strokeLinecap="round" opacity=".2" />
          <circle cx={640} cy={510} r={22} fill={RED} filter="url(#m-glow)" className="sc-breathe" />
          <Tx x={200} y={660} size={32} color={GOLD} face="caps" spacing={8}>TITYOS</Tx>
        </g>
      </A>
      <A k={1} plus={2.4} dur={1.2}>
        <Vulture x={600} y={350} s={1} />
        <Vulture x={760} y={300} delay={0.35} s={0.85} />
      </A>
      <A k={1} plus={5.4} dur={1.2}>
        <path d="M256 680 L1480 680" stroke={GOLD} strokeWidth={2.4} />
        {[256, 484, 712, 940, 1168, 1396].map((x) => <path key={x} d={`M${x} 668 L${x} 692`} stroke={GOLD} strokeWidth={2.4} />)}
        <path d="M1480 668 L1480 692" stroke={GOLD} strokeWidth={2.4} />
        <Tx x={868} y={742} size={34} color={GOLD} face="italic">nine acres</Tx>
      </A>
      <A k={2} plus={0.2} dur={0.8}>
        <g>
          <circle cx={1230} cy={376} r={110} fill="url(#m-warm)" opacity=".5" />
          <path d="M1230 308 a46 46 0 1 0 28 84 a38 38 0 1 1 -28 -84 z" fill="#d8dcf0" opacity=".9" />
          <Tx x={1230} y={440} size={26} color={INK} face="caps" spacing={8}>LETO</Tx>
        </g>
      </A>
      <A k={2} plus={1.4} dur={0.5} cls="myth-flash"><rect x="0" y="0" width="1600" height="900" fill={RED} opacity=".18" /></A>
      <A k={3} plus={0.1} dur={0.9}>
        <circle cx={180} cy={180} r={46} fill={GOLD} filter="url(#m-glow)" />
        <Tx x={180} y={262} size={24} color={GOLD} spacing={6}>APOLLO</Tx>
        <path d="M1420 156 a50 50 0 1 0 0 100 a40 40 0 1 1 0 -100 z" fill="#cfd8ff" filter="url(#m-glow)" transform="translate(40 -10)" />
        <Tx x={1470} y={262} size={24} color="#cfd8ff" spacing={6}>ARTEMIS</Tx>
      </A>
      <Draw d="M236 214 L560 470" k={3} plus={0.8} dur={0.55} color={GOLD} w={5} glow />
      <Draw d="M1420 220 L700 480" k={3} plus={1.5} dur={0.55} color="#cfd8ff" w={5} glow />
      <A k={3} plus={1.35} dur={0.5} cls="myth-flash"><circle cx={600} cy={500} r={150} fill="url(#m-warm)" /></A>
    </>
  );
}

/* 7 ------------------------------------------- the woman behind the name */
function Scene7() {
  const dots = Array.from({ length: 36 }, (_, i) => ({ x: 120 + (i % 12) * 124 + ((i * 53) % 30), y: 640 + Math.floor(i / 12) * 70 + ((i * 29) % 18) }));
  return (
    <>
      <Wash id="s7" top="#0a0f25" bottom="#080a14" glowAt={[800, 400]} glow="#d99a47" />
      <A k={0} plus={0.2} dur={1.2}>
        <Tx x={330} y={250} size={64} color={INK} face="caps" spacing={10}>ZEUS</Tx>
        <Tx x={1270} y={250} size={64} color={INK} face="caps" spacing={10}>HERA</Tx>
        <Tx x={800} y={650} size={64} color={INK} face="caps" spacing={10}>TITYOS</Tx>
      </A>
      <Draw d="M420 280 L720 380" k={0} plus={1.2} dur={1} color={DIM} w={2} />
      <Draw d="M1180 280 L880 380" k={0} plus={1.4} dur={1} color={DIM} w={2} />
      <Draw d="M800 610 L800 480" k={0} plus={1.6} dur={1} color={DIM} w={2} />
      <A k={0} plus={2.2} dur={1.4}>
        <circle cx={800} cy={420} r={90} fill="url(#m-warm)" />
        <Tx x={800} y={432} size={34} color={GOLD} face="caps" spacing={8}>ELARA</Tx>
      </A>
      <A k={1} plus={0.3} dur={1.6}>
        <circle cx={800} cy={420} r={74} fill="none" stroke={GOLD} strokeWidth={2} strokeDasharray="4 8" className="sc-breathe" />
        <circle cx={800} cy={470} r={8} fill={GOLD} filter="url(#m-glow)" className="myth-pulse" />
      </A>
      <A k={2} plus={0.3} dur={2}>
        {dots.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={4 + (i % 3)} fill={INK} opacity=".26" />)}
      </A>
    </>
  );
}

/* 8 --------------------------------------------------- a point of light */
function Scene8() {
  return (
    <>
      <Wash id="s8" top="#050a1e" bottom="#02030a" />
      <A k={0} plus={0.3} dur={1.6}>
        <path d="M150 640 L150 560 A150 150 0 0 1 450 560 L450 640 Z" fill="rgba(157,184,255,.06)" stroke={SKY} strokeWidth={3} />
        <path d="M284 412 L316 412 L316 640 L284 640 Z" fill="#02030a" stroke={SKY} strokeWidth={2.5} />
        <path d="M300 600 L560 150" stroke={SKY} strokeWidth={16} strokeLinecap="round" opacity=".55" />
        <path d="M560 150 L640 20" stroke={SKY} strokeWidth={2} strokeDasharray="4 10" opacity=".5" />
        <path d="M120 640 L480 640" stroke={SKY} strokeWidth={3} />
      </A>
      <A k={0} plus={0.8} dur={1}>
        <Tx x={300} y={712} size={24} color={DIM} spacing={6}>LICK OBSERVATORY</Tx>
        <Tx x={300} y={746} size={22} color={DIM} spacing={6}>CALIFORNIA</Tx>
      </A>
      <A k={1} plus={0.2} dur={1.2}>
        <Tx x={1000} y={180} size={100} color={GOLD} face="caps">1905</Tx>
      </A>
      <A k={1} plus={1.2} dur={1.2}>
        <rect x={760} y={240} width={480} height={400} rx={14} fill="#040712" stroke={SKY} strokeWidth={2.5} />
        {Array.from({ length: 34 }, (_, i) => <circle key={i} cx={780 + ((i * 97) % 440)} cy={262 + ((i * 61) % 360)} r={1 + (i % 3) * 0.7} fill="#fff" opacity={0.25 + (i % 4) * 0.12} />)}
        <circle cx={940} cy={470} r={34} fill="#f1cf9d" filter="url(#m-glow)" />
        <path d="M900 462 L980 462 M902 478 L978 478" stroke="#a8693f" strokeWidth={4} opacity=".8" />
      </A>
      <A k={1} plus={4.6} dur={1}>
        <g>
          <circle cx={1085} cy={420} r={4} fill="#fff" className="myth-blink" />
          <circle cx={1099} cy={426} r={4} fill="#fff" className="myth-blink myth-blink-b" />
          <circle cx={1092} cy={423} r={22} fill="none" stroke={GOLD} strokeWidth={2.4} className="sc-breathe" />
        </g>
      </A>
      <A k={1} plus={6.2} dur={1}>
        <Draw d="M1130 400 L1300 330" k={1} plus={6.2} dur={0.8} color={GOLD} w={2} />
        <Tx x={1305} y={320} size={24} color={GOLD} anchor="start" spacing={3}>a faint point of light</Tx>
      </A>
      <A k={1} plus={7.4} dur={1}>
        <Tx x={1000} y={700} size={26} color={DIM} face="italic">Charles Perrine</Tx>
      </A>
    </>
  );
}

/* 9 ------------------------------------------------------- from number to name */
const NAMES = ["Io", "Europa", "Callisto", "Ganymede", "Leda", "Himalia"];

function Scene9() {
  const { at, len } = useCue();
  return (
    <>
      <Wash id="s9" top="#070b22" bottom="#03040c" glowAt={[430, 450]} glow="#ff9d55" />
      <Jupiter id="b" cx={430} cy={450} r={190} />
      {[
        { rx: 270, ry: 74, p: 10, ph: 0.1 }, { rx: 330, ry: 90, p: 15, ph: 0.55 }, { rx: 400, ry: 108, p: 21, ph: 0.8 },
        { rx: 470, ry: 126, p: 28, ph: 0.3 }, { rx: 540, ry: 144, p: 36, ph: 0.65 },
      ].map((o, i) => <Orbiter key={i} cx={430} cy={450} rx={o.rx} ry={o.ry} tilt={-10} period={o.p} phase={o.ph} r={6} color={SKY} glow={false} />)}
      <A k={0} plus={0.2} dur={1}>
        <Tx x={1130} y={170} size={30} color={DIM} spacing={8}>JUPITER</Tx>
        <Tx x={1130} y={228} size={42} color={GOLD} face="serif">is the Roman Zeus</Tx>
        <Bolt x={1480} y={110} s={0.45} />
      </A>
      <g className="sc-out" style={{ animationDelay: at(0, len(0) + 0.1), animationDuration: "0.8s" }}>
        {NAMES.map((n, i) => (
          <A key={n} k={0} plus={2.2 + i * 0.55} dur={0.8}>
            <Tx x={1000} y={330 + i * 62} size={38} color={INK} face="serif" anchor="start">{n}</Tx>
          </A>
        ))}
        <A k={0} plus={5.6} dur={1}>
          <path d="M960 316 L960 650" stroke={GOLD} strokeWidth={2} opacity=".6" />
          <Tx x={1000} y={712} size={24} color={DIM} anchor="start" spacing={3}>his loves and his children</Tx>
        </A>
      </g>
      <A k={1} plus={0.4} dur={1}>
        <g className="sc-out" style={{ animationDelay: at(2, 0.1), animationDuration: "0.8s" }}>
          <Tx x={1130} y={450} size={76} color={INK} face="serif">Jupiter VII</Tx>
        </g>
      </A>
      <A k={1} plus={1.4} dur={1.2}>
        <path d="M900 600 L1480 600" stroke={DIM} strokeWidth={2} />
        <path d="M900 586 L900 614 M1480 586 L1480 614" stroke={DIM} strokeWidth={2} />
        <Tx x={900} y={650} size={28} color={GOLD} face="caps">1905</Tx>
        <Tx x={1480} y={650} size={28} color={GOLD} face="caps">1975</Tx>
        <Tx x={1190} y={578} size={24} color={DIM} spacing={6}>SEVENTY YEARS</Tx>
      </A>
      <A k={1} plus={1.4} dur={0.6}>
        <g className="sc-move" style={{ ["--dx" as string]: "580px", animationDelay: at(1, 1.6), animationDuration: `${Math.max(1, len(1) - 1.8)}s` }}>
          <circle cx={900} cy={600} r={9} fill={GOLD} filter="url(#m-glow)" />
        </g>
      </A>
      <A k={2} plus={0.5} dur={1.6}>
        <text x="1130" y="450" textAnchor="middle" fill={GOLD} fontSize="92" style={{ fontFamily: CAPS }} filter="url(#m-glow)">Elara</text>
      </A>
    </>
  );
}

/* 10 ----------------------------------------------------- a moon called Elara */
function Scene10() {
  return (
    <>
      <Wash id="s10" top="#070b22" bottom="#02030a" glowAt={[330, 450]} glow="#ff9d55" />
      <Jupiter id="c" cx={330} cy={450} r={215} />
      <Orbiter cx={600} cy={450} rx={570} ry={165} tilt={-8} period={30} phase={0.12} r={11} color={GOLD} ringColor="rgba(242,200,121,.3)" />
      <A k={0} plus={0.05} dur={1.4}>
        <text x="1010" y="300" textAnchor="middle" fill={GOLD} fontSize="130" style={{ fontFamily: CAPS }} className="myth-track" filter="url(#m-glow)">Elara</text>
      </A>
      <A k={1} plus={0.2} dur={1.4}>
        <circle cx={1220} cy={560} r={118} fill="url(#m-rock)" />
        <circle cx={1180} cy={530} r={22} fill="#2b2620" opacity=".7" />
        <circle cx={1262} cy={600} r={16} fill="#2b2620" opacity=".7" />
        <circle cx={1210} cy={612} r={10} fill="#2b2620" opacity=".6" />
        <path d="M1096 704 L1344 704 M1096 692 L1096 716 M1344 692 L1344 716" stroke={DIM} strokeWidth={2} />
        <Tx x={1220} y={750} size={30} color={INK} face="italic">about 80 km across</Tx>
      </A>
      <A k={1} plus={4.6} dur={1.2}>
        <Tx x={1010} y={400} size={26} color={DIM} spacing={6}>ONE ORBIT EVERY EIGHT MONTHS</Tx>
      </A>
      <A k={2} plus={0.1} dur={0.9} cls="myth-flash"><ellipse cx={600} cy={450} rx={578} ry={172} fill="none" stroke={GOLD} strokeWidth={5} transform="rotate(-8 600 450)" opacity=".8" /></A>
      <A k={3} plus={0.4} dur={1.4}>
        <Eye x={1500} y={160} w={70} />
        <Tx x={1500} y={238} size={20} color={DIM} spacing={4}>HERA</Tx>
      </A>
    </>
  );
}

/* ------------------------------------------------------------------ chooser */

const SCENES: Record<number, () => ReactNode> = {
  1: () => <Sky withText />, 2: Scene2, 3: Scene3, 4: Scene4, 5: Scene5, 6: Scene6, 7: Scene7, 8: Scene8, 9: Scene9, 10: Scene10,
};

/** One chapter's picture. i = -1 is the start screen backdrop (the sky, without its title). */
export function MythScene({ i, offset, lang = "en" }: { i: number; offset: number; lang?: Lang }) {
  const ch = mythFor(lang).chapters[Math.max(0, i)];
  const S = i >= 0 ? SCENES[ch.n] : null;
  return (
    <Ctx.Provider value={{ offset, ch, lang }}>
      <svg viewBox="0 0 1600 900" className="show-svg" role="img" aria-hidden="true" fontFamily="Inter, ui-sans-serif, system-ui, sans-serif">
        <Defs />
        <rect width="1600" height="900" fill="#02030a" />
        <Stars />
        {i < 0 ? <Sky withText={false} /> : S ? <S /> : null}
      </svg>
    </Ctx.Provider>
  );
}

import { useContext, type CSSProperties, type ReactNode } from "react";
import type { Lang } from "@/i18n/config";
import { hwSlides, hwSlidesDe, hwSlidesEs } from "@/content/slideshow/hardware-1";
import { HW_DE } from "./hardware-de";
import { HW_ES } from "./hardware-es";
import { ACCENT, DIM, FAINT, FILL, INK, LINE, In, Line, Rect, SceneCtx, T, useCue, type Warp } from "./Scenes";

/*
 * Scenes for "Beyond Hardware Trust", the hardware-security show. Same stage and palette as the
 * first show (1600 x 900, black, silver-white, one blue accent). Cues are given by sentence: s(i)
 * is the scripted start of sentence i of the slide, so a new recording only needs new timings.
 * Looping motion (hw-* classes in globals.css) stops under reduced motion like everything else.
 */

const HOT = "#ffffff";
const GLOW = "rgba(157,184,255,.10)";

const sentenceStarts = (n: number) => hwSlides[n - 1]?.at ?? [];

/* -------------------------------------------------------------- vocabulary */

/* The slide's on-screen line from the script, in the page language (already translated: drawn as is). */
function Headline({ n }: { n: number }) {
  const { lang } = useContext(SceneCtx);
  const line = { en: hwSlides, es: hwSlidesEs, de: hwSlidesDe }[lang][n - 1]?.headline ?? "";
  return (
    <In d={0.1} dur={1.2}>
      <text x={800} y={118} textAnchor="middle" fill={INK} fontSize={line.length > 70 ? 30 : 36} fontWeight={500}>{line}</text>
    </In>
  );
}

/** A looping travelling dash on a path: packets (`kind="packets"`) or a single pulse. */
export function Flow({ d, kind = "dot", dur = 2.6, delay = 0, color = ACCENT, w = 3 }: { d: string; kind?: "dot" | "packets" | "blocks"; dur?: number; delay?: number; color?: string; w?: number }) {
  return (
    <path
      d={d}
      pathLength={100}
      className={`hw-${kind}`}
      style={{ animationDuration: `${dur}s`, animationDelay: `${-delay}s` }}
      stroke={color}
      strokeWidth={w}
      fill="none"
      strokeLinecap={kind === "dot" ? "round" : "butt"}
    />
  );
}

/** Fades a group to a dim trace at a cue. */
function Off({ d, children, to = "hw-off" }: { d: number; children: ReactNode; to?: string }) {
  const at = useCue();
  return <g className={to} style={{ animationDelay: at(d) }}>{children}</g>;
}

function Move({ d, dx, dy = 0, dur = 1.8, children }: { d: number; dx: number; dy?: number; dur?: number; children: ReactNode }) {
  const at = useCue();
  return <g className="hw-move" style={{ animationDelay: at(d), animationDuration: `${dur}s`, ["--dx" as string]: `${dx}px`, ["--dy" as string]: `${dy}px` } as CSSProperties}>{children}</g>;
}

export function Chip({ x, y, s = 200, stroke = LINE, pins = 7, fill = FILL }: { x: number; y: number; s?: number; stroke?: string; pins?: number; fill?: string }) {
  const h = s / 2;
  const p = [];
  for (let i = 0; i < pins; i++) {
    const o = -h + (s / (pins + 1)) * (i + 1);
    p.push(`M${x + o} ${y - h} v-16`, `M${x + o} ${y + h} v16`, `M${x - h} ${y + o} h-16`, `M${x + h} ${y + o} h16`);
  }
  return (
    <g>
      <path d={p.join(" ")} stroke={stroke} strokeWidth={2} fill="none" strokeLinecap="round" />
      <rect x={x - h} y={y - h} width={s} height={s} rx={s * 0.07} fill={fill} stroke={stroke} strokeWidth={2.5} />
      <rect x={x - h * 0.55} y={y - h * 0.55} width={s * 0.55} height={s * 0.55} rx={s * 0.04} fill="none" stroke={FAINT} strokeWidth={2} />
    </g>
  );
}

/** The Elara core: an event-horizon ring that keeps glowing. */
export function Core({ x, y, r = 44, label = "ELARA CORE" }: { x: number; y: number; r?: number; label?: string | null }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r * 1.7} fill={GLOW} className="sc-breathe" />
      <circle cx={x} cy={y} r={r} fill="#05070d" stroke={ACCENT} strokeWidth={3} />
      <circle cx={x} cy={y} r={r * 0.62} fill="none" stroke={INK} strokeWidth={1.5} opacity={0.7} />
      <circle cx={x} cy={y} r={r * 0.2} fill={ACCENT} />
      {label ? <T x={x} y={y + r + 40} size={18} color={ACCENT} spacing={3}>{label}</T> : null}
    </g>
  );
}

/** The trusted hardware adapter: a small, plain device with one port and a lock. */
export function Adapter({ x, y, w = 150, h = 86, label = "TRUSTED ADAPTER" }: { x: number; y: number; w?: number; h?: number; label?: string | null }) {
  const { lang, dict } = useContext(SceneCtx);
  const shown = label && lang !== "en" ? (dict?.[label] ?? label) : label;
  const bw = Math.min(400, (shown?.length ?? 0) * 14 + 24); // backing sized to the label as drawn, in any language
  return (
    <g>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={16} fill="rgba(157,184,255,.08)" stroke={ACCENT} strokeWidth={3} />
      <rect x={x + w / 2} y={y - 12} width={22} height={24} rx={4} fill="none" stroke={ACCENT} strokeWidth={2} />
      <Lock x={x} y={y + 4} s={0.9} color={INK} />
      {label ? (
        <>
          {/* Black backing so lines running into the adapter never cut through a long (translated) label. */}
          <rect x={x - bw / 2} y={y + h / 2 + 18} width={bw} height={22} fill="#000" />
          <T x={x} y={y + h / 2 + 34} size={17} color={ACCENT} spacing={3}>{label}</T>
        </>
      ) : null}
    </g>
  );
}

export function Lock({ x, y, s = 1, color = INK }: { x: number; y: number; s?: number; color?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-11 -6 V-14 a11 11 0 0 1 22 0 V-6" fill="none" stroke={color} strokeWidth={3} />
      <rect x={-17} y={-6} width={34} height={26} rx={5} fill="none" stroke={color} strokeWidth={3} />
      <circle cx={0} cy={6} r={3} fill={color} />
    </g>
  );
}

export function Cross({ x, y, r = 16, color = HOT }: { x: number; y: number; r?: number; color?: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r + 6} fill="#000" stroke={color} strokeWidth={2} />
      <path d={`M${x - r / 2} ${y - r / 2} L${x + r / 2} ${y + r / 2} M${x + r / 2} ${y - r / 2} L${x - r / 2} ${y + r / 2}`} stroke={color} strokeWidth={3} strokeLinecap="round" />
    </g>
  );
}

export function Tick({ x, y, r = 16 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r + 6} fill="#000" stroke={ACCENT} strokeWidth={2} />
      <path d={`M${x - r / 2} ${y} l${r / 3} ${r / 3} l${r * 0.66} ${-r * 0.7}`} stroke={ACCENT} strokeWidth={3} fill="none" strokeLinecap="round" />
    </g>
  );
}

export function Globe({ x, y, r = 60, color = LINE }: { x: number; y: number; r?: number; color?: string }) {
  return (
    <g fill="none" stroke={color} strokeWidth={2}>
      <circle cx={x} cy={y} r={r} />
      <ellipse cx={x} cy={y} rx={r * 0.45} ry={r} />
      <path d={`M${x - r} ${y} H${x + r} M${x - r * 0.86} ${y - r / 2} H${x + r * 0.86} M${x - r * 0.86} ${y + r / 2} H${x + r * 0.86}`} />
    </g>
  );
}

function Keyboard({ x, y }: { x: number; y: number }) {
  const k = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 8; c++) k.push(<rect key={`${r}${c}`} x={x - 66 + c * 16.5} y={y - 20 + r * 14} width={12} height={10} rx={2} fill={FAINT} />);
  return <g><rect x={x - 74} y={y - 28} width={148} height={56} rx={8} fill={FILL} stroke={LINE} strokeWidth={2} />{k}</g>;
}
function Mouse({ x, y }: { x: number; y: number }) {
  return <g fill="none" stroke={LINE} strokeWidth={2}><rect x={x - 22} y={y - 34} width={44} height={68} rx={22} fill={FILL} /><path d={`M${x} ${y - 34} V${y - 10}`} /></g>;
}
function Mic({ x, y, color = LINE }: { x: number; y: number; color?: string }) {
  return <g fill="none" stroke={color} strokeWidth={2.5}><rect x={x - 13} y={y - 38} width={26} height={46} rx={13} fill={FILL} /><path d={`M${x - 24} ${y - 6} a24 24 0 0 0 48 0 M${x} ${y + 18} V${y + 34} M${x - 14} ${y + 34} H${x + 14}`} /></g>;
}
function Cam({ x, y, color = LINE }: { x: number; y: number; color?: string }) {
  return <g fill="none" stroke={color} strokeWidth={2.5}><rect x={x - 38} y={y - 26} width={76} height={52} rx={10} fill={FILL} /><circle cx={x} cy={y} r={15} /><circle cx={x} cy={y} r={5} fill={color} /></g>;
}

/** A box for a computer / host substrate. */
function Host({ x, y, w, h, label = "HOST SUBSTRATE", dash }: { x: number; y: number; w: number; h: number; label?: string; dash?: string }) {
  return (
    <g>
      <Rect x={x} y={y} w={w} h={h} r={26} stroke={LINE} fill="rgba(255,255,255,.025)" dash={dash} />
      <T x={x + 28} y={y + 40} anchor="start" size={17} color={DIM} spacing={4}>{label}</T>
    </g>
  );
}

/** Deterministic pseudo-random numbers, so every render draws the same scene. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const HEX = "0123456789abcdef";
function hexLine(seed: number, n = 22) {
  const r = rng(seed);
  let out = "";
  for (let i = 0; i < n; i++) out += HEX[Math.floor(r() * 16)] + (i % 2 ? " " : "");
  return out.trim();
}

/* ---------------------------------------------------------------- scenes */

/* 1 ------------------------------------------- the uncomfortable question */
function Scene1() {
  const s = sentenceStarts(1);
  const layers = [
    { r: 290, label: "billions of transistors", d: s[2] },
    { r: 235, label: "billions of connections", d: s[3] },
    { r: 180, label: "proprietary firmware", d: s[4] },
    { r: 125, label: "undocumented mechanisms", d: s[5] },
  ];
  return (
    <>
      <Headline n={1} />
      <In d={s[1] - 0.5} dur={2}><Chip x={800} y={470} s={170} /></In>
      {layers.map((l, i) => (
        <In key={l.r} d={l.d} dur={1.4}>
          <rect x={800 - l.r} y={470 - l.r * 0.95} width={l.r * 2} height={l.r * 1.9} rx={22} fill="none" stroke={i % 2 ? FAINT : "rgba(238,242,251,.3)"} strokeWidth={1.5} strokeDasharray={i === 3 ? "4 6" : undefined} className="hw-in-scale" />
          <T x={i % 2 ? 800 - l.r - 18 : 800 + l.r + 18} y={470 - l.r * 0.6} anchor={i % 2 ? "end" : "start"} size={20} color={DIM}>{l.label}</T>
        </In>
      ))}
      <In d={s[6]} dur={1.6}>
        <rect x={420} y={760} width={760} height={6} rx={3} fill={ACCENT} opacity={0.75} />
        <T x={800} y={800} size={22} color={ACCENT} spacing={5}>IMPLICIT TRUST</T>
      </In>
      <In d={s[8]}>
        <Rect x={560} y={178} w={480} h={52} r={12} stroke={FAINT} />
        <T x={800} y={213} size={20} color={DIM} spacing={4}>YOUR SOFTWARE</T>
      </In>
      <In d={s[8] + 2.4} cls="sc-in hw-blink-slow"><Chip x={800} y={470} s={170} stroke={HOT} fill="rgba(255,255,255,.06)" /></In>
    </>
  );
}

/* 2 -------------------------------------------- the invisible foundation */
function Scene2() {
  const s = sentenceStarts(2);
  const layers = ["management processor", "embedded controllers", "firmware", "peripheral interfaces"];
  return (
    <>
      <Headline n={2} />
      <In d={0.6}>
        <Rect x={340} y={190} w={920} h={100} r={18} stroke={INK} />
        <T x={800} y={250} size={30} weight={600}>Operating system</T>
        <path d="M340 300 L1260 300" stroke={DIM} strokeWidth={1.5} strokeDasharray="3 7" />
        <T x={1270} y={318} anchor="start" size={16} color={DIM}>what it can see</T>
      </In>
      {layers.map((l, i) => (
        <In key={l} d={s[1] + i * 1.0} dur={1.3}>
          <Rect x={300 - i * 20} y={360 + i * 92} w={1000 + i * 40} h={70} r={14} stroke={FAINT} fill="rgba(255,255,255,.02)" />
          <T x={330 - i * 20} y={403 + i * 92} anchor="start" size={20} color={DIM}>{l}</T>
        </In>
      ))}
      <In d={s[2]} dur={1.4}>
        <Flow d="M760 395 C900 395 900 487 1040 487 S1180 579 1350 579 L1480 579" dur={3.2} />
        <Flow d="M600 487 C700 487 760 579 900 579 S1060 671 1200 671 L1480 671" dur={3.8} delay={1} />
        <circle cx={760} cy={395} r={8} fill={ACCENT} />
        <circle cx={600} cy={487} r={8} fill={ACCENT} />
      </In>
      <In d={s[3]}><T x={1480} y={545} anchor="end" size={18} color={ACCENT}>beyond the OS&apos;s view</T></In>
      <In d={s[5]}>
        <Rect x={360} y={206} w={230} h={68} r={12} stroke={ACCENT} fill="rgba(157,184,255,.08)" />
        <T x={475} y={248} size={18} color={ACCENT}>security software</T>
        <Line x1={475} y1={276} x2={475} y2={360} d={s[5] + 0.5} color={ACCENT} dash="4 6" />
        <T x={490} y={340} anchor="start" size={16} color={DIM}>depends on what it cannot police</T>
      </In>
    </>
  );
}

/* 3 ------------------------------------- the limits of conventional security */
function Scene3() {
  const s = sentenceStarts(3);
  const walls = ["firewall", "antivirus", "sandbox", "permissions"];
  return (
    <>
      <Headline n={3} />
      <Off d={s[4]} to="sc-out">
        {walls.map((w, i) => (
          <In key={w} d={s[0] + i * 0.9}>
            <rect x={620 - (3 - i) * 50} y={240 + (3 - i) * 26} width={360 + (3 - i) * 100} height={330 - (3 - i) * 26} rx={20} fill="none" stroke={i === 3 ? INK : LINE} strokeWidth={2} opacity={0.4 + i * 0.18} />
            <T x={800} y={262 + (3 - i) * 26 + 6} size={16} color={DIM} spacing={3}>{w.toUpperCase()}</T>
          </In>
        ))}
        <In d={s[0] + 4}><Rect x={740} y={440} w={120} h={90} r={12} stroke={INK} /><T x={800} y={492} size={18}>apps</T></In>
      </Off>
      <In d={s[2]}>
        <Rect x={300} y={630} w={1000} h={84} r={16} stroke={FAINT} />
        <T x={330} y={680} anchor="start" size={20} color={DIM}>hardware beneath the walls</T>
        <Flow d="M1290 672 C1100 672 1000 600 800 545" dur={2.4} color={HOT} />
      </In>
      {[0, 1, 2].map((i) => (
        <In key={i} d={s[5] + i * 0.6} dur={1.2}>
          <Rect x={360 + i * 320} y={300} w={240} h={260} r={20} stroke={ACCENT} fill="rgba(157,184,255,.05)" />
        </In>
      ))}
      <In d={s[5] + 2.2}><T x={800} y={600} size={24} color={ACCENT}>change the building, not the height of the walls</T></In>
    </>
  );
}

/* 4 --------------------------------------------- a different philosophy */
function Scene4() {
  const s = sentenceStarts(4);
  const arms = [
    { a: -150, label: "OBSERVE" },
    { a: -30, label: "INFLUENCE" },
    { a: 90, label: "COMMUNICATE" },
  ];
  return (
    <>
      <Headline n={4} />
      <In d={s[2]}>
        <circle cx={800} cy={470} r={44} fill="none" stroke={HOT} strokeWidth={2.5} strokeDasharray="6 5" />
        <circle cx={800} cy={470} r={10} fill={HOT} className="hw-blink-slow" />
        <T x={800} y={410} size={18} color={DIM} spacing={4}>BACKDOOR</T>
      </In>
      {arms.map((m, i) => {
        const rad = (m.a * Math.PI) / 180;
        const x2 = 800 + Math.cos(rad) * 300;
        const y2 = 470 + Math.sin(rad) * 240;
        return (
          <g key={m.label}>
            <In d={s[3] + i * 1.1}>
              <Off d={s[4] + i * 1.2}>
                <Line x1={800 + Math.cos(rad) * 52} y1={470 + Math.sin(rad) * 52} x2={x2} y2={y2} d={s[3] + i * 1.1} color={INK} w={3} />
                <circle cx={x2} cy={y2} r={8} fill={INK} />
              </Off>
              <T x={x2} y={y2 + (Math.sin(rad) > 0 ? 50 : -24)} size={22} color={INK} spacing={4}>{m.label}</T>
            </In>
            <In d={s[4] + i * 1.2 + 0.4}><Cross x={800 + Math.cos(rad) * 170} y={470 + Math.sin(rad) * 136} r={14} /></In>
          </g>
        );
      })}
      <In d={s[6]}><T x={800} y={790} size={24} color={ACCENT}>fewer opportunities to function</T></In>
    </>
  );
}

/* 5 -------------------------------------------- computational sovereignty */
function Scene5() {
  const s = sentenceStarts(5);
  return (
    <>
      <Headline n={5} />
      <Off d={s[2]} to="sc-out">
        <In d={0.5}>
          <Rect x={360} y={230} w={880} h={460} r={30} />
          <T x={800} y={430} size={34} weight={600}>compute + communicate</T>
          <T x={800} y={480} size={22} color={DIM}>one environment, one authority</T>
        </In>
      </Off>
      <Move d={s[2] + 0.4} dx={-60} dur={1.4}>
        <In d={s[2] + 0.4} dur={1.2}>
          <Rect x={360} y={230} w={400} h={460} r={30} stroke={INK} fill="rgba(255,255,255,.04)" />
          <T x={560} y={450} size={30} weight={600} spacing={4}>COMPUTATION</T>
        </In>
      </Move>
      <Move d={s[2] + 0.4} dx={60} dur={1.4}>
        <In d={s[4]} dur={1.2}>
          <Rect x={840} y={230} w={400} h={460} r={30} stroke={ACCENT} fill="rgba(157,184,255,.05)" />
          <T x={1040} y={450} size={30} weight={600} spacing={4} color={ACCENT}>COMMUNICATION</T>
        </In>
      </Move>
      <In d={s[5]}>
        <rect x={770} y={400} width={60} height={120} rx={10} fill="#000" stroke={INK} strokeWidth={2.5} />
        <Lock x={800} y={462} s={0.85} color={ACCENT} />
        <T x={800} y={740} size={20} color={DIM}>an explicit, controlled interface</T>
      </In>
    </>
  );
}

/* 6 ----------------------------------------------- the isolated foundation */
function Scene6() {
  const s = sentenceStarts(6);
  return (
    <>
      <Headline n={6} />
      <In d={0.4}><Host x={420} y={210} w={760} h={520} /></In>
      <In d={0.4}><Globe x={180} y={300} r={56} /><Globe x={1420} y={300} r={56} /></In>
      <Off d={s[1] + 1}>
        <In d={0.4}>
          <path d="M240 300 L420 300 M1180 300 L1360 300" stroke={LINE} strokeWidth={3} />
          <path d="M240 400 C320 400 340 360 420 360" stroke={LINE} strokeWidth={3} fill="none" />
        </In>
      </Off>
      <In d={s[1] + 1.2}><Cross x={330} y={300} /><Cross x={1270} y={300} /><Cross x={330} y={382} r={12} /></In>
      <In d={s[0]} dur={1.6}><Core x={800} y={460} r={60} /></In>
      <In d={s[3]}>
        <circle cx={800} cy={460} r={150} fill="none" stroke={ACCENT} strokeWidth={1.5} strokeDasharray="5 7" className="hw-spin" />
        <T x={800} y={680} size={18} color={DIM}>its own controlled communication architecture</T>
      </In>
      <In d={s[5]}>
        <rect x={1162} y={430} width={36} height={60} rx={6} fill="#000" stroke={ACCENT} strokeWidth={3} />
        <Flow d="M950 460 L1162 460" kind="packets" dur={2} />
        <path d="M1198 460 L1420 460" stroke={ACCENT} strokeWidth={3} />
        <T x={1300} y={510} size={17} color={ACCENT}>separate boundary</T>
      </In>
    </>
  );
}

/* 7 ------------------------------------------ the trusted hardware adapter */
function Scene7() {
  const s = sentenceStarts(7);
  const parts = [
    { x: 660, label: "pairing keys" },
    { x: 800, label: "cipher" },
    { x: 940, label: "one link" },
  ];
  return (
    <>
      <Headline n={7} />
      <In d={s[0]} dur={1.8}>
        <rect x={560} y={300} width={480} height={250} rx={34} fill="rgba(157,184,255,.06)" stroke={ACCENT} strokeWidth={3.5} />
        <rect x={1040} y={395} width={40} height={60} rx={6} fill="none" stroke={ACCENT} strokeWidth={3} />
        {parts.map((p, i) => (
          <g key={p.label}>
            <rect x={p.x - 50} y={380} width={100} height={90} rx={12} fill="none" stroke={INK} strokeWidth={2} />
            <T x={p.x} y={505} size={16} color={DIM}>{p.label}</T>
            {i < 2 ? <path d={`M${p.x + 50} 425 L${p.x + 90} 425`} stroke={INK} strokeWidth={2} /> : null}
          </g>
        ))}
        <Lock x={800} y={428} s={1} color={ACCENT} />
      </In>
      <In d={s[1]}>
        <Core x={230} y={425} r={42} />
        <Flow d="M280 425 L560 425" kind="packets" dur={2.2} />
        <Flow d="M1080 425 L1340 425" kind="packets" dur={2.2} />
        <Globe x={1400} y={425} r={52} color={DIM} />
        <T x={1400} y={515} size={17} color={DIM} spacing={3}>THE WORLD</T>
      </In>
      {["Less functionality.", "Less complexity.", "Less unnecessary authority."].map((t, i) => (
        <In key={t} d={s[5 + i]}><T x={800} y={640 + i * 46} size={26} color={i === 2 ? ACCENT : INK}>{t}</T></In>
      ))}
    </>
  );
}

/* 8 ------------------------------------------------------ establishing trust */
function Scene8() {
  const s = sentenceStarts(8);
  const r = rng(8);
  const cols = [];
  for (let c = 0; c < 9; c++) {
    const digits = [];
    for (let k = 0; k < 10; k++) digits.push(Math.floor(r() * 10));
    cols.push(digits);
  }
  const chosen = [2, 4, 6];
  return (
    <>
      <Headline n={8} />
      <In d={0.6}><Core x={210} y={460} r={42} /><Adapter x={1390} y={460} /></In>
      <In d={s[2]} dur={1.4}>
        <defs>
          <clipPath id="hw-pad"><rect x={540} y={250} width={520} height={420} rx={22} /></clipPath>
        </defs>
        <rect x={540} y={250} width={520} height={420} rx={22} fill="rgba(255,255,255,.03)" stroke={LINE} strokeWidth={2} />
        <g clipPath="url(#hw-pad)">
          {cols.map((col, c) => (
            <g key={c} className={c % 2 ? "hw-drift" : "hw-drift hw-drift--b"} style={{ animationDuration: `${7 + (c % 4) * 1.6}s` }}>
              {[...col, ...col].map((dgt, k) => (
                <text key={k} x={590 + c * 53} y={240 + k * 52} textAnchor="middle" fontSize={34} fill={chosen.includes(c) ? INK : DIM} fontFamily="ui-monospace, monospace">{dgt}</text>
              ))}
            </g>
          ))}
        </g>
        <rect x={545} y={436} width={510} height={50} rx={8} fill="none" stroke={ACCENT} strokeWidth={2} />
      </In>
      <In d={s[3]}><T x={800} y={710} size={18} color={DIM}>a keypress is not the secret: what it selects keeps moving</T></In>
      <In d={s[4]}>
        <Lock x={300} y={360} s={0.9} color={ACCENT} />
        <Lock x={1300} y={360} s={0.9} color={ACCENT} />
        <T x={300} y={318} size={16} color={ACCENT}>{"7f3a·91c4"}</T>
        <T x={1300} y={318} size={16} color={ACCENT}>{"7f3a·91c4"}</T>
      </In>
      <In d={s[4] + 1.4}>
        <path d="M255 460 L540 460 M1060 460 L1315 460" stroke={ACCENT} strokeWidth={2} strokeDasharray="5 6" />
      </In>
      <In d={s[6]}><T x={800} y={790} size={24} color={ACCENT}>trust as a deliberate act</T></In>
    </>
  );
}

/* 9 ------------------------------------------------ the tunnel within the machine */
function Scene9() {
  const s = sentenceStarts(9);
  const r = rng(9);
  const junk = Array.from({ length: 7 }, (_, i) => ({ x: 470 + i * 110 + r() * 30, y: 380 + r() * 160 }));
  return (
    <>
      <Headline n={9} />
      <In d={s[1]}><Host x={400} y={240} w={800} h={440} /></In>
      <In d={0.6}><Core x={210} y={460} r={42} /><Adapter x={1390} y={460} /></In>
      <In d={s[0] + 2}>
        <path d="M255 460 L1315 460" stroke={ACCENT} strokeWidth={22} strokeOpacity={0.12} strokeLinecap="round" />
        <Flow d="M255 460 L1315 460" kind="blocks" dur={4.4} w={18} />
      </In>
      <In d={s[1] + 1.5}>
        {junk.map((j, i) => (
          <text key={i} x={j.x} y={j.y > 455 && j.y < 470 ? j.y + 50 : j.y} fontSize={22} fill={FAINT} fontFamily="ui-monospace, monospace">{hexLine(90 + i, 3)}</text>
        ))}
      </In>
      <In d={s[2]}>
        <T x={800} y={640} size={20} color={DIM}>carries the packets · cannot read them</T>
      </In>
      <In d={s[3]}>
        <T x={210} y={600} size={22} color={INK}>&ldquo;hello&rdquo;</T>
        <T x={1390} y={600} size={22} color={INK}>&ldquo;hello&rdquo;</T>
      </In>
      <In d={s[5]}><T x={800} y={790} size={24} color={ACCENT}>carrying is not understanding</T></In>
    </>
  );
}

/* 10 ------------------------------------------- making information unpredictable */
function Scene10() {
  const s = sentenceStarts(10);
  const rows = [300, 420, 540];
  return (
    <>
      <Headline n={10} />
      {rows.map((y, i) => (
        <g key={y}>
          <In d={s[1] + i * 0.8}>
            <Rect x={170} y={y - 38} w={260} h={76} r={14} stroke={INK} />
            <T x={300} y={y + 9} size={24} weight={600}>send &ldquo;yes&rdquo;</T>
          </In>
          <In d={s[2] + i * 0.9}>
            <Flow d={`M440 ${y} L620 ${y}`} kind="packets" dur={1.8} delay={i * 0.4} />
            <Rect x={630} y={y - 38} w={620} h={76} r={14} stroke={ACCENT} fill="rgba(157,184,255,.05)" />
            <text x={660} y={y + 10} fontSize={26} fill={INK} fontFamily="ui-monospace, monospace" letterSpacing={1}>{hexLine(1000 + i * 37, 16)}</text>
          </In>
          <In d={s[3] + i * 0.4}><Tick x={1300} y={y} r={14} /></In>
        </g>
      ))}
      <In d={s[2] + 3}><T x={940} y={630} size={20} color={DIM}>same action · different ciphertext each time</T></In>
      <In d={s[3] + 2}>
        <Rect x={630} y={672} w={620} h={70} r={14} stroke={HOT} dash="6 6" />
        <text x={660} y={717} fontSize={26} fill={DIM} fontFamily="ui-monospace, monospace" letterSpacing={1}>{hexLine(7, 16)}</text>
        <Cross x={1300} y={707} r={14} />
        <T x={1340} y={714} anchor="start" size={18} color={DIM}>altered: rejected</T>
      </In>
    </>
  );
}

/* 11 ---------------------------------------------------- beyond encryption */
function Scene11() {
  const s = sentenceStarts(11);
  const r = rng(11);
  const irregular: { x: number; w: number }[] = [];
  for (let x = 0; x < 2400; ) {
    const w = 20 + r() * 120;
    irregular.push({ x, w });
    x += w + 14 + (r() < 0.3 ? 120 * r() : 10);
  }
  const uniform = Array.from({ length: 40 }, (_, i) => i * 60);
  return (
    <>
      <Headline n={11} />
      <In d={s[1]}>
        <T x={200} y={290} anchor="start" size={18} color={DIM} spacing={4}>PATTERNS LEAK</T>
        <g clipPath="url(#hw-lane)">
          <g className="hw-scroll">
            {[...irregular, ...irregular.map((b) => ({ x: b.x + 2400, w: b.w }))].map((b, i) => (
              <rect key={i} x={200 + b.x} y={312} width={b.w} height={56} rx={6} fill="rgba(238,242,251,.55)" />
            ))}
          </g>
        </g>
      </In>
      <defs>
        <clipPath id="hw-lane"><rect x={200} y={300} width={1200} height={300} /></clipPath>
        <clipPath id="hw-lane2"><rect x={200} y={520} width={1200} height={100} /></clipPath>
      </defs>
      {["size", "timing", "frequency"].map((w, i) => (
        <In key={w} d={s[2] + i * 1.1}><T x={520 + i * 280} y={410} size={22} color={INK}>{w}</T></In>
      ))}
      <In d={s[4]} dur={1.6}>
        <T x={200} y={510} anchor="start" size={18} color={ACCENT} spacing={4}>UNIFORM UNITS</T>
        <g clipPath="url(#hw-lane2)">
          <g className="hw-scroll hw-scroll--even">
            {[...uniform, ...uniform.map((x) => x + 2400)].map((x, i) => (
              <rect key={i} x={200 + x} y={532} width={46} height={56} rx={6} fill="rgba(157,184,255,.6)" />
            ))}
          </g>
        </g>
        <T x={800} y={650} size={20} color={DIM}>fixed size · padding · controlled timing · protected sequence</T>
      </In>
      <In d={s[6]}><T x={800} y={760} size={24} color={ACCENT}>protect the conversation, not only the words</T></In>
    </>
  );
}

/* 12 --------------------------------------------- securing the human interface */
function Scene12() {
  const s = sentenceStarts(12);
  const dev = [
    { y: 270, el: <Keyboard x={190} y={270} /> },
    { y: 390, el: <Mouse x={190} y={390} /> },
    { y: 510, el: <Mic x={190} y={515} /> },
    { y: 630, el: <Cam x={190} y={630} /> },
  ];
  return (
    <>
      <Headline n={12} />
      {dev.map((d, i) => <In key={i} d={s[0] + i * 1.0}>{d.el}</In>)}
      <In d={s[3]}>
        {dev.map((d) => <Line key={d.y} x1={275} y1={d.y} x2={455} y2={450} d={s[3]} color={LINE} w={2} />)}
        <Adapter x={530} y={450} label="TRUSTED BRIDGE" />

      </In>
      <In d={s[4]}>
        <Host x={760} y={240} w={720} h={440} label="CONVENTIONAL HOST" />
        <Flow d="M627 450 L1220 450" kind="packets" dur={2.4} />
        <Core x={1300} y={450} r={46} label="ELARA" />
      </In>
      <In d={s[5]}>
        <text x={830} y={400} fontSize={20} fill={FAINT} fontFamily="ui-monospace, monospace">{hexLine(12, 10)}</text>
        <T x={990} y={540} size={18} color={DIM}>never given the keystrokes, only ciphertext</T>
      </In>
      <In d={s[6]}><T x={800} y={760} size={24} color={ACCENT}>encrypted at the source</T></In>
    </>
  );
}

/* 13 --------------------------------------------------------- physical authority */
function Gate({ x, y, d }: { x: number; y: number; d: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={6} fill={INK} />
      <circle cx={x + 80} cy={y} r={6} fill={INK} />
      <Off d={d} to="sc-out"><path d={`M${x} ${y} L${x + 70} ${y - 40}`} stroke={INK} strokeWidth={4} strokeLinecap="round" /></Off>
      <In d={d + 0.4} dur={0.5}><path d={`M${x} ${y} L${x + 80} ${y}`} stroke={ACCENT} strokeWidth={4} strokeLinecap="round" /></In>
    </g>
  );
}

function Scene13() {
  const s = sentenceStarts(13);
  const rows = [{ y: 340, el: <Cam x={1180} y={340} />, lit: <Cam x={1180} y={340} color={ACCENT} />, label: "camera" }, { y: 560, el: <Mic x={1180} y={570} />, lit: <Mic x={1180} y={570} color={ACCENT} />, label: "microphone" }];
  const userAt = s[5];
  return (
    <>
      <Headline n={13} />
      <In d={s[2]}>
        <Rect x={240} y={260} w={220} h={380} r={20} stroke={ACCENT} fill="rgba(157,184,255,.05)" />
        <T x={350} y={300} size={14} color={ACCENT} spacing={2}>HARDWARE GATE</T>
        <T x={350} y={680} size={17} color={DIM}>power and data</T>
      </In>
      {rows.map((r) => (
        <g key={r.label}>
          <In d={s[3]}>
            <path d={`M460 ${r.y} L620 ${r.y} M700 ${r.y} L1130 ${r.y}`} stroke={FAINT} strokeWidth={3} />
            {r.el}
            <T x={1180} y={r.y + 80} size={18} color={DIM}>{r.label}</T>
          </In>
          <In d={s[3]}><Gate x={620} y={r.y} d={userAt + 2} /></In>
          <In d={userAt + 2.4}><path d={`M460 ${r.y} L620 ${r.y} M700 ${r.y} L1130 ${r.y}`} stroke={ACCENT} strokeWidth={3} />{r.lit}</In>
        </g>
      ))}
      <Off d={userAt + 1.6} to="sc-out">
      <In d={s[3] + 1}>
        <Rect x={760} y={196} w={250} h={56} r={12} stroke={DIM} />
        <T x={885} y={232} size={18} color={DIM}>software: &ldquo;camera on&rdquo;</T>
      </In>
      <In d={s[3] + 1.6}>
        <Line x1={885} y1={254} x2={885} y2={318} d={s[3] + 1.6} color={DIM} dash="4 6" />
        <Cross x={885} y={340} r={12} />
      </In>
      </Off>
      <In d={userAt}>
        <circle cx={350} cy={760} r={22} fill="none" stroke={INK} strokeWidth={2.5} />
        <T x={390} y={768} anchor="start" size={20} color={INK}>the user allows it, and only then the circuit closes</T>
      </In>
    </>
  );
}

/* 14 --------------------------------------------------------- physical revocation */
function Scene14() {
  const s = sentenceStarts(14);
  const pull = s[2] + 0.8;
  const ends = [[1430, 250], [1460, 450], [1430, 650]];
  return (
    <>
      <Headline n={14} />
      <In d={0.4}><Host x={260} y={230} w={820} h={460} label="ISOLATED ENVIRONMENT" /></In>
      <In d={0.4}><Core x={620} y={460} r={60} /></In>
      <In d={0.6}><Flow d="M690 460 L1000 460" kind="packets" dur={2} /></In>
      <Move d={pull} dx={170} dur={1.4}>
        <In d={0.6}><Adapter x={1080} y={460} /></In>
      </Move>
      <Off d={pull + 0.6}>
        <In d={0.8}>
          {ends.map(([x, y]) => (
            <g key={y}>
              <Flow d={`M1180 460 C1280 460 1300 ${y} ${x - 40} ${y}`} dur={2.4} delay={y / 300} />
              <path d={`M1180 460 C1280 460 1300 ${y} ${x - 40} ${y}`} stroke={FAINT} strokeWidth={2} fill="none" />
              <Globe x={x} y={y} r={34} color={DIM} />
            </g>
          ))}
        </In>
      </Off>
      <In d={s[1]}><T x={1080} y={600} size={18} color={DIM}>a tangible point of control</T></In>
      <In d={s[3]}><T x={620} y={640} size={20} color={INK}>still running, locally</T></In>
      <In d={s[7]}><T x={800} y={790} size={24} color={ACCENT}>one physical action · one visible consequence</T></In>
    </>
  );
}

/* Shared by 15 and 17: one Elara environment (host, core, adapter). */
function Env({ x, y, flip = false, label }: { x: number; y: number; flip?: boolean; label?: string }) {
  const ax = flip ? x - 120 : x + 120;
  return (
    <g>
      <Rect x={x - 170} y={y - 150} w={340} h={300} r={24} stroke={LINE} fill="rgba(255,255,255,.025)" />
      <Core x={flip ? x + 40 : x - 40} y={y} r={38} label={null} />
      <Adapter x={ax} y={y} w={96} h={62} label={null} />
      {label ? <T x={x} y={y + 190} size={18} color={DIM} spacing={3}>{label}</T> : null}
    </g>
  );
}

/* 15 ---------------------------------------------------- connecting the isolated */
function Scene15() {
  const s = sentenceStarts(15);
  const r = rng(15);
  const net = Array.from({ length: 46 }, () => ({ x: 560 + r() * 480, y: 230 + r() * 470 }));
  return (
    <>
      <Headline n={15} />
      <In d={0.4}><Env x={280} y={460} label="ELARA A" /></In>
      <In d={s[1]}><Env x={1320} y={460} flip label="ELARA B" /></In>
      <In d={s[2]}>
        {net.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={3} fill={FAINT} />)}
        {net.slice(0, 20).map((p, i) => <path key={i} d={`M${p.x} ${p.y} L${net[i + 20].x} ${net[i + 20].y}`} stroke="rgba(238,242,251,.07)" strokeWidth={1} />)}
        <T x={800} y={740} size={18} color={DIM} spacing={4}>THE INTERNET</T>
      </In>
      <In d={s[3]} dur={1.4}>
        <path d="M448 460 C640 300 960 300 1152 460" stroke={ACCENT} strokeWidth={16} strokeOpacity={0.12} fill="none" />
        <Flow d="M448 460 C640 300 960 300 1152 460" kind="packets" dur={3} />
        <Lock x={800} y={326} s={0.8} color={ACCENT} />
      </In>
      <In d={s[4]}>
        <rect x={90} y={290} width={380} height={340} rx={30} fill="none" stroke={ACCENT} strokeWidth={1.5} strokeDasharray="5 7" />
        <rect x={1130} y={290} width={380} height={340} rx={30} fill="none" stroke={ACCENT} strokeWidth={1.5} strokeDasharray="5 7" />
      </In>
      <In d={s[6]}><T x={800} y={790} size={22} color={ACCENT}>the internet carries · each boundary decides</T></In>
    </>
  );
}

/* 16 -------------------------------------------------- independent trust domains */
function Scene16() {
  const s = sentenceStarts(16);
  const r = rng(16);
  const nodes: { x: number; y: number }[] = [];
  while (nodes.length < 64) {
    const p = { x: 140 + r() * 1320, y: 200 + r() * 560 };
    if (nodes.every((q) => Math.hypot(q.x - p.x, q.y - p.y) > 70)) nodes.push(p);
  }
  const links: [number, number][] = [];
  nodes.forEach((p, i) => {
    let best = -1;
    let bd = 1e9;
    nodes.forEach((q, j) => {
      const dd = Math.hypot(q.x - p.x, q.y - p.y);
      if (j > i && dd < bd) { bd = dd; best = j; }
    });
    if (best >= 0 && bd < 190 && i % 2 === 0) links.push([i, best]);
  });
  const kinds = ["homes", "businesses", "research", "data centres", "industry"];
  return (
    <>
      <Headline n={16} />
      {nodes.map((p, i) => (
        <In key={i} d={s[0] + (i % 16) * 0.12 + Math.floor(i / 16) * 0.5}>
          <circle cx={p.x} cy={p.y} r={20} fill="none" stroke={i % 5 === 0 ? ACCENT : FAINT} strokeWidth={1.5} strokeDasharray="3 4" />
          <circle cx={p.x} cy={p.y} r={7} fill={i % 5 === 0 ? ACCENT : INK} className={i % 3 ? "sc-breathe" : undefined} />
        </In>
      ))}
      {kinds.map((k, i) => (
        <In key={k} d={s[1] + i * 0.9}><T x={nodes[i * 9].x} y={nodes[i * 9].y - 32} size={17} color={INK}>{k}</T></In>
      ))}
      <In d={s[3]}>
        {links.map(([a, b], i) => (
          <Flow key={i} d={`M${nodes[a].x} ${nodes[a].y} L${nodes[b].x} ${nodes[b].y}`} kind="dot" dur={2 + (i % 5) * 0.5} delay={i * 0.3} w={2} />
        ))}
      </In>
      <In d={s[7]}><T x={800} y={800} size={22} color={ACCENT}>connected · independently protected</T></In>
    </>
  );
}

/* 17 --------------------------------------------------- identity before connectivity */
function Scene17() {
  const s = sentenceStarts(17);
  return (
    <>
      <Headline n={17} />
      <In d={0.4}><Env x={360} y={460} label="ELARA" /></In>
      <In d={s[0]}>
        <circle cx={1290} cy={270} r={50} fill="none" stroke={DIM} strokeWidth={2} strokeDasharray="5 6" />
        <T x={1290} y={284} size={40} color={DIM}>?</T>
        <T x={1290} y={360} size={17} color={DIM}>unknown</T>
        <Line x1={1240} y1={290} x2={640} y2={420} d={s[0] + 0.6} color={DIM} dash="5 8" />
        <Cross x={620} y={425} r={14} />
      </In>
      <In d={s[2]}>
        <T x={940} y={330} size={18} color={DIM}>encrypted, but to whom?</T>
      </In>
      <In d={s[4]}>
        <circle cx={1290} cy={640} r={50} fill="#05070d" stroke={ACCENT} strokeWidth={3} />
        <circle cx={1290} cy={640} r={12} fill={ACCENT} />
        <Rect x={1210} y={712} w={160} h={40} r={10} stroke={ACCENT} />
        <T x={1290} y={739} size={16} color={ACCENT}>ID 4c1e·a07b</T>
      </In>
      <In d={s[4] + 1.6}>
        <Tick x={620} y={520} r={14} />
        <path d="M645 525 C850 560 1050 640 1238 640" stroke={ACCENT} strokeWidth={14} strokeOpacity={0.12} fill="none" />
        <Flow d="M645 525 C850 560 1050 640 1238 640" kind="packets" dur={2.6} />
      </In>
      <In d={s[5]}><T x={980} y={480} size={22} color={INK}>the network provides reach</T></In>
      <In d={s[6]}><T x={980} y={520} size={22} color={ACCENT}>the endpoints establish trust</T></In>
    </>
  );
}

/* 18 --------------------------------------------- the principle of minimum exposure */
function Scene18() {
  const s = sentenceStarts(18);
  const boxes = [
    { x: 400, label: "COMPUTE", gets: "the data it works on", d: s[2] },
    { x: 800, label: "TRANSPORT", gets: "a sealed packet and an address", d: s[3] },
    { x: 1200, label: "PERIPHERAL", gets: "authority over one device", d: s[4] },
  ];
  return (
    <>
      <Headline n={18} />
      <In d={s[0]}>
        <circle cx={800} cy={290} r={70} fill="none" stroke={DIM} strokeWidth={2} />
        <T x={800} y={298} size={20} color={DIM}>everything</T>
      </In>
      <Off d={s[1] + 1}>
        <In d={s[0] + 0.8}>
          {boxes.map((b) => <path key={b.x} d={`M800 360 L${b.x} 470`} stroke={DIM} strokeWidth={3} />)}
        </In>
      </Off>
      {boxes.map((b) => (
        <In key={b.label} d={b.d}>
          <Rect x={b.x - 160} y={470} w={320} h={170} r={18} stroke={INK} />
          <T x={b.x} y={530} size={24} weight={600} spacing={4}>{b.label}</T>
          <T x={b.x} y={580} size={18} color={ACCENT}>{b.gets}</T>
          <Line x1={800} y1={360} x2={b.x} y2={470} d={b.d} color={ACCENT} w={1.5} dash="4 6" />
        </In>
      ))}
      <In d={s[7]}><T x={800} y={760} size={24} color={ACCENT}>unnecessary exposure is a defect</T></In>
    </>
  );
}

/* 19 ----------------------------------------------- neutralising the communication path */
function Scene19() {
  const s = sentenceStarts(19);
  const paths = [
    { label: "ethernet", d: "M890 380 C1000 300 1150 260 1400 250", end: [1400, 250] },
    { label: "Wi-Fi", d: "M900 440 C1050 420 1200 400 1420 400", end: [1420, 400] },
    { label: "Bluetooth", d: "M900 500 C1050 520 1200 560 1420 560", end: [1420, 560] },
    { label: "USB", d: "M890 560 C1000 640 1150 690 1400 710", end: [1400, 710] },
    { label: "management", d: "M720 560 C620 680 450 700 220 700", end: [220, 700] },
  ];
  const cut = s[6];
  return (
    <>
      <Headline n={19} />
      <In d={0.4}><Chip x={800} y={470} s={220} /></In>
      <In d={s[0]} cls="sc-in">
        <rect x={826} y={492} width={34} height={34} rx={6} fill="none" stroke={HOT} strokeWidth={2} />
        <rect x={834} y={500} width={18} height={18} rx={3} fill={HOT} className="hw-blink-slow" />
        <T x={843} y={570} size={14} color={DIM}>hidden</T>
      </In>
      {paths.map((p, i) => (
        <g key={p.label}>
          <In d={s[3] + i * 0.3}>
            <Off d={cut + i * 0.9}>
              <path d={p.d} stroke={FAINT} strokeWidth={2.5} fill="none" />
              <Flow d={p.d} color={HOT} dur={2.4} delay={i * 0.5} />
              <T x={p.end[0]} y={p.end[1] - 18} size={17} color={DIM}>{p.label}</T>
            </Off>
          </In>
          <In d={cut + i * 0.9 + 0.3}><Cross x={p.end[0]} y={p.end[1] + 26} r={11} /></In>
        </g>
      ))}
      <In d={s[6] + 5}>
        <Adapter x={250} y={290} w={110} h={66} label="authenticated route" />
      </In>
      <In d={s[7]}><T x={800} y={780} size={22} color={INK}>it may still exist</T></In>
      <In d={s[8]}><T x={800} y={815} size={22} color={ACCENT}>but it has no one to talk to</T></In>
    </>
  );
}

/* 20 ------------------------------------------------------- breaking the attack chain */
function Scene20() {
  const s = sentenceStarts(20);
  const stages = ["access", "interpret", "communicate", "destination", "instructions"];
  const breaks = [s[7], s[8], s[9], s[10]];
  return (
    <>
      <Headline n={20} />
      {stages.map((st, i) => {
        const x = 260 + i * 270;
        const br = i < 4 ? breaks[i] : null;
        const link = (
          <>
            <rect x={x - 100} y={420} width={200} height={90} rx={45} fill="none" stroke={INK} strokeWidth={6} />
            <T x={x} y={575} size={22} color={INK}>{st}</T>
          </>
        );
        return (
          <In key={st} d={s[1 + i]}>
            {br !== null ? (
              <>
                <Move d={br} dx={0} dy={-26} dur={0.9}>
                  <g clipPath={`url(#hw-top-${i})`}>{link}</g>
                </Move>
                <Move d={br} dx={0} dy={26} dur={0.9}>
                  <g clipPath={`url(#hw-bot-${i})`}>{link}</g>
                </Move>
                <defs>
                  <clipPath id={`hw-top-${i}`}><rect x={x - 120} y={380} width={240} height={85} /></clipPath>
                  <clipPath id={`hw-bot-${i}`}><rect x={x - 120} y={465} width={240} height={140} /></clipPath>
                </defs>
              </>
            ) : link}
            {i < 4 ? <path d={`M${x + 100} 465 L${x + 170} 465`} stroke={INK} strokeWidth={6} /> : null}
          </In>
        );
      })}
      {["remove authority", "protect streams", "authenticate", "constrain interfaces"].map((b, i) => (
        <In key={b} d={breaks[i] + 0.2}><T x={260 + i * 270} y={360} size={18} color={ACCENT}>{b}</T></In>
      ))}
      <In d={s[12]}><T x={800} y={760} size={24} color={ACCENT}>many independent boundaries, not one perfect wall</T></In>
    </>
  );
}

/* 21 ------------------------------------------------------- compromise containment */
function Scene21() {
  const s = sentenceStarts(21);
  const cells = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) cells.push({ x: 530 + c * 190, y: 200 + r * 190, k: r * 3 + c });
  const tries = [[800, 300], [800, 680], [600, 490], [1000, 490]];
  return (
    <>
      <Headline n={21} />
      {cells.map((c) => (
        <In key={c.k} d={s[2] + c.k * 0.15}>
          <Rect x={c.x} y={c.y} w={160} h={160} r={18} stroke={c.k === 4 ? HOT : LINE} fill={c.k === 4 ? "rgba(255,255,255,.07)" : FILL} />
        </In>
      ))}
      <In d={s[3]}>
        <circle cx={800} cy={490} r={18} fill={HOT} className="hw-blink-slow" />
        <T x={800} y={540} size={16} color={DIM}>failed</T>
      </In>
      {tries.map(([x, y], i) => (
        <In key={i} d={s[3] + 1 + i * 0.7}>
          <Line x1={800} y1={490} x2={(x + 800) / 2} y2={(y + 490) / 2} d={s[3] + 1 + i * 0.7} color={HOT} w={2} dash="4 5" />
          <Cross x={(x + 800 * 1.0) / 2 + (x - 800) * 0.06} y={(y + 490) / 2 + (y - 490) * 0.06} r={10} />
        </In>
      ))}
      <In d={s[6]}><T x={800} y={790} size={24} color={ACCENT}>manage what failure is allowed to become</T></In>
    </>
  );
}

/* 22 ---------------------------------------------------------------- fail closed */
function Scene22() {
  const s = sentenceStarts(22);
  const fail = s[3] + 1;
  const conds = ["invalid identity", "authentication failure", "unexpected sequence", "lost adapter"];
  return (
    <>
      <Headline n={22} />
      <In d={0.4}><Core x={260} y={400} r={46} /><Adapter x={1340} y={400} /></In>
      <Off d={fail} to="sc-out">
        <In d={0.6}><Flow d="M315 400 L1265 400" kind="packets" dur={2.2} /></In>
      </Off>
      <In d={s[1]}>
        <path d="M315 430 C500 600 1100 600 1265 430" stroke={DIM} strokeWidth={2} fill="none" strokeDasharray="5 8" />
        <T x={800} y={600} size={18} color={DIM}>unprotected fallback</T>
      </In>
      <In d={s[3] + 0.4}><Cross x={800} y={560} r={14} /></In>
      <In d={fail}>
        <rect x={770} y={330} width={60} height={140} rx={8} fill="#000" stroke={HOT} strokeWidth={3} />
        <path d="M785 350 V450 M800 350 V450 M815 350 V450" stroke={HOT} strokeWidth={2} />
        <T x={800} y={310} size={18} color={HOT} spacing={3}>CLOSED</T>
      </In>
      {conds.map((c, i) => (
        <In key={c} d={s[4 + i]}><T x={800} y={680 + i * 34} size={20} color={INK}>{c}</T></In>
      ))}
    </>
  );
}

/* 23 ------------------------------------------------ reducing the trusted computing base */
function Scene23() {
  const s = sentenceStarts(23);
  const r = rng(23);
  const many = Array.from({ length: 34 }, (_, i) => {
    const a = (i / 34) * Math.PI * 2;
    const d = 140 + r() * 170;
    return { x: 800 + Math.cos(a) * d * 1.45, y: 470 + Math.sin(a) * d * 0.95 };
  });
  const keep = ["dedicated adapters", "controlled interfaces", "independent authentication", "execution boundaries"];
  const checks = [
    { x: 380, label: "inspection" },
    { x: 800, label: "verification" },
    { x: 1220, label: "independent auditing" },
  ];
  return (
    <>
      <Headline n={23} />
      <Off d={s[2]} to="sc-out">
        <In d={s[0]}>
          <ellipse cx={800} cy={470} rx={560} ry={320} fill="none" stroke={DIM} strokeWidth={2} />
          {many.map((m, i) => <rect key={i} x={m.x - 22} y={m.y - 16} width={44} height={32} rx={6} fill="none" stroke={LINE} strokeWidth={1.5} />)}
          <T x={800} y={170} size={18} color={DIM} spacing={4}>MUST BE TRUSTED</T>
        </In>
      </Off>
      <In d={s[2] + 0.6} dur={1.4}>
        <ellipse cx={800} cy={450} rx={330} ry={200} fill="rgba(157,184,255,.04)" stroke={ACCENT} strokeWidth={2.5} />
        <T x={800} y={230} size={18} color={ACCENT} spacing={4}>SMALL ENOUGH TO VERIFY</T>
      </In>
      {keep.map((k, i) => (
        <In key={k} d={s[3 + i]}><T x={800} y={370 + i * 56} size={26} color={INK}>{k}</T></In>
      ))}
      <In d={s[7]}>
        <T x={800} y={700} size={22} color={DIM}>not more security software</T>
      </In>
      <In d={s[8]}><T x={800} y={740} size={24} color={ACCENT}>less machinery to depend on</T></In>
      {checks.map((c, i) => (
        <In key={c.label} d={s[9] + i * 1.2}>
          <Tick x={c.x - 90} y={800} r={12} />
          <T x={c.x - 60} y={808} anchor="start" size={20} color={INK}>{c.label}</T>
        </In>
      ))}
    </>
  );
}

/* 24 ------------------------------------------- security through architectural transparency */
function Scene24() {
  const s = sentenceStarts(24);
  const qa = [
    { q: "Which components can access information?", a: "named, not assumed" },
    { q: "Which components can initiate communication?", a: "only the adapter's link" },
    { q: "Which interfaces can transmit data?", a: "listed, gated" },
    { q: "Where are cryptographic identities established?", a: "at pairing" },
    { q: "What happens when authentication fails?", a: "communication stops" },
  ];
  const ends = [
    { x: 330, word: "trust", has: "a location" },
    { x: 800, word: "authority", has: "a boundary" },
    { x: 1270, word: "both", has: "a justification" },
  ];
  return (
    <>
      <Headline n={24} />
      {qa.map((x, i) => (
        <g key={x.q}>
          <In d={s[1 + i]}>
            <T x={180} y={230 + i * 66} anchor="start" size={24} color={INK}>{x.q}</T>
          </In>
          <In d={s[6] + i * 0.7}>
            <path d={`M1010 ${222 + i * 66} L1080 ${222 + i * 66}`} stroke={ACCENT} strokeWidth={1.5} strokeDasharray="4 5" />
            <T x={1095} y={230 + i * 66} anchor="start" size={22} color={ACCENT}>{x.a}</T>
          </In>
        </g>
      ))}
      <In d={s[7]}>
        <T x={800} y={590} size={20} color={DIM}>concrete properties that can be tested independently</T>
      </In>
      {ends.map((e, i) => (
        <In key={e.word} d={s[8 + i]}>
          <Rect x={e.x - 170} y={640} w={340} h={110} r={16} stroke={i === 2 ? ACCENT : LINE} />
          <T x={e.x} y={685} size={26} weight={600}>{e.word}</T>
          <T x={e.x} y={725} size={20} color={ACCENT}>{e.has}</T>
        </In>
      ))}
    </>
  );
}

/* 25 --------------------------------------------- from virtual architecture to native silicon */
function Fpga({ x, y }: { x: number; y: number }) {
  const t = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) t.push(<rect key={`${r}${c}`} x={x - 92 + c * 48} y={y - 92 + r * 48} width={34} height={34} rx={5} fill="none" stroke={LINE} strokeWidth={1.5} className={(r + c) % 3 === 0 ? "sc-breathe" : undefined} />);
  return <g><rect x={x - 110} y={y - 110} width={220} height={220} rx={18} fill={FILL} stroke={INK} strokeWidth={2.5} />{t}</g>;
}

function Scene25() {
  const s = sentenceStarts(25);
  const stages = [
    { x: 330, label: "EPA virtual machine", tag: "today", d: s[1] },
    { x: 800, label: "FPGA", tag: "next", d: s[2] },
    { x: 1270, label: "Elara silicon", tag: "target", d: s[3] },
  ];
  return (
    <>
      <Headline n={25} />
      <In d={s[0]}><path d="M200 500 L1400 500" stroke={FAINT} strokeWidth={2} strokeDasharray="2 10" /></In>
      <In d={stages[0].d} dur={1.4}>
        <rect x={220} y={300} width={220} height={220} rx={110} fill="rgba(157,184,255,.05)" stroke={ACCENT} strokeWidth={2.5} strokeDasharray="8 7" />
        <Core x={330} y={410} r={40} label={null} />
      </In>
      <In d={stages[1].d} dur={1.4}><Fpga x={800} y={410} /></In>
      <In d={stages[2].d} dur={1.6}>
        <Chip x={1270} y={410} s={220} stroke={ACCENT} fill="rgba(157,184,255,.06)" />
        <Core x={1270} y={410} r={38} label={null} />
      </In>
      {stages.map((st, i) => (
        <In key={st.label} d={st.d + 0.4}>
          <T x={st.x} y={580} size={24} weight={600}>{st.label}</T>
          <T x={st.x} y={614} size={17} color={ACCENT} spacing={4}>{st.tag.toUpperCase()}</T>
          {i < 2 ? <Flow d={`M${st.x + 135} 410 L${st.x + 335} 410`} kind="packets" dur={2.2} /> : null}
        </In>
      ))}
      {["less dependence on conventional processors", "no inherited opaque execution", "boundaries built into the circuit"].map((t, i) => (
        <In key={t} d={s[4 + i]}><T x={1270} y={665 + i * 32} size={18} color={i === 2 ? ACCENT : DIM}>{t}</T></In>
      ))}
      <In d={s[8]}><T x={560} y={720} size={26} color={INK}>an alternative foundation</T></In>
    </>
  );
}

/* 26 ------------------------------------------------- beyond the conventional computer */
function Scene26() {
  const s = sentenceStarts(26);
  const forms = [
    { a: -160, label: "virtual workstation", d: s[1] },
    { a: -20, label: "hardware appliance", d: s[1] + 1.4 },
    { a: 160, label: "personal computer", d: s[2] },
    { a: 20, label: "enterprise server", d: s[2] + 1.2 },
    { a: -90, label: "edge device", d: s[3] },
    { a: 90, label: "infrastructure", d: s[3] + 1.4 },
  ];
  return (
    <>
      <Headline n={26} />
      <In d={0.6}>
        <Core x={800} y={470} r={56} label={null} />
        <rect x={660} y={552} width={280} height={34} fill="#000" />
        <T x={800} y={576} size={18} color={ACCENT} spacing={4}>ONE ARCHITECTURE</T>
      </In>
      {forms.map((f) => {
        const rad = (f.a * Math.PI) / 180;
        const x = 800 + Math.cos(rad) * 480;
        const y = 470 + Math.sin(rad) * 250;
        return (
          <In key={f.label} d={f.d}>
            <Line x1={800 + Math.cos(rad) * 80} y1={470 + Math.sin(rad) * 80} x2={x - Math.cos(rad) * 135} y2={y - Math.sin(rad) * 34} d={f.d} color={ACCENT} w={1.5} dash="4 6" />
            <Rect x={x - 135} y={y - 34} w={270} h={68} r={14} stroke={LINE} fill="#05070d" />
            <T x={x} y={y + 7} size={19}>{f.label}</T>
          </In>
        );
      })}
      <In d={s[5]}><T x={800} y={790} size={20} color={DIM}>the hardware may evolve · the performance may scale</T></In>
      <In d={s[7]}><T x={800} y={830} size={22} color={ACCENT}>authority · communication · isolation stay the same</T></In>
    </>
  );
}

/* 27 ------------------------------------------------------------- digital sovereignty */
function Scene27() {
  const s = sentenceStarts(27);
  const r = rng(27);
  const stars = Array.from({ length: 90 }, () => ({ x: r() * 1600, y: 170 + r() * 680 }));
  const rings = [
    { r: 150, label: "what it communicates", d: s[1] },
    { r: 210, label: "where information travels", d: s[2] },
    { r: 270, label: "which devices take part", d: s[3] },
    { r: 330, label: "the right to withdraw", d: s[4] },
  ];
  return (
    <>
      <Headline n={27} />
      <In d={0.4}>{stars.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={2} fill={FAINT} />)}</In>
      <In d={s[0]} dur={1.6}>
        <rect x={720} y={420} width={160} height={104} rx={10} fill="#05070d" stroke={INK} strokeWidth={2.5} />
        <path d="M780 524 L770 552 M820 524 L830 552 M750 552 L850 552" stroke={INK} strokeWidth={2.5} fill="none" />
        <circle cx={800} cy={472} r={22} fill="none" stroke={ACCENT} strokeWidth={2.5} />
        <circle cx={800} cy={472} r={6} fill={ACCENT} />
      </In>
      {rings.map((g, i) => (
        <In key={g.label} d={g.d} dur={1.2}>
          <ellipse cx={800} cy={486} rx={g.r * 1.5} ry={g.r * 0.9} fill="none" stroke={ACCENT} strokeWidth={1.5} strokeOpacity={0.75 - i * 0.12} strokeDasharray={i % 2 ? "5 7" : undefined} />
          <T x={800 + g.r * 1.06} y={486 - g.r * 0.64} anchor="start" size={18} color={INK}>{g.label}</T>
        </In>
      ))}
      <In d={s[6]}><T x={800} y={820} size={24} color={ACCENT}>not only a user · the governing authority</T></In>
    </>
  );
}

/* 28 ------------------------------------------------------- a new foundation of trust */
function Scene28() {
  const s = sentenceStarts(28);
  const bars = ["separate computation from communication", "reduce unnecessary authority", "deliberate, independent boundaries"];
  const pairs = [
    ["perfect trust", "controlled trust"],
    ["unrestricted connectivity", "authorised communication"],
    ["security as an afterthought", "security as architecture"],
  ];
  return (
    <>
      <Headline n={28} />
      <In d={s[0]}>
        {["manufacturer", "firmware", "transistor"].map((w, i) => (
          <T key={w} x={500 + i * 300} y={210} size={20} color={DIM}>{`${w} ?`}</T>
        ))}
      </In>
      {bars.map((b, i) => (
        <In key={b} d={s[2 + i]}>
          <Rect x={360} y={250 + i * 70} w={880} h={54} r={12} stroke={ACCENT} fill="rgba(157,184,255,.05)" />
          <T x={800} y={285 + i * 70} size={22}>{b}</T>
        </In>
      ))}
      {pairs.map(([no, yes], i) => (
        <g key={no}>
          <In d={s[6 + i * 2]}>
            <T x={720} y={520 + i * 64} anchor="end" size={26} color={DIM}>{no}</T>
          </In>
          <In d={s[7 + i * 2]}>
            <path d={`M745 ${511 + i * 64} l30 0`} stroke={ACCENT} strokeWidth={2} />
            <T x={800} y={520 + i * 64} anchor="start" size={26} color={i === 2 ? "#fff" : ACCENT} weight={i === 2 ? 600 : 500}>{yes}</T>
          </In>
        </g>
      ))}
    </>
  );
}

/* 29 ------------------------------------------------------------------- ELARA */
function EventHorizon({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={130} fill="none" stroke={INK} strokeWidth={2} opacity={0.5} />
      <circle r={118} fill="none" stroke={INK} strokeWidth={5} />
      <circle r={110} fill="#0b1430" />
      {[0, 1, 2, 3].map((i) => (
        <ellipse key={i} rx={300 + i * 26} ry={20 + i * 3} fill="none" stroke={INK} strokeWidth={i === 0 ? 4 : 1.5} opacity={1 - i * 0.22} />
      ))}
      <path d="M-110 12 A110 110 0 0 0 110 12" fill="#0b1430" />
      <path d="M-300 6 Q0 34 300 6" fill="none" stroke={INK} strokeWidth={4} />
    </g>
  );
}

function Scene29() {
  const s = sentenceStarts(29);
  const at = useCue();
  const end = hwSlides[28]?.seconds ?? 16;
  return (
    <>
      <In d={0.2} dur={1.4}>
        <path d="M0 360 L1600 360" stroke="#fff" strokeWidth={2} pathLength={1} className="sc-draw" style={{ animationDuration: "2.4s", filter: "drop-shadow(0 0 6px rgba(255,255,255,.9))" }} />
      </In>
      <In d={s[0]} dur={2}>
        <EventHorizon x={800} y={360} s={0.9} />
      </In>
      <In d={s[1]}>
        <text x={800} y={600} textAnchor="middle" fill="#fff" fontSize={84} fontWeight={600} letterSpacing={22}>ELARA</text>
      </In>
      <In d={s[2]}>
        <Headline29 />
      </In>
      <In d={s[3]}>
        <T x={800} y={736} size={22} color={DIM} spacing={3}>Isolated Computation · Controlled Communication · Digital Sovereignty</T>
      </In>
      <In d={s[4]}>
        <T x={800} y={800} size={26} color={ACCENT} spacing={2}>elaracore.eu</T>
      </In>
      <rect x={0} y={0} width={1600} height={900} fill="#000" className="sc-in" style={{ animationDelay: at(end - 1.2), animationDuration: "1.4s" }} />
    </>
  );
}

function Headline29() {
  const { lang } = useContext(SceneCtx);
  const line = { en: hwSlides, es: hwSlidesEs, de: hwSlidesDe }[lang][28]?.headline ?? "";
  return <text x={800} y={672} textAnchor="middle" fill={INK} fontSize={28}>{line}</text>;
}

const SCENES: Record<number, () => ReactNode> = {
  1: Scene1, 2: Scene2, 3: Scene3, 4: Scene4, 5: Scene5, 6: Scene6, 7: Scene7, 8: Scene8, 9: Scene9, 10: Scene10,
  11: Scene11, 12: Scene12, 13: Scene13, 14: Scene14, 15: Scene15, 16: Scene16, 17: Scene17, 18: Scene18,
  19: Scene19, 20: Scene20, 21: Scene21, 22: Scene22, 23: Scene23, 24: Scene24, 25: Scene25, 26: Scene26,
  27: Scene27, 28: Scene28, 29: Scene29,
};

export function HardwareScene({ n, lang = "en", warp }: { n: number; lang?: Lang; warp: Warp }) {
  const S = SCENES[n];
  return (
    <SceneCtx.Provider value={{ lang, warp, dict: lang === "de" ? HW_DE : HW_ES }}>
      <svg viewBox="0 0 1600 900" className="show-svg" role="img" aria-hidden="true" fontFamily="Inter, ui-sans-serif, system-ui, sans-serif">
        {S ? <S /> : null}
      </svg>
    </SceneCtx.Provider>
  );
}

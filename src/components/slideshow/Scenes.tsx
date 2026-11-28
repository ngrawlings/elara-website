import { createContext, useContext, type ReactNode } from "react";
import type { Lang } from "@/i18n/config";
import { SCENE_DE } from "./scenes-de";
import { SCENE_ES } from "./scenes-es";

/*
 * Procedural scenes for the "why Elara is secure" slide show. One scene per
 * narration section. Black stage, silver-white geometry, one blue accent. Every
 * animation is CSS (see "Slide show" in globals.css) and runs on a 1600x900 stage.
 * Scenes show behavior the EPA virtual machine implements today.
 */

export const INK = "#eef2fb";
export const DIM = "rgba(238,242,251,.42)";
export const LINE = "rgba(238,242,251,.7)";
export const FAINT = "rgba(238,242,251,.18)";
export const ACCENT = "#9db8ff";
export const FILL = "rgba(255,255,255,.035)";

/* Cue times are in seconds of the English scripted narration. The player supplies `warp`, which turns
 * a scripted time into the matching time in the clip actually playing (a stretch for English, a
 * sentence-by-sentence map for other languages), so the pictures stay on their words. */
export type Warp = (scriptedSeconds: number) => number;
/* `dict` swaps scene text for non-English pages (exact string match); defaults to this show's table. */
export const SceneCtx = createContext<{ lang: Lang; warp: Warp; dict?: Record<string, string> }>({ lang: "en", warp: (d) => d });
export const useCue = () => {
  const { warp } = useContext(SceneCtx);
  return (d: number) => `${warp(d).toFixed(3)}s`;
};

/* Scene text is written in English; other languages swap it by exact string. */
function tr(lang: Lang, node: ReactNode, dict: Record<string, string> = lang === "de" ? SCENE_DE : SCENE_ES): ReactNode {
  if (lang === "en") return node;
  if (typeof node === "string") return dict[node] ?? node;
  if (Array.isArray(node)) return node.map((n, i) => (typeof n === "string" ? <span key={i}>{dict[n] ?? n}</span> : n));
  return node;
}

export function In({ d = 0, dur = 0.9, children, cls = "sc-in" }: { d?: number; dur?: number; children: ReactNode; cls?: string }) {
  const at = useCue();
  return <g className={cls} style={{ animationDelay: at(d), animationDuration: `${dur}s` }}>{children}</g>;
}

export function Line({ x1, y1, x2, y2, d = 0, dur = 1, color = LINE, w = 2, dash }: { x1: number; y1: number; x2: number; y2: number; d?: number; dur?: number; color?: string; w?: number; dash?: string }) {
  const at = useCue();
  return (
    <path
      d={`M${x1} ${y1} L${x2} ${y2}`}
      pathLength={1}
      className={dash ? "sc-in" : "sc-draw"}
      style={{ animationDelay: at(d), animationDuration: `${dur}s`, strokeDasharray: dash ?? undefined }}
      stroke={color}
      strokeWidth={w}
      fill="none"
      strokeLinecap="round"
    />
  );
}

export function Rect({ x, y, w, h, r = 18, stroke = LINE, fill = FILL, sw = 2, dash }: { x: number; y: number; w: number; h: number; r?: number; stroke?: string; fill?: string; sw?: number; dash?: string }) {
  return <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} stroke={stroke} strokeWidth={sw} strokeDasharray={dash} />;
}

export function T({ x, y, children, size = 30, color = INK, anchor = "middle", weight = 500, spacing }: { x: number; y: number; children: ReactNode; size?: number; color?: string; anchor?: "start" | "middle" | "end"; weight?: number; spacing?: number }) {
  const { lang, dict } = useContext(SceneCtx);
  return <text x={x} y={y} textAnchor={anchor} fill={color} fontSize={size} fontWeight={weight} letterSpacing={spacing}>{tr(lang, children, dict)}</text>;
}

/* 1 -------------------------------------------------------- shared trust */
function Scene1() {
  const at = useCue();
  const xs = [250, 470, 690, 910, 1130];
  return (
    <>
      <In d={0.2}>
        <Rect x={190} y={190} w={1220} h={520} r={28} fill="none" stroke={LINE} />
        <T x={220} y={236} anchor="start" size={22} color={DIM} spacing={4}>ONE SHARED MACHINE</T>
      </In>
      {xs.map((x, i) => (
        <In key={x} d={6.2 + i * 0.2}>
          <Rect x={x} y={330} w={170} h={240} r={16} />
        </In>
      ))}
      {[1, 2, 3, 4].map((i) => (
        <Line key={i} x1={xs[i] - 25} y1={200} x2={xs[i] - 25} y2={700} d={[0, 10.2, 12.0, 13.3, 14.6][i]} w={5} color={ACCENT} />
      ))}
      <g className="sc-out" style={{ animationDelay: at(15.6), animationDuration: "0.6s" }}>
        <In d={14.6}><T x={800} y={790} size={26} color={DIM}>another wall</T></In>
      </g>
      <In d={16.2} dur={0.6}>
        <T x={800} y={790} size={26} color={INK}>…around rooms that were never separate</T>
      </In>
      <path d="M335 450 L1215 450" pathLength={1} className="sc-draw sc-flaw" style={{ animationDelay: at(20.4), animationDuration: "3.2s" }} stroke="#ffffff" strokeWidth={4} fill="none" strokeLinecap="round" />
      <circle cx={335} cy={450} r={9} fill="#fff" className="sc-in" style={{ animationDelay: at(19.9) }} />
    </>
  );
}

/* 2 ------------------------------------------------------ different start */
function Scene2() {
  const at = useCue();
  const xs = [260, 530, 800, 1070, 1340];
  return (
    <>
      <g className="sc-out" style={{ animationDelay: at(10.2), animationDuration: "1.2s" }}>
        <Rect x={190} y={190} w={1220} h={520} r={28} fill="none" stroke={LINE} />
      </g>
      {xs.map((x, i) => (
        <In key={x} d={11 + i * 0.4} dur={1.1}>
          <circle cx={x} cy={430} r={104} fill="none" stroke={FAINT} strokeWidth={2} />
          <circle cx={x} cy={430} r={78} fill={FILL} stroke={i === 2 ? ACCENT : LINE} strokeWidth={i === 2 ? 3 : 2} />
          <Rect x={x - 28} y={402} w={56} h={56} r={8} stroke={LINE} fill="none" />
        </In>
      ))}
      {[["memory", 640], ["state", 800], ["identity", 960]].map(([t, x], i) => (
        <In key={t as string} d={[21.3, 23.0, 24.7][i]}>
          <T x={x as number} y={640} size={30} color={INK}>{t as string}</T>
          <Line x1={x as number} y1={605} x2={800} y2={520} d={[21.3, 23.0, 24.7][i]} w={1.5} color={ACCENT} />
        </In>
      ))}
      <In d={28.5}><T x={800} y={760} size={28} color={DIM}>no instruction reaches into another world</T></In>
    </>
  );
}

/* 3 ------------------------------------------------------ no addresses */
function Scene3() {
  const at = useCue();
  const dots = [];
  for (let r = 0; r < 6; r++) for (let c = 0; c < 8; c++) dots.push([200 + c * 62, 250 + r * 62, r * 8 + c]);
  return (
    <>
      <g className="sc-out" style={{ animationDelay: at(10.6), animationDuration: "1.2s" }}>
        <T x={430} y={190} size={22} color={DIM} spacing={4}>ADDRESSES</T>
        {dots.map(([x, y, k]) => (
          <circle key={k as number} cx={x as number} cy={y as number} r={4} fill={k === 21 ? ACCENT : DIM} className="sc-in" style={{ animationDelay: at(0.2 + (k as number) * 0.03) }} />
        ))}
      </g>
      <In d={13.5}><T x={790} y={190} size={22} color={DIM} spacing={4}>TICKETS</T></In>
      <In d={13.5}>
        <Rect x={1120} y={380} w={260} h={140} r={16} stroke={ACCENT} />
        <T x={1250} y={440} size={28} weight={600}>object</T>
        <T x={1250} y={482} size={22} color={DIM}>in one program&apos;s table</T>
      </In>
      {[
        { y: 290, label: "(7, 3)", note: "valid", ok: true, d: 15.9 },
        { y: 450, label: "(7, 9)", note: "forged: refused", ok: false, d: 25.5 },
        { y: 610, label: "(7, 2)", note: "old: refused", ok: false, d: 28.0 },
      ].map((t) => (
        <In key={t.label} d={t.d}>
          <Rect x={600} y={t.y - 36} w={170} h={72} r={36} stroke={t.ok ? ACCENT : LINE} dash={t.ok ? undefined : "8 6"} fill="none" />
          <T x={685} y={t.y + 10} size={30} weight={600}>{t.label}</T>
          <T x={800} y={t.y + 10} anchor="start" size={26} color={t.ok ? ACCENT : DIM}>{t.ok ? "✓ " : "✕ "}{t.note}</T>
          {t.ok ? <Line x1={770} y1={t.y} x2={1120} y2={450} d={t.d + 0.4} color={ACCENT} w={3} /> : null}
        </In>
      ))}
    </>
  );
}

/* 4 ------------------------------------------------------- one owner */
function Scene4() {
  const at = useCue();
  return (
    <>
      <In d={0.3}>
        <Rect x={150} y={370} w={250} h={160} r={18} stroke={ACCENT} />
        <T x={275} y={462} size={32} weight={600}>Program A</T>
      </In>
      <In d={0.6}>
        <Rect x={1200} y={370} w={250} h={160} r={18} />
        <T x={1325} y={462} size={32} weight={600}>Program B</T>
      </In>
      <g className="sc-move" style={{ animationDelay: at(18.6), ["--dx" as string]: "400px", animationDuration: "1.8s" }}>
        <In d={1}>
          <Rect x={510} y={400} w={180} h={100} r={14} stroke="#fff" sw={3} />
          <T x={600} y={448} size={26} weight={600}>object</T>
          <T x={600} y={480} size={19} color={DIM}>one owner</T>
        </In>
      </g>
      <Line x1={400} y1={450} x2={510} y2={450} d={1.6} color={ACCENT} w={3} />
      <g className="sc-out" style={{ animationDelay: at(18.6), animationDuration: "0.5s" }}>
        <T x={455} y={425} size={22} color={ACCENT}>owner</T>
      </g>
      <In d={8.3}>
        <T x={1325} y={360} size={24} color={DIM}>✕ refused</T>
      </In>
      <g className="sc-out" style={{ animationDelay: at(18.6), animationDuration: "0.5s" }}>
        <In d={4.4}><Line x1={1200} y1={450} x2={700} y2={450} d={4.4} color={DIM} w={2} dash="0.02 0.03" /></In>
      </g>
      <In d={20.6}>
        <Line x1={1200} y1={450} x2={1100} y2={450} d={20.6} color={ACCENT} w={3} />
        <T x={1150} y={425} size={22} color={ACCENT}>owner</T>
        <T x={275} y={360} size={24} color={DIM}>✕ refused now</T>
      </In>
      <In d={18.8}><T x={800} y={640} size={28} color={INK}>handed over, not copied. The giver loses it.</T></In>
      <In d={23.4}>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <g key={i}>
            <Rect x={560 + i * 60} y={730} w={50} h={50} r={8} stroke={LINE} fill="none" />
            <T x={585 + i * 60} y={765} size={24} color={DIM}>0</T>
          </g>
        ))}
        <T x={800} y={830} size={24} color={DIM}>new memory always arrives empty</T>
      </In>
    </>
  );
}

/* 5 ------------------------------------------------------ messages */
function Scene5() {
  const at = useCue();
  return (
    <>
      <In d={0.2}>
        <Rect x={110} y={290} w={330} h={320} r={22} stroke={ACCENT} />
        <T x={275} y={345} size={30} weight={600}>Sender</T>
        <Rect x={175} y={420} w={200} h={70} r={10} stroke={LINE} fill="none" />
        <T x={275} y={464} size={24}>message</T>
      </In>
      <In d={0.4}>
        <Rect x={1160} y={290} w={330} h={320} r={22} />
        <T x={1325} y={345} size={30} weight={600}>Receiver</T>
      </In>
      <In d={0.8}>
        <Rect x={650} y={190} w={300} h={520} r={20} fill="rgba(157,184,255,.06)" stroke={FAINT} dash="8 6" />
        <T x={800} y={236} size={22} color={DIM} spacing={4}>THE MACHINE</T>
      </In>
      <g className="sc-move" style={{ animationDelay: at(6.0), ["--dx" as string]: "1000px", animationDuration: "4.4s" }}>
        <In d={5.4}>
          <Rect x={175} y={420} w={200} h={70} r={10} stroke="#fff" sw={3} />
          <T x={275} y={464} size={24}>copy</T>
        </In>
      </g>
      <In d={22.0}>
        <Rect x={690} y={520} w={220} h={64} r={32} stroke={ACCENT} fill="rgba(157,184,255,.1)" />
        <T x={800} y={560} size={24} color={ACCENT}>from: Sender</T>
      </In>
      <In d={23.0}><T x={800} y={640} size={22} color={DIM}>written by the machine</T></In>
      <In d={16.5}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Rect key={i} x={1190 + i * 46} y={690} w={38} h={38} r={6} stroke={LINE} fill={i < 3 ? "rgba(255,255,255,.12)" : "none"} />
        ))}
        <T x={1325} y={770} size={22} color={DIM}>bounded queue</T>
      </In>
      <In d={11.5}><T x={800} y={820} size={28} color={INK}>a copy, never a pointer</T></In>
    </>
  );
}

/* 6 ------------------------------------------------------ guest list */
function Scene6() {
  return (
    <>
      <In d={0.2}>
        <Rect x={1060} y={250} w={400} h={400} r={22} stroke={ACCENT} />
        <T x={1260} y={305} size={30} weight={600}>Service</T>
        <Rect x={1100} y={340} w={320} h={270} r={14} fill="none" stroke={FAINT} />
        <T x={1260} y={380} size={22} color={DIM} spacing={3}>GUEST LIST</T>
        {[0, 1, 2].map((i) => <Line key={i} x1={1130} y1={430 + i * 55} x2={1390} y2={430 + i * 55} d={0.8 + i * 0.3} w={3} color={i === 0 ? ACCENT : LINE} />)}
      </In>
      <In d={3.7}>
        <Rect x={120} y={260} w={260} h={140} r={18} stroke={ACCENT} />
        <T x={250} y={342} size={28} weight={600}>On the list</T>
        <Rect x={120} y={500} w={260} h={140} r={18} />
        <T x={250} y={582} size={28} weight={600}>Not on it</T>
      </In>
      <In d={8.5}>
        <Line x1={780} y1={230} x2={780} y2={670} d={8.5} w={6} color={LINE} />
        <T x={780} y={210} size={22} color={DIM} spacing={4}>THE CHECK</T>
      </In>
      <Line x1={380} y1={330} x2={1060} y2={430} d={9.6} dur={2} color={ACCENT} w={4} />
      <In d={11.6}><T x={1000} y={380} size={26} color={ACCENT}>✓ delivered</T></In>
      <Line x1={380} y1={570} x2={760} y2={570} d={14.0} dur={1.4} color={LINE} w={4} dash="0.03 0.03" />
      <In d={18.6}><T x={600} y={690} size={26} color={DIM}>✕ never arrives. The sender is stopped.</T></In>
      <In d={23.4}><T x={800} y={800} size={28} color={INK}>changing the list is itself a privileged act</T></In>
    </>
  );
}

/* 7 ------------------------------------------------------ authority */
function Scene7() {
  const meters = [150, 290, 430];
  return (
    <>
      {meters.map((x, i) => (
        <In key={x} d={0.3 + i * 0.3}>
          <Rect x={x} y={260} w={100} h={360} r={14} />
          <T x={x + 50} y={660} size={24} color={DIM}>0</T>
          <T x={x + 50} y={230} size={22} color={DIM}>app</T>
        </In>
      ))}
      <In d={3.5}><T x={290} y={740} size={26} color={INK}>every program starts with none</T></In>
      <In d={6.4}>
        <Line x1={560} y1={400} x2={820} y2={400} d={6.4} dur={1.2} color={ACCENT} w={3} />
        <T x={690} y={370} size={24} color={ACCENT}>“I need more power”</T>
      </In>
      <In d={11.2}>
        <Rect x={820} y={360} w={60} h={80} r={10} stroke={LINE} fill="none" />
        <T x={850} y={412} size={36} color={DIM}>✕</T>
        <T x={850} y={480} size={22} color={DIM}>ignored</T>
      </In>
      <In d={13.1}>
        <Rect x={1120} y={260} w={140} h={360} r={14} stroke={ACCENT} />
        <Rect x={1138} y={278} w={104} h={324} r={8} fill="rgba(157,184,255,.45)" stroke="none" />
        <T x={1190} y={230} size={22} color={ACCENT}>trusted core</T>
        <T x={1190} y={660} size={24} color={ACCENT}>100</T>
      </In>
      <In d={15.5}><T x={1190} y={740} size={26} color={INK}>only the core holds authority</T></In>
      <In d={23.4}>
        <T x={350} y={800} size={24} color={DIM}>a program can only lower its own rank</T>
      </In>
    </>
  );
}

/* 8 ------------------------------------------------------ when things go wrong */
function Scene8() {
  const at = useCue();
  const xs = [190, 460, 730, 1000, 1270];
  return (
    <>
      {xs.map((x, i) => (
        <g key={x} className={i === 2 ? "sc-fault" : "sc-breathe"} style={{ animationDelay: i === 2 ? at(10.6) : `${i * 0.4}s` }}>
          <In d={0.2 + i * 0.2}>
            <Rect x={x} y={330} w={140} h={140} r={18} stroke={i === 2 ? "#fff" : i === 3 ? ACCENT : LINE} />
          </In>
        </g>
      ))}
      <In d={10.8}>
        <circle cx={800} cy={400} r={130} fill="none" stroke={ACCENT} strokeWidth={2} strokeDasharray="10 8" />
        <T x={800} y={595} size={26} color={ACCENT}>classified fault. Contained.</T>
      </In>
      <In d={10.6}><T x={800} y={410} size={52} color="#fff">!</T></In>
      <In d={23.9}>
        <Line x1={1000} y1={400} x2={934} y2={400} d={23.9} w={2} color={DIM} dash="0.02 0.03" />
        <T x={1070} y={305} size={22} color={DIM}>waiting…</T>
      </In>
      <In d={26.6}>
        <T x={1070} y={535} size={24} color={ACCENT}>released with an error</T>
        <Line x1={1070} y1={470} x2={1070} y2={505} d={26.6} color={ACCENT} w={3} />
      </In>
      <In d={16.1}><T x={800} y={760} size={28} color={INK}>the failure stays with the program that caused it</T></In>
      <In d={21.1}><T x={800} y={810} size={24} color={DIM}>neighbours keep running</T></In>
    </>
  );
}

/* 9 ------------------------------------------------------ proof by attack */
function Scene9() {
  const at = useCue();
  const cells = [];
  const cols = 26, rows = 10;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) cells.push([c, r]);
  const found = new Set([37, 91, 140, 188, 223]);
  return (
    <>
      <In d={7.7}><T x={800} y={170} size={22} color={DIM} spacing={4}>EACH PROBE ATTEMPTS ONE VIOLATION AND EXPECTS ONE EXACT RESPONSE</T></In>
      {cells.map(([c, r], k) => (
        <rect
          key={k}
          x={150 + c * 53}
          y={230 + r * 53}
          width={40}
          height={40}
          rx={7}
          fill="none"
          stroke={found.has(k) ? ACCENT : LINE}
          strokeWidth={found.has(k) ? 2.5 : 1.5}
          className="sc-probe"
          style={{ animationDelay: at(8.2 + (k % cols) * 0.06 + Math.floor(k / cols) * 0.22), ["--lit" as string]: found.has(k) ? "rgba(157,184,255,.7)" : "rgba(255,255,255,.3)" }}
        />
      ))}
      <In d={21.4}><T x={800} y={810} size={28} color={ACCENT}>real flaws found, and fixed</T></In>
      <In d={28.1}><T x={800} y={858} size={24} color={DIM}>tested, not proven</T></In>
    </>
  );
}

/* 10 ----------------------------------------------------- ordinary desktop */
function Scene10() {
  const wins = [
    { x: 200, y: 200, w: 380, h: 300, label: "Terminal" },
    { x: 620, y: 180, w: 400, h: 340, label: "Editor" },
    { x: 1060, y: 220, w: 340, h: 280, label: "Browser" },
  ];
  return (
    <>
      <In d={0.2}>
        <Rect x={150} y={130} w={1300} h={640} r={22} fill="none" stroke={FAINT} />
        <Rect x={150} y={724} w={1300} h={46} r={10} stroke={FAINT} fill="rgba(255,255,255,.05)" />
        <circle cx={185} cy={747} r={11} fill="none" stroke={LINE} />
      </In>
      {wins.map((w, i) => (
        <In key={w.label} d={8.1 + i * 0.7}>
          <rect x={w.x - 14} y={w.y - 14} width={w.w + 28} height={w.h + 28} rx={22} fill="none" stroke={ACCENT} strokeWidth={1.5} strokeDasharray="8 6" className="sc-breathe" style={{ animationDelay: `${i * 0.7}s` }} />
          <Rect x={w.x} y={w.y} w={w.w} h={w.h} r={14} />
          <Rect x={w.x} y={w.y} w={w.w} h={42} r={14} fill="rgba(255,255,255,.07)" stroke="none" />
          <T x={w.x + 20} y={w.y + 29} anchor="start" size={22}>{w.label}</T>
          {[0, 1, 2, 3].map((k) => <Line key={k} x1={w.x + 24} y1={w.y + 86 + k * 36} x2={w.x + w.w - 24 - (k % 2) * 90} y2={w.y + 86 + k * 36} d={8.9 + i * 0.7 + k * 0.15} w={3} color={FAINT} />)}
        </In>
      ))}
      <In d={14.5}><T x={800} y={600} size={26} color={INK}>each runs in its own private world</T></In>
      <In d={18.2}>
        <Line x1={800} y1={640} x2={800} y2={690} d={18.2} color={ACCENT} w={3} />
        <T x={800} y={820} size={24} color={DIM}>they reach screen, files and network only by asking the services that own them</T>
      </In>
      <In d={30.1}>
        <rect x={1080} y={282} width={300} height={196} rx={10} fill="none" stroke={ACCENT} strokeWidth={1.5} strokeDasharray="6 5" />
        <T x={1230} y={470} size={18} color={ACCENT}>page scripts stay inside</T>
      </In>
    </>
  );
}

/* 11 ----------------------------------------------------- foundation */
function Scene11() {
  const rows = [
    { y: 150, label: "Applications", sub: "private worlds", accent: false, dash: false, d: 4.0 },
    { y: 285, label: "Elara OS", sub: "services that own one thing each", accent: false, dash: false, d: 2.6 },
    { y: 420, label: "EPA virtual machine", sub: "enforces the rules today", accent: true, dash: false, d: 1.2 },
    { y: 555, label: "Elara silicon", sub: "being designed to carry the same principles", accent: true, dash: true, d: 8.2 },
  ];
  return (
    <>
      {rows.map((r) => (
        <In key={r.label} d={r.d}>
          <Rect x={300} y={r.y} w={1000} h={115} r={18} stroke={r.accent ? ACCENT : LINE} dash={r.dash ? "10 8" : undefined} sw={r.accent ? 3 : 2} fill={r.accent ? "rgba(157,184,255,.07)" : FILL} />
          <T x={350} y={r.y + 52} anchor="start" size={40} weight={600}>{r.label}</T>
          <T x={350} y={r.y + 90} anchor="start" size={26} color={DIM}>{r.sub}</T>
        </In>
      ))}
      <In d={22.0}><T x={800} y={770} size={32} color={INK}>nothing is shared unless it is given</T></In>
      <In d={32.5}>
        <T x={800} y={830} size={36} weight={600} color="#fff">security as part of the foundation</T>
      </In>
    </>
  );
}

const SCENES: Record<number, () => ReactNode> = {
  1: Scene1, 2: Scene2, 3: Scene3, 4: Scene4, 5: Scene5, 6: Scene6, 7: Scene7, 8: Scene8, 9: Scene9, 10: Scene10, 11: Scene11,
};

export function Scene({ n, lang = "en", warp }: { n: number; lang?: Lang; warp: Warp }) {
  const S = SCENES[n];
  return (
    <SceneCtx.Provider value={{ lang, warp }}>
      <svg viewBox="0 0 1600 900" className="show-svg" role="img" aria-hidden="true" fontFamily="Inter, ui-sans-serif, system-ui, sans-serif">
        {S ? <S /> : null}
      </svg>
    </SceneCtx.Provider>
  );
}

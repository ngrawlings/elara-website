import { useContext, type ReactNode } from "react";
import type { Lang } from "@/i18n/config";
import { pitchSlides, pitchSlidesDe, pitchSlidesEs } from "@/content/slideshow/pitch-1";
import { Adapter, Chip as HwChip, Core, Cross, Flow, Globe, Lock, Tick } from "./HardwareScenes";
import { Computer, Mainframe, Mark, Status, TagRow, Thin } from "./InvestorScenes";
import { ACCENT, DIM, FAINT, FILL, INK, LINE, In, Line, Rect, SceneCtx, T, useCue, type Warp } from "./Scenes";

/*
 * Scenes for "The Four-Minute Pitch": the Elara computer and its security first, the future chip
 * briefly, then the open opportunity (Elara Computers). Same stage and palette as the other shows
 * (1600 x 900, black, silver-white, one blue accent); the drawing vocabulary is borrowed from the
 * security, hardware and investor shows. Cues come from the sentence starts of the narration:
 * s[i] is when sentence i of the slide begins, so a new recording only needs new timings.
 */

const starts = (n: number) => pitchSlides[n - 1]?.at ?? [];
const length = (n: number) => pitchSlides[n - 1]?.seconds ?? 0;
/** k-th of `count` beats spread across sentence i (for lists read inside one sentence). */
const beat = (n: number, i: number, k: number, count: number) => {
  const s = starts(n);
  const a = s[i] ?? 0;
  const b = s[i + 1] ?? length(n) - 1;
  return a + ((b - a) * (k + 0.4)) / (count + 0.6);
};

function Headline({ n }: { n: number }) {
  const { lang } = useContext(SceneCtx);
  const line = { en: pitchSlides, es: pitchSlidesEs, de: pitchSlidesDe }[lang][n - 1]?.headline ?? "";
  return (
    <In d={0.1} dur={1.2}>
      <text x={800} y={118} textAnchor="middle" fill={INK} fontSize={line.length > 62 ? 30 : 36} fontWeight={500}>{line}</text>
    </In>
  );
}

/** Fades a group out at a cue. */
function Out({ d, children, dur = 1 }: { d: number; children: ReactNode; dur?: number }) {
  const at = useCue();
  return <g className="sc-out" style={{ animationDelay: at(d), animationDuration: `${dur}s` }}>{children}</g>;
}

/** A program's private world: a ring with a core square. */
function World({ x, y, r = 70, hi = false, label }: { x: number; y: number; r?: number; hi?: boolean; label?: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r * 1.3} fill="none" stroke={FAINT} strokeWidth={2} />
      <circle cx={x} cy={y} r={r} fill={FILL} stroke={hi ? ACCENT : LINE} strokeWidth={hi ? 3 : 2} />
      <rect x={x - r * 0.36} y={y - r * 0.36} width={r * 0.72} height={r * 0.72} rx={6} fill="none" stroke={hi ? ACCENT : LINE} strokeWidth={2} />
      {label ? <T x={x} y={y + r * 1.3 + 34} size={19} color={DIM} spacing={3}>{label}</T> : null}
    </g>
  );
}

/** A ticket: a small card with a notch and a generation number. */
function Ticket({ x, y, label, color = INK }: { x: number; y: number; label: string; color?: string }) {
  return (
    <g>
      <path d={`M${x - 80} ${y - 30} h160 v20 a10 10 0 0 0 0 20 v20 h-160 v-20 a10 10 0 0 0 0 -20 z`} fill={FILL} stroke={color} strokeWidth={2.5} />
      <T x={x} y={y + 8} size={19} color={color}>{label}</T>
    </g>
  );
}

/** An envelope (a message). */
function Envelope({ x, y, color = LINE }: { x: number; y: number; color?: string }) {
  return (
    <g fill="none" stroke={color} strokeWidth={2.5} strokeLinejoin="round">
      <rect x={x - 46} y={y - 30} width={92} height={60} rx={6} fill={FILL} />
      <path d={`M${x - 46} ${y - 30} L${x} ${y + 6} L${x + 46} ${y - 30}`} />
    </g>
  );
}

/** A handheld device with app tiles. */
function Handheld({ x, y }: { x: number; y: number }) {
  const tiles = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) tiles.push(<rect key={`${r}${c}`} x={x - 54 + c * 40} y={y - 96 + r * 44} width={28} height={28} rx={7} fill={r === 0 && c === 0 ? ACCENT : FAINT} />);
  return (
    <g>
      <rect x={x - 80} y={y - 150} width={160} height={300} rx={26} fill={FILL} stroke={LINE} strokeWidth={2.5} />
      <path d={`M${x - 60} ${y - 124} h120`} stroke={FAINT} strokeWidth={2} />
      {tiles}
      <path d={`M${x - 40} ${y + 118} h80`} stroke={DIM} strokeWidth={3} strokeLinecap="round" />
    </g>
  );
}

/** A desktop screen with windows. */
function Desktop({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x - 300} y={y - 180} width={600} height={360} rx={18} fill={FILL} stroke={LINE} strokeWidth={2.5} />
      <path d={`M${x} ${y + 180} v40 M${x - 90} ${y + 222} h180`} stroke={LINE} strokeWidth={2.5} strokeLinecap="round" />
      <path d={`M${x - 300} ${y + 150} h600`} stroke={FAINT} strokeWidth={2} />
    </g>
  );
}

/* ---------------------------------------------------------------- scenes */

/* 1 one flaw away: rooms in one shared machine, walls added, a flaw runs through them all */
function Scene1() {
  const s = starts(1);
  const at = useCue();
  const xs = [250, 470, 690, 910, 1130];
  return (
    <>
      <Headline n={1} />
      <In d={s[0]}>
        <Rect x={190} y={210} w={1220} h={470} r={28} fill="none" stroke={LINE} />
        <T x={220} y={256} anchor="start" size={20} color={DIM} spacing={4}>ONE SHARED MACHINE</T>
      </In>
      {xs.map((x, i) => (
        <In key={x} d={s[1] + i * 0.25}>
          <Rect x={x} y={320} w={170} h={240} r={16} />
        </In>
      ))}
      {[1, 2, 3, 4].map((i) => (
        <Line key={i} x1={xs[i] - 25} y1={225} x2={xs[i] - 25} y2={665} d={beat(1, 1, i - 1, 4)} w={5} color={ACCENT} />
      ))}
      <In d={beat(1, 1, 3, 4) + 0.6}><T x={800} y={740} size={24} color={DIM}>security added afterwards</T></In>
      <circle cx={335} cy={440} r={9} fill="#fff" className="sc-in" style={{ animationDelay: at(s[2]) }} />
      <path d="M335 440 L1215 440" pathLength={1} className="sc-draw sc-flaw" style={{ animationDelay: at(s[2] + 0.4), animationDuration: "3s" }} stroke="#ffffff" strokeWidth={4} fill="none" strokeLinecap="round" />
      <In d={s[2] + 3.2}><T x={800} y={790} size={26} color={INK}>one flaw, a path to everything</T></In>
    </>
  );
}

/* 2 a different machine: private worlds */
function Scene2() {
  const s = starts(2);
  const xs = [300, 550, 800, 1050, 1300];
  return (
    <>
      <Headline n={2} />
      {xs.map((x, i) => (
        <In key={x} d={s[1] + i * 0.35} dur={1.1}>
          <World x={x} y={400} r={78} hi={i === 2} />
        </In>
      ))}
      {[["memory", 620], ["state", 800], ["identity", 980]].map(([t, x], i) => (
        <In key={t as string} d={beat(2, 2, i, 3)}>
          <Line x1={x as number} y1={600} x2={800} y2={505} d={beat(2, 2, i, 3)} w={1.5} color={ACCENT} />
          <T x={x as number} y={640} size={28} color={INK}>{t as string}</T>
        </In>
      ))}
      <In d={s[3]}>
        <path d="M570 300 C620 225 720 225 770 300" stroke={DIM} strokeWidth={2.5} fill="none" strokeDasharray="8 8" />
        <Cross x={670} y={244} r={14} />
      </In>
      <In d={s[3] + 1}><T x={800} y={750} size={26} color={DIM}>no instruction reaches into another world</T></In>
    </>
  );
}

/* 3 tickets, not addresses: a valid ticket reaches its object, forged and old ones are refused, handover */
function Scene3() {
  const s = starts(3);
  return (
    <>
      <Headline n={3} />
      <In d={s[1]}>
        <World x={260} y={420} r={70} hi label="PROGRAM" />
        <Ticket x={520} y={330} label="ticket · gen 7" color={ACCENT} />
        <Rect x={760} y={290} w={150} h={80} r={14} stroke={ACCENT} />
        <T x={835} y={337} size={19} color={ACCENT}>object</T>
      </In>
      <Line x1={605} y1={330} x2={755} y2={330} d={s[1] + 1} color={ACCENT} w={3} />
      <In d={s[2]}>
        <Ticket x={520} y={450} label="forged" color={DIM} />
        <Cross x={650} y={450} r={13} />
      </In>
      <In d={s[2] + 1.4}>
        <Ticket x={520} y={560} label="old · gen 6" color={DIM} />
        <Cross x={650} y={560} r={13} />
      </In>
      <In d={s[3]}>
        <T x={1220} y={250} size={18} color={DIM} spacing={3}>ONE OWNER</T>
        <World x={1080} y={420} r={56} label="GIVER" />
        <World x={1360} y={420} r={56} hi label="RECEIVER" />
      </In>
      <In d={s[3] + 1.2}>
        <Out d={s[3] + 2.6}><Rect x={1050} y={300} w={60} h={34} r={8} stroke={ACCENT} /></Out>
      </In>
      <Line x1={1110} y1={317} x2={1320} y2={317} d={s[3] + 1.8} color={ACCENT} w={2.5} />
      <In d={s[3] + 2.6}><Rect x={1330} y={300} w={60} h={34} r={8} stroke={ACCENT} /></In>
      <In d={s[3] + 3.2}><T x={1220} y={600} size={22} color={INK}>handed over, not copied</T></In>
    </>
  );
}

/* 4 the machine signs every message; the guest list; no self-promotion */
function Scene4() {
  const s = starts(4);
  return (
    <>
      <Headline n={4} />
      <In d={s[0]}>
        <World x={260} y={360} r={64} label="SENDER" />
        <World x={1340} y={360} r={64} hi label="SERVICE" />
      </In>
      <Line x1={360} y1={360} x2={1240} y2={360} d={s[0] + 0.8} color={FAINT} w={2} />
      <In d={s[0] + 1.6}>
        <Envelope x={800} y={360} color={INK} />
        <rect x={730} y={404} width={140} height={30} rx={15} fill="rgba(157,184,255,.12)" stroke={ACCENT} strokeWidth={1.6} />
        <T x={800} y={425} size={16} color={ACCENT}>from: SENDER</T>
        <T x={800} y={470} size={17} color={DIM}>written by the machine</T>
      </In>
      <In d={s[1]}>
        <Rect x={1450} y={250} w={130} h={170} r={12} stroke={LINE} />
        <T x={1515} y={282} size={15} color={DIM} spacing={2}>GUEST LIST</T>
        {[0, 1, 2].map((i) => <path key={i} d={`M1472 ${310 + i * 30} h86`} stroke={i === 0 ? ACCENT : FAINT} strokeWidth={3} strokeLinecap="round" />)}
      </In>
      <In d={s[2]}>
        <Rect x={480} y={570} w={640} h={150} r={20} stroke={LINE} />
        <T x={800} y={622} size={18} color={DIM} spacing={4}>AUTHORITY</T>
      </In>
      <In d={s[3]}>
        <T x={640} y={680} size={26} color={INK}>starts at none</T>
        <path d="M940 690 V640 M922 658 L940 640 L958 658" stroke={DIM} strokeWidth={3} fill="none" strokeLinecap="round" />
        <Cross x={990} y={662} r={12} />
      </In>
    </>
  );
}

/* 5 contain, then prove: one program stops, neighbours keep running; self-attack probes */
function Scene5() {
  const s = starts(5);
  const xs = [300, 550, 800, 1050, 1300];
  return (
    <>
      <Headline n={5} />
      {xs.map((x, i) => (
        <In key={x} d={s[0] + i * 0.15}>
          <World x={x} y={330} r={58} hi={i === 2} />
        </In>
      ))}
      <In d={s[0] + 1.5}>
        <Cross x={800} y={330} r={18} color="#ffffff" />
        <T x={800} y={455} size={19} color={INK}>stopped · recorded</T>
      </In>
      {xs.filter((_, i) => i !== 2).map((x, i) => (
        <In key={x} d={s[1] + 0.6 + i * 0.3}><Tick x={x} y={250} r={12} /></In>
      ))}
      <In d={s[2]}>
        <Rect x={360} y={540} w={880} h={170} r={22} stroke={LINE} />
        <T x={800} y={590} size={18} color={DIM} spacing={4}>ELARA ATTACKS ITSELF</T>
      </In>
      {Array.from({ length: 24 }, (_, i) => (
        <In key={i} d={beat(5, 2, i, 24)} dur={0.4}>
          <circle cx={420 + i * 33} cy={640} r={8} fill={ACCENT} />
        </In>
      ))}
      <In d={beat(5, 2, 23, 24) + 0.5}><T x={800} y={688} size={20} color={INK}>hundreds of probes · one exact refusal each</T></In>
      <In d={s[3]}><T x={800} y={790} size={28} color={ACCENT}>tested, not proven</T></In>
    </>
  );
}

/* 6 trust at a physical boundary: the core, no direct internet, the adapter, physical disconnect */
function Scene6() {
  const s = starts(6);
  return (
    <>
      <Headline n={6} />
      <In d={s[0]}><Core x={330} y={430} r={60} /></In>
      <In d={s[1]}>
        <Globe x={1290} y={430} r={70} />
        <T x={1290} y={545} size={18} color={DIM} spacing={3}>INTERNET</T>
        <path d="M420 300 C700 200 1000 200 1230 340" stroke={DIM} strokeWidth={2.5} fill="none" strokeDasharray="10 10" />
        <Cross x={830} y={228} r={14} />
        <T x={830} y={190} size={18} color={DIM}>no direct path</T>
      </In>
      <In d={s[2]}>
        <Adapter x={830} y={430} />
        <path d="M410 430 H750" stroke={ACCENT} strokeWidth={6} fill="none" opacity={0.25} />
        <Flow d="M410 430 H750" kind="packets" dur={2.2} />
        <Lock x={580} y={392} s={0.8} color={ACCENT} />
        <T x={580} y={490} size={17} color={DIM}>encrypted tunnel</T>
        <path d="M920 430 H1210" stroke={LINE} strokeWidth={2.5} fill="none" />
      </In>
      <In d={beat(6, 2, 1, 3)}><T x={830} y={610} size={19} color={INK}>paired by the user</T></In>
      <In d={s[3]} dur={0.5}>
        {/* the link from the adapter to the internet breaks: a gap with two plug ends */}
        <rect x={1020} y={414} width={90} height={32} fill="#000" />
        <path d="M1020 418 v24 M1110 418 v24" stroke={ACCENT} strokeWidth={4} strokeLinecap="round" />
        <path d="M1030 424 h12 M1030 436 h12" stroke={ACCENT} strokeWidth={3} strokeLinecap="round" />
      </In>
      <In d={s[3] + 0.6}><T x={1065} y={500} size={20} color={ACCENT}>unplugged</T></In>
      <In d={s[3] + 1.2}><T x={800} y={720} size={26} color={ACCENT}>the user can disconnect it, physically</T></In>
    </>
  );
}

/* 7 an ordinary way to work: desktop and handheld */
function Scene7() {
  const s = starts(7);
  const wins: [number, number, number, number, string][] = [
    [340, 260, 300, 170, "files"], [520, 330, 330, 190, "browser"], [370, 470, 260, 120, "terminal"],
  ];
  return (
    <>
      <Headline n={7} />
      <In d={s[0]}><Desktop x={600} y={420} /></In>
      {wins.map(([x, y, w, h, t], i) => (
        <In key={t} d={beat(7, 1, i, 3)}>
          <Rect x={x} y={y} w={w} h={h} r={10} stroke={i === 1 ? ACCENT : LINE} fill="rgba(5,7,13,.92)" />
          <path d={`M${x} ${y + 26} h${w}`} stroke={FAINT} strokeWidth={2} />
          <T x={x + w / 2} y={y + h / 2 + 18} size={20} color={i === 1 ? ACCENT : INK}>{t}</T>
        </In>
      ))}
      <In d={s[2]}><Handheld x={1230} y={420} /></In>
      <In d={s[2] + 1.2}><T x={920} y={735} size={24} color={DIM}>the same apps, on the desk and in the hand</T></In>
    </>
  );
}

/* 8 the business: Elara Computers */
function Scene8() {
  const s = starts(8);
  return (
    <>
      <Headline n={8} />
      <In d={s[0]}>
        <Computer x={300} y={290} s={0.9} stroke={ACCENT} />
        <T x={300} y={400} size={20} spacing={4} weight={600} color={ACCENT}>ELARA COMPUTERS</T>
      </In>
      <TagRow y={210} items={["secure desktops", "workstations", "enterprise mainframes"]} ds={[beat(8, 1, 0, 3), beat(8, 1, 1, 3), beat(8, 1, 2, 3)]} />
      <In d={s[2]}><Mainframe x={1010} y={400} /></In>
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <Line x1={1085} y1={340 + i * 60} x2={1300} y2={300 + i * 100} d={s[2] + 0.6 + i * 0.3} color={FAINT} w={2} />
          <In d={s[2] + 0.9 + i * 0.3}><Thin x={1350} y={300 + i * 100} /></In>
        </g>
      ))}
      <In d={s[2] + 2}><T x={1350} y={600} size={17} color={DIM}>existing PCs as thin clients</T></In>
      <In d={s[3]}>
        <T x={300} y={540} size={17} color={DIM} spacing={3}>BUILT TO ORDER</T>
        <rect x={130} y={565} width={204} height={44} rx={8} fill="rgba(157,184,255,.18)" stroke={ACCENT} strokeWidth={2} />
        <rect x={334} y={565} width={136} height={44} rx={8} fill={FILL} stroke={LINE} strokeWidth={2} />
        <T x={232} y={594} size={18} color={INK}>60% order</T>
        <T x={402} y={594} size={18} color={INK}>40% dispatch</T>
      </In>
      <In d={s[4]}>
        <HwChip x={1010} y={700} s={80} pins={5} />
        <T x={1090} y={706} anchor="start" size={22} color={INK}>established processors, available today</T>
      </In>
    </>
  );
}

/* 9 looking ahead: plans to propose a chip for native Elara Parallel Assembly execution */
function Scene9() {
  const s = starts(9);
  return (
    <>
      <Headline n={9} />
      <In d={s[0]} dur={1.4}>
        <circle cx={800} cy={440} r={190} fill="rgba(157,184,255,.06)" className="sc-breathe" />
        <HwChip x={800} y={440} s={220} pins={7} stroke={ACCENT} />
        <T x={800} y={432} size={22} spacing={4} weight={600} color={ACCENT}>EPA</T>
        <T x={800} y={526} size={15} color={DIM}>native execution</T>
      </In>
      <In d={beat(9, 0, 2, 3)}><T x={800} y={700} size={24} color={DIM}>future plans</T></In>
    </>
  );
}

/* 10 join Elara Computers */
function Scene10() {
  const s = starts(10);
  return (
    <>
      <In d={s[0]}><T x={800} y={190} size={30} color={INK}>Elara does not simply add security to computing.</T></In>
      <In d={s[1]}><T x={800} y={242} size={30} color={ACCENT}>It is designed to make it the foundation.</T></In>
      <In d={s[2]}><Mark x={800} y={370} r={44} /></In>
      <In d={s[2] + 1}><T x={800} y={475} size={22} spacing={6} color={INK}>ELARA COMPUTERS</T></In>
      <In d={s[3]}>
        <Status x={800} y={550} open>EXPRESS YOUR INTEREST</Status>
        <T x={800} y={622} size={26} spacing={1} weight={600} color={ACCENT}>info@elaracore.eu</T>
      </In>
      <In d={s[3] + 0.5}>
        <T x={800} y={690} size={14} color={DIM}>This information is provided for preliminary commercial discussion and does not constitute a formal offer of securities.</T>
        <T x={800} y={712} size={14} color={DIM}>Any investment or partnership is subject to due diligence, definitive agreements and applicable regulatory requirements.</T>
      </In>
    </>
  );
}

const SCENES: Record<number, () => ReactNode> = {
  1: Scene1, 2: Scene2, 3: Scene3, 4: Scene4, 5: Scene5, 6: Scene6, 7: Scene7, 8: Scene8, 9: Scene9, 10: Scene10,
};

export function PitchScene({ n, lang = "en", warp }: { n: number; lang?: Lang; warp: Warp }) {
  const S = SCENES[n];
  return (
    <SceneCtx.Provider value={{ lang, warp, dict: {} }}>
      <svg viewBox="0 0 1600 900" className="show-svg" role="img" aria-hidden="true" fontFamily="Inter, ui-sans-serif, system-ui, sans-serif">
        {S ? <S /> : null}
      </svg>
    </SceneCtx.Provider>
  );
}

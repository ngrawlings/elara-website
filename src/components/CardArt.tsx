import type { CSSProperties } from "react";

/*
 * Decorative graphics for the six home-page cards. Pure SVG + CSS (see "Card art" in globals.css),
 * no script: every animation has a still state that reads fine, and reduced motion turns them off.
 * Each is drawn on a 320 x 130 stage. Travelling dots are short dashes on a path of length 100.
 */

const d = (s: number): CSSProperties => ({ ["--d" as string]: `${s}s` });

function Pulse({ path, delay = 0, dur = 2.6, cls = "" }: { path: string; delay?: number; dur?: number; cls?: string }) {
  return (
    <>
      <path d={path} className="ca-line" fill="none" />
      <path d={path} pathLength={100} className={`ca-dot ${cls}`} fill="none" style={{ animationDelay: `${delay}s`, animationDuration: `${dur}s` }} />
    </>
  );
}

function Stage({ children, label }: { children: React.ReactNode; label?: string }) {
  return (
    <div className="card-art" aria-hidden="true" data-art={label}>
      <svg viewBox="0 0 320 130" preserveAspectRatio="xMidYMid meet">{children}</svg>
    </div>
  );
}

/** 01 Massively parallel: many small workers, each busy on its own, none connected. */
export function ParallelArt() {
  const cells = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 8; c++) {
      const i = r * 8 + c;
      const x = 14 + c * 38;
      const y = 14 + r * 38;
      cells.push(
        <g key={i}>
          <rect x={x} y={y} width={26} height={26} rx={7} className="ca-cell" />
          <rect x={x} y={y} width={26} height={26} rx={7} className={i % 3 === 0 ? "ca-busy ca-busy--b" : "ca-busy"} style={d(((i * 7 + 3) % 11) * 0.34)} />
          <circle cx={x + 13} cy={y + 13} r={2.4} className="ca-core" />
        </g>,
      );
    }
  }
  return <Stage label="parallel">{cells}</Stage>;
}

/** 02 Memory safety: three owned regions; a stray access hits the boundary and is refused. */
export function MemoryArt() {
  const regions = [12, 118, 224];
  return (
    <Stage label="memory">
      {regions.map((x, k) => (
        <g key={x}>
          <rect x={x} y={22} width={84} height={86} rx={12} className="ca-region" />
          {[0, 1, 2].map((c) =>
            [0, 1].map((r) => <rect key={`${c}${r}`} x={x + 10 + c * 24} y={36 + r * 32} width={18} height={22} rx={4} className={k === 2 && c === 0 && r === 0 ? "ca-block ca-block--on" : "ca-block"} />),
          )}
        </g>
      ))}
      {/* the stray access: leaves region 1, stops at the wall of region 2 */}
      <circle cx={40} cy={65} r={5} className="ca-shot" />
      <g className="ca-refuse" transform="translate(118 65)">
        <circle r={9} className="ca-ring" />
        <path d="M-4 -4 L4 4 M4 -4 L-4 4" className="ca-x" />
      </g>
      <rect x={118} y={22} width={84} height={86} rx={12} className="ca-region ca-region--flash" />
      {/* a legitimate access inside region 3 */}
      <circle cx={243} cy={47} r={4.5} className="ca-inside" />
    </Stage>
  );
}

/** 03 System intelligence: events in, one resident process at the centre, actions out. */
export function IntelligenceArt() {
  const inP = ["M10 22 C70 22 102 65 136 65", "M10 65 L136 65", "M10 108 C70 108 102 65 136 65"];
  const outP = ["M184 65 C218 65 250 22 296 22", "M184 65 L296 65", "M184 65 C218 65 250 108 296 108"];
  return (
    <Stage label="intelligence">
      {inP.map((p, i) => <Pulse key={p} path={p} delay={i * 0.8} />)}
      {outP.map((p, i) => <Pulse key={p} path={p} delay={1.3 + i * 0.8} cls="ca-dot--b" />)}
      {[22, 65, 108].map((y) => <rect key={y} x={296} y={y - 8} width={16} height={16} rx={4} className="ca-node" />)}
      {[22, 65, 108].map((y) => <circle key={y} cx={8} cy={y} r={3} className="ca-src" />)}
      <circle cx={160} cy={65} r={34} className="ca-orbit" />
      <circle cx={160} cy={65} r={22} className="ca-halo" />
      <circle cx={160} cy={65} r={22} className="ca-ringbig" />
      <circle cx={160} cy={65} r={9} className="ca-heart" />
    </Stage>
  );
}

/** Roadmap, current: the virtual platform as three stacked layers, running. */
export function PlatformArt() {
  const plate = (y: number, cls: string, delay: number) => (
    <g className={`ca-float ${cls}`} style={d(delay)}>
      <path d={`M54 ${y} L160 ${y - 30} L266 ${y} L160 ${y + 30} Z`} className="ca-plate" />
      <path d={`M54 ${y} L54 ${y + 9} L160 ${y + 39} L266 ${y + 9} L266 ${y}`} className="ca-edge" fill="none" />
      <path d={`M160 ${y + 30} L160 ${y + 39}`} className="ca-edge" />
    </g>
  );
  const prog = (cx: number, cy: number, i: number) => (
    <path key={i} d={`M${cx} ${cy - 7} L${cx + 13} ${cy} L${cx} ${cy + 7} L${cx - 13} ${cy} Z`} className="ca-prog" style={d(i * 0.55)} />
  );
  return (
    <Stage label="platform">
      {plate(92, "", 0)}
      {plate(66, "", 0.4)}
      {plate(40, "ca-top", 0.8)}
      <g className="ca-float" style={d(0.8)}>
        {[prog(120, 40, 0), prog(160, 28, 1), prog(200, 40, 2), prog(160, 52, 3)]}
      </g>
    </Stage>
  );
}

/** Roadmap, next: an FPGA fabric of tiles and routing, with a signal finding its way through. */
export function FpgaArt() {
  const tiles = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 5; c++) {
      const i = r * 5 + c;
      const x = 35 + c * 54;
      const y = 10 + r * 44;
      tiles.push(<rect key={i} x={x} y={y} width={34} height={28} rx={6} className="ca-tile" />);
      tiles.push(<rect key={`f${i}`} x={x + 8} y={y + 7} width={18} height={14} rx={3} className="ca-lut" style={d(((i * 5 + 2) % 9) * 0.45)} />);
    }
  }
  const route = "M69 24 L95 24 L95 68 L149 68 L149 112 L203 112 L203 68 L257 68 L257 24 L283 24";
  return (
    <Stage label="fpga">
      {[24, 68, 112].map((y) => <path key={y} d={`M22 ${y} L298 ${y}`} className="ca-chan" />)}
      {[95, 149, 203, 257].map((x) => <path key={x} d={`M${x} 6 L${x} 124`} className="ca-chan" />)}
      {tiles}
      <Pulse path={route} dur={3.2} cls="ca-dot--long" />
    </Stage>
  );
}

/** Roadmap, target: the Genesis chip. Dashed, because it is drawn, not built. */
export function SiliconArt() {
  const pins = [];
  for (let i = 0; i < 5; i++) {
    const p = 130 + i * 15;
    pins.push(<path key={`t${i}`} d={`M${p} 7 L${p} 17`} className="ca-pin" />, <path key={`b${i}`} d={`M${p} 113 L${p} 123`} className="ca-pin" />);
    const q = 33 + i * 15;
    pins.push(<path key={`l${i}`} d={`M115 ${q + 14} L105 ${q + 14}`} className="ca-pin" />, <path key={`r${i}`} d={`M205 ${q + 14} L215 ${q + 14}`} className="ca-pin" />);
  }
  const cores = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) cores.push(<rect key={`${r}${c}`} x={128 + c * 22} y={40 + r * 22} width={16} height={16} rx={4} className="ca-chipcore" style={d((r + c) * 0.45)} />);
  return (
    <Stage label="silicon">
      <path d="M40 65 L105 65 M215 65 L280 65" className="ca-ghost" />
      <rect x={115} y={17} width={90} height={96} rx={10} className="ca-die" />
      {pins}
      {cores}
    </Stage>
  );
}

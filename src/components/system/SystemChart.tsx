"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { lp, type Lang } from "@/i18n/config";
import { systemCopy } from "./copy";

export type ChartNode = { id: string; title: string; summary: string; group: string; status: string; kernel?: string; accepts: string[] };
export type ChartGroup = { id: string; title: string; intro: string };
export type ChartEdge = { from: string; to: string; types: string[]; lib?: boolean };
export type ChartFlow = { id: string; title: string; summary: string; steps: { from: string; to: string; type: string; text: string }[] };
type Props = { lang: Lang; nodes: ChartNode[]; groups: ChartGroup[]; edges: ChartEdge[]; flows: ChartFlow[] };

/** The chart's rows, top (what people use) to bottom (what everything runs on). */
const ROWS = [["apps", "packages", "commands"], ["session", "services"], ["core"], ["devices", "storage", "network"], ["libraries", "foundation"]];
/** Almost every program reports faults and logs to these, so they are left out of the lines between groups. */
const PLUMBING = new Set(["os-entry", "os-system-logger"]);
/** Neighbours named in the panel; the part's own page lists them all. */
const DOCK_MAX = 16;
const PATH = "/elara-os/developer/system";

type Line = { key: string; d: string; cls: string; n?: number; x?: number; y?: number };
type Box = { l: number; t: number; r: number; b: number; cx: number; cy: number };

/** A curve from the edge of one box to the edge of another, leaving on the side that faces it. */
function curve(a: Box, b: Box): { d: string; x: number; y: number } {
  let p: number[];
  if (b.t >= a.b - 2 || a.t >= b.b - 2) {
    const down = b.t >= a.b - 2;
    const y1 = down ? a.b : a.t;
    const y2 = down ? b.t : b.b;
    const k = Math.max(14, Math.abs(y2 - y1) * 0.45) * (down ? 1 : -1);
    p = [a.cx, y1, a.cx, y1 + k, b.cx, y2 - k, b.cx, y2];
  } else {
    const right = b.cx >= a.cx;
    const x1 = right ? a.r : a.l;
    const x2 = right ? b.l : b.r;
    const k = Math.max(14, Math.abs(x2 - x1) * 0.45) * (right ? 1 : -1);
    p = [x1, a.cy, x1 + k, a.cy, x2 - k, b.cy, x2, b.cy];
  }
  const mid = (i: number) => (p[i] + 3 * p[i + 2] + 3 * p[i + 4] + p[i + 6]) / 8;
  return { d: `M${p[0]} ${p[1]}C${p[2]} ${p[3]} ${p[4]} ${p[5]} ${p[6]} ${p[7]}`, x: mid(0), y: mid(1) };
}

export function SystemChart({ lang, nodes, groups, edges, flows }: Props) {
  const t = systemCopy[lang];
  const root = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [flowId, setFlowId] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const [query, setQuery] = useState("");
  const [lines, setLines] = useState<Line[]>([]);
  const [size, setSize] = useState({ w: 0, h: 0 });

  const byId = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);
  const flow = flows.find((f) => f.id === flowId) ?? null;
  const focus = flow ? null : hovered ?? selected;

  const groupEdges = useMemo(() => {
    const count = new Map<string, number>();
    for (const e of edges) {
      if (e.lib || PLUMBING.has(e.to)) continue;
      const a = byId.get(e.from)?.group;
      const b = byId.get(e.to)?.group;
      if (a && b && a !== b) count.set(`${a}>${b}`, (count.get(`${a}>${b}`) ?? 0) + 1);
    }
    return [...count].map(([k, n]) => ({ from: k.split(">")[0], to: k.split(">")[1], n }));
  }, [edges, byId]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    return new Set(nodes.filter((n) => [n.id, n.title, n.summary, n.kernel ?? "", ...n.accepts].some((s) => s.toLowerCase().includes(q))).map((n) => n.id));
  }, [query, nodes]);

  /** Parts that stay bright: the focused part and its neighbours, or the parts of the current flow. */
  const lit = useMemo(() => {
    if (flow) return new Set(flow.steps.flatMap((s) => [s.from, s.to]));
    if (focus) return new Set([focus, ...edges.filter((e) => e.from === focus || e.to === focus).flatMap((e) => [e.from, e.to])]);
    return matches;
  }, [flow, focus, edges, matches]);

  const draw = useCallback(() => {
    const el = root.current;
    if (!el) return;
    const o = el.getBoundingClientRect();
    const box = (sel: string): Box | null => {
      const r = el.querySelector(sel)?.getBoundingClientRect();
      return r ? { l: r.left - o.left, t: r.top - o.top, r: r.right - o.left, b: r.bottom - o.top, cx: (r.left + r.right) / 2 - o.left, cy: (r.top + r.bottom) / 2 - o.top } : null;
    };
    const out: Line[] = [];
    const add = (key: string, from: string, to: string, cls: string, n?: number) => {
      const a = box(from);
      const b = box(to);
      if (a && b) out.push({ key, cls, n, ...curve(a, b) });
    };
    const nodeSel = (id: string) => `[data-node="${id}"]`;
    if (flow) {
      // A part pair can occur several times in a flow: draw it once per direction, current step on top.
      flow.steps.forEach((s, i) => {
        if (i !== step && s.from !== s.to) add(`f${i}`, nodeSel(s.from), nodeSel(s.to), i < step ? "sys-line done" : "sys-line todo");
      });
      const s = flow.steps[step];
      if (s && s.from !== s.to) add("now", nodeSel(s.from), nodeSel(s.to), "sys-line now", step + 1);
    } else if (focus) {
      for (const e of edges) {
        if (e.from === focus) add(`o${e.to}`, nodeSel(e.from), nodeSel(e.to), e.lib ? "sys-line lib" : "sys-line out");
        else if (e.to === focus) add(`i${e.from}`, nodeSel(e.from), nodeSel(e.to), e.lib ? "sys-line lib" : "sys-line in");
      }
    } else {
      for (const g of groupEdges) {
        const two = groupEdges.some((x) => x.from === g.to && x.to === g.from);
        if (two && g.from > g.to) continue;
        add(`g${g.from}${g.to}`, `[data-group="${g.from}"]`, `[data-group="${g.to}"]`, `sys-line group${two ? " two" : ""}`);
      }
    }
    setLines(out);
    setSize({ w: o.width, h: o.height });
  }, [flow, step, focus, edges, groupEdges]);

  useLayoutEffect(draw, [draw]);
  useEffect(() => {
    const ro = new ResizeObserver(draw);
    if (root.current) ro.observe(root.current);
    return () => ro.disconnect();
  }, [draw]);

  // The address keeps the selection, so a view can be linked to: #os-dns or #flow=power-on
  useEffect(() => {
    const read = () => {
      const h = decodeURIComponent(window.location.hash.slice(1));
      if (h.startsWith("flow=") && flows.some((f) => f.id === h.slice(5))) {
        setFlowId(h.slice(5));
        setStep(0);
        setSelected(null);
      } else if (byId.has(h)) {
        setSelected(h);
        setFlowId(null);
      }
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [flows, byId]);
  const setHash = (h: string) => window.history.replaceState(null, "", h ? `#${h}` : window.location.pathname);

  const pickNode = (id: string | null) => {
    setSelected(id);
    setHovered(null);
    setFlowId(null);
    setHash(id ?? "");
  };
  const pickFlow = (id: string) => {
    const off = id === flowId;
    setFlowId(off ? null : id);
    setStep(0);
    setSelected(null);
    setHash(off ? "" : `flow=${id}`);
    const first = flows.find((f) => f.id === id)?.steps[0];
    if (!off && first) show(first.to);
  };
  /** Keep the parts of the current step in view above the panel. */
  const show = (id: string) => {
    const r = root.current?.querySelector(`[data-node="${id}"]`)?.getBoundingClientRect();
    if (!r || (r.top > 70 && r.bottom < window.innerHeight * 0.6)) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollBy({ top: r.top - window.innerHeight * 0.3, behavior: calm ? "auto" : "smooth" });
  };
  const go = (i: number) => {
    if (!flow || i < 0 || i >= flow.steps.length) return;
    setStep(i);
    show(flow.steps[i].to);
  };

  const link = (text: string) =>
    text.split(/(\[\[[\w-]+\]\]|`[^`]+`)/).map((part, i) => {
      const m = part.match(/^\[\[([\w-]+)\]\]$/);
      if (m) return <Link key={i} href={lp(lang, `${PATH}/${m[1]}`)}>{byId.get(m[1])?.title ?? m[1]}</Link>;
      return part.startsWith("`") ? <code key={i}>{part.slice(1, -1)}</code> : part;
    });

  const chip = (n: ChartNode) => {
    const now = flow?.steps[step];
    const cls = [
      "sys-node",
      n.status !== "working" ? `is-${n.status}` : "",
      lit && !lit.has(n.id) ? "dim" : "",
      focus === n.id || now?.from === n.id || now?.to === n.id ? "on" : "",
    ].filter(Boolean).join(" ");
    return (
      <a
        key={n.id}
        href={lp(lang, `${PATH}/${n.id}`)}
        data-node={n.id}
        className={cls}
        title={n.summary}
        aria-current={selected === n.id ? "true" : undefined}
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey) return;
          e.preventDefault();
          pickNode(selected === n.id ? null : n.id);
        }}
        onPointerEnter={(e) => e.pointerType === "mouse" && !selected && setHovered(n.id)}
        onPointerLeave={() => setHovered(null)}
      >
        {n.title}
      </a>
    );
  };

  const shown = selected ? byId.get(selected) : null;
  const neighbours = (label: string, list: { id: string; types: string[] }[]) =>
    list.length ? (
      <div className="sys-dock-list">
        <h3>{label} <span>{list.length}</span></h3>
        <div>{list.slice(0, DOCK_MAX).map((x) => <button key={x.id} type="button" title={x.types.join(", ")} onClick={() => { pickNode(x.id); show(x.id); }}>{byId.get(x.id)?.title}</button>)}{list.length > DOCK_MAX ? <span>+{list.length - DOCK_MAX}</span> : null}</div>
      </div>
    ) : null;
  const pickEdges = (lib: boolean, out: boolean) =>
    edges.filter((e) => !!e.lib === lib && (out ? e.from : e.to) === selected).map((e) => ({ id: out ? e.to : e.from, types: e.types }));

  return (
    <div className="sys-map">
      <div className="sys-tools">
        <div className="sys-flows" role="group" aria-label={t.flows}>
          <span>{t.flows}</span>
          {flows.map((f) => <button key={f.id} type="button" aria-pressed={f.id === flowId} onClick={() => pickFlow(f.id)} title={f.summary}>{f.title}</button>)}
        </div>
        <div className="sys-search">
          <input type="search" value={query} placeholder={t.search} aria-label={t.search} onChange={(e) => { setQuery(e.target.value); setSelected(null); setFlowId(null); }} />
          <span role="status">{matches ? t.found(matches.size) : ""}</span>
        </div>
      </div>

      <div className={`sys-canvas${flow || focus ? "" : " under"}`} ref={root}>
        {ROWS.map((row, i) => (
          <div key={i} className={`sys-row sys-row-${row[0]}`}>
            {row.map((g) => {
              const group = groups.find((x) => x.id === g);
              return group ? (
                <section key={g} className="sys-group" data-group={g}>
                  <h2>{group.title}</h2>
                  <p>{group.intro}</p>
                  <div className="sys-nodes">{nodes.filter((n) => n.group === g).map(chip)}</div>
                </section>
              ) : null;
            })}
          </div>
        ))}
        <svg className="sys-lines" width={size.w} height={size.h} viewBox={`0 0 ${size.w} ${size.h}`} aria-hidden="true">
          <defs>
            {["out", "in", "now", "group"].map((k) => (
              <marker key={k} id={`sys-arrow-${k}`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto-start-reverse">
                <path d="M0 0L8 4L0 8z" className={`sys-arrow ${k}`} />
              </marker>
            ))}
          </defs>
          {lines.map((l) => <path key={l.key} d={l.d} className={l.cls} />)}
          {lines.filter((l) => l.n).map((l) => <g key={`n${l.key}`} className="sys-step-no"><circle cx={l.x} cy={l.y} r="11" /><text x={l.x} y={l.y}>{l.n}</text></g>)}
        </svg>
      </div>

      <aside className={`sys-dock${shown || flow ? " open" : ""}`} aria-live="polite">
        {flow ? (
          <>
            <div className="sys-dock-head">
              <p>{flow.title} · {t.step(step + 1, flow.steps.length)}</p>
              <button type="button" onClick={() => pickFlow(flow.id)} aria-label={t.clear}>×</button>
            </div>
            <h2>
              {byId.get(flow.steps[step].from)?.title} → {byId.get(flow.steps[step].to)?.title}
              {flow.steps[step].type ? <code>{flow.steps[step].type}</code> : null}
            </h2>
            <p className="sys-dock-text">{link(flow.steps[step].text)}</p>
            <div className="sys-dock-actions">
              <button type="button" disabled={step === 0} onClick={() => go(step - 1)}>{t.prev}</button>
              <button type="button" className="primary" disabled={step === flow.steps.length - 1} onClick={() => go(step + 1)}>{t.next}</button>
              <Link href={lp(lang, `${PATH}/flows/${flow.id}`)}>{t.openFlow}</Link>
            </div>
          </>
        ) : shown ? (
          <>
            <div className="sys-dock-head">
              <p>{groups.find((g) => g.id === shown.group)?.title}{shown.kernel ? <code>{shown.kernel}</code> : null}</p>
              <button type="button" onClick={() => pickNode(null)} aria-label={t.clear}>×</button>
            </div>
            <h2>{shown.title}</h2>
            <p className="sys-dock-text">{shown.summary}</p>
            <div className="sys-dock-cols">
              {neighbours(t.sends, pickEdges(false, true))}
              {neighbours(t.receives, pickEdges(false, false))}
              {neighbours(t.builtFrom, pickEdges(true, true))}
              {neighbours(t.usedBy, pickEdges(true, false))}
            </div>
            <div className="sys-dock-actions"><Link className="primary" href={lp(lang, `${PATH}/${shown.id}`)}>{t.open}</Link></div>
          </>
        ) : (
          <p className="sys-dock-text">{t.hint}</p>
        )}
      </aside>
    </div>
  );
}

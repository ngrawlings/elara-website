import type { ReactNode } from "react";
import type { Lang } from "@/i18n/config";

/*
 * Procedural SVG diagrams for the Architecture pages. Geometry only: silver-white
 * strokes on black, one blue accent, one muted red for refusals. Every diagram
 * describes behavior that exists in the EPA virtual machine today.
 */

const INK = "#e8edf8";
const DIM = "#8f9bbd";
const LINE = "rgba(232,237,248,.55)";
const ACCENT = "#9db8ff";
const DENY = "#e58a8a";
const FILL = "rgba(255,255,255,.04)";

type FrameProps = { title: string; desc: string; width: number; height: number; children: ReactNode };

function Frame({ title, desc, width, height, children }: FrameProps) {
  const id = title.replace(/\W+/g, "-").toLowerCase();
  return (
    <figure className="diagram">
      <div className="diagram-scroll">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-labelledby={`${id}-t ${id}-d`}
          width={width}
          height={height}
        >
          <title id={`${id}-t`}>{title}</title>
          <desc id={`${id}-d`}>{desc}</desc>
          <defs>
            <marker id={`${id}-arrow`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10 z" fill={ACCENT} />
            </marker>
            <marker id={`${id}-arrow-dim`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10 z" fill={LINE} />
            </marker>
          </defs>
          <g fontFamily="Inter, ui-sans-serif, system-ui, sans-serif" fontSize="13">{children}</g>
        </svg>
      </div>
    </figure>
  );
}

function Box({
  x, y, w, h, title, sub, subColor = DIM, subSize = 11.5, accent = false, dashed = false,
}: {
  x: number; y: number; w: number; h: number; title: string; sub?: string; subColor?: string; subSize?: number; accent?: boolean; dashed?: boolean;
}) {
  return (
    <g>
      <rect
        x={x} y={y} width={w} height={h} rx={10}
        fill={FILL} stroke={accent ? ACCENT : LINE} strokeWidth={accent ? 1.5 : 1}
        strokeDasharray={dashed ? "5 4" : undefined}
      />
      <text x={x + w / 2} y={y + (sub ? h / 2 - 3 : h / 2 + 4)} textAnchor="middle" fill={INK} fontWeight={560}>{title}</text>
      {sub ? <text x={x + w / 2} y={y + h / 2 + 15} textAnchor="middle" fill={subColor} fontSize={subSize}>{sub}</text> : null}
    </g>
  );
}

function Label({ x, y, children, color = DIM, anchor = "middle", size = 12 }: { x: number; y: number; children: ReactNode; color?: string; anchor?: "start" | "middle" | "end"; size?: number }) {
  return <text x={x} y={y} textAnchor={anchor} fill={color} fontSize={size}>{children}</text>;
}

function PanelTitle({ x, n, children }: { x: number; n: number; children: ReactNode }) {
  return (
    <g>
      <circle cx={x + 11} cy={26} r={11} fill="none" stroke={ACCENT} />
      <text x={x + 11} y={30} textAnchor="middle" fill={ACCENT} fontSize="12" fontWeight={600}>{n}</text>
      <text x={x + 32} y={31} fill={INK} fontWeight={560}>{children}</text>
    </g>
  );
}

/* ---------------------------------------------------------------- hand-over */
const handoverCopyEn = {
  title: "Ownership hand-over",
  desc: "Three panels. Worker A owns an object while Worker B is refused. A hands the object to B with next, without copying it. Now B owns the object and A is refused.",
  panels: ["A owns the object", "A hands it over", "B owns it; A is refused"],
  object: "object",
  handle: "handle 7 · gen 3",
  owner: "owner",
  refused: "✕ refused",
  nextB: "next B",
  noCopy: "no copy",
};
const handoverCopy: Record<Lang, typeof handoverCopyEn> = {
  en: handoverCopyEn,
  es: {
    title: "Traspaso de propiedad",
    desc: "Tres paneles. El Worker A es propietario de un objeto y se rechaza al Worker B. A traspasa el objeto a B con next, sin copiarlo. Ahora B es propietario del objeto y se rechaza a A.",
    panels: ["A es propietario del objeto", "A lo traspasa", "B es propietario; se rechaza a A"],
    object: "objeto",
    handle: "handle 7 · gen 3",
    owner: "propietario",
    refused: "✕ rechazado",
    nextB: "next a B",
    noCopy: "sin copia",
  },
  de: {
    title: "Übergabe des Besitzes",
    desc: "Drei Felder. Worker A besitzt ein Objekt, Worker B wird abgewiesen. A übergibt das Objekt mit next an B, ohne es zu kopieren. Jetzt besitzt B das Objekt, und A wird abgewiesen.",
    panels: ["A besitzt das Objekt", "A übergibt es", "B besitzt es; A abgewiesen"],
    object: "Objekt",
    handle: "Handle 7 · Gen. 3",
    owner: "Besitzer",
    refused: "✕ abgewiesen",
    nextB: "next an B",
    noCopy: "keine Kopie",
  },
};

export function HandoverDiagram({ lang }: { lang: Lang }) {
  const t = handoverCopy[lang];
  const id = "ownership-handover";
  const panel = (ox: number, n: number, title: string, aOwns: boolean, moving: boolean) => (
    <g key={n}>
      <PanelTitle x={ox} n={n}>{title}</PanelTitle>
      <Box x={ox + 20} y={80} w={96} h={44} title="Worker A" accent={aOwns} />
      <Box x={ox + 20} y={196} w={96} h={44} title="Worker B" accent={!aOwns} />
      <Box x={ox + 176} y={132} w={104} h={56} title={t.object} sub={t.handle} />
      {/* A to object */}
      <path
        d={`M${ox + 116} 102 L${ox + 184} 150`}
        stroke={aOwns ? ACCENT : LINE} strokeWidth={aOwns ? 1.6 : 1}
        strokeDasharray={aOwns ? undefined : "5 4"} fill="none"
        opacity={moving ? 0.5 : 1}
      />
      {/* B to object */}
      <path
        d={`M${ox + 116} 218 L${ox + 184} 172`}
        stroke={!aOwns || moving ? ACCENT : LINE} strokeWidth={!aOwns ? 1.6 : 1}
        strokeDasharray={!aOwns ? undefined : "5 4"} fill="none"
        opacity={moving ? 0.8 : 1}
      />
      {n === 1 ? (
        <>
          <Label x={ox + 138} y={112} color={ACCENT} anchor="start">{t.owner}</Label>
          <Label x={ox + 120} y={226} color={DENY} anchor="start">{t.refused}</Label>
        </>
      ) : null}
      {n === 2 ? (
        <>
          <path d={`M${ox + 148} 116 C${ox + 122} 140 ${ox + 122} 180 ${ox + 148} 204`} stroke={ACCENT} strokeWidth={1.6} fill="none" markerEnd={`url(#${id}-arrow)`} />
          <Label x={ox + 8} y={160} color={ACCENT} anchor="start">{t.nextB}</Label>
          <Label x={ox + 8} y={176} color={DIM} anchor="start">{t.noCopy}</Label>
        </>
      ) : null}
      {n === 3 ? (
        <>
          <Label x={ox + 120} y={112} color={DENY} anchor="start">{t.refused}</Label>
          <Label x={ox + 138} y={226} color={ACCENT} anchor="start">{t.owner}</Label>
        </>
      ) : null}
    </g>
  );
  return (
    <Frame
      title={t.title}
      desc={t.desc}
      width={900}
      height={270}
    >
      <defs><marker id={`${id}-arrow`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill={ACCENT} /></marker></defs>
      {panel(10, 1, t.panels[0], true, false)}
      {panel(310, 2, t.panels[1], true, true)}
      {panel(610, 3, t.panels[2], false, false)}
      <path d="M300 60 L300 250 M600 60 L600 250" stroke="rgba(232,237,248,.1)" />
    </Frame>
  );
}

/* ----------------------------------------------------------------- handles */
const staleCopyEn = {
  title: "Stale handles are refused",
  desc: "A handle names a slot and a generation. While the slot holds the object at generation 3, the handle works. After the object is freed the generation becomes 4, and the old handle is refused, even after the slot is reused by a new object.",
  panels: ["Allocated", "Freed", "Slot reused"],
  slot: "slot 7",
  inUse: "generation 3 · in use",
  free: "generation 4 · free",
  reused: "generation 4 · new object",
  valid: "valid",
  mismatch: "generation mismatch",
  stillRefused: "still refused",
};
const staleCopy: Record<Lang, typeof staleCopyEn> = {
  en: staleCopyEn,
  es: {
    title: "Los identificadores obsoletos se rechazan",
    desc: "Un handle indica una ranura y una generación. Mientras la ranura contiene el objeto en la generación 3, el handle funciona. Cuando el objeto se libera, la generación pasa a 4 y el handle antiguo se rechaza, incluso después de que un objeto nuevo reutilice la ranura.",
    panels: ["Asignada", "Liberada", "Ranura reutilizada"],
    slot: "ranura 7",
    inUse: "generación 3 · en uso",
    free: "generación 4 · libre",
    reused: "gen. 4 · objeto nuevo",
    valid: "válido",
    mismatch: "generación distinta",
    stillRefused: "sigue rechazado",
  },
  de: {
    title: "Veraltete Handles werden abgewiesen",
    desc: "Ein Handle bezeichnet einen Slot und eine Generation. Solange der Slot das Objekt in Generation 3 enthält, funktioniert das Handle. Wird das Objekt freigegeben, wechselt die Generation auf 4, und das alte Handle wird abgewiesen – auch dann, wenn ein neues Objekt den Slot wiederverwendet.",
    panels: ["Zugewiesen", "Freigegeben", "Slot wiederverwendet"],
    slot: "Slot 7",
    inUse: "Generation 3 · belegt",
    free: "Generation 4 · frei",
    reused: "Gen. 4 · neues Objekt",
    valid: "gültig",
    mismatch: "falsche Generation",
    stillRefused: "weiter abgewiesen",
  },
};

export function StaleHandleDiagram({ lang }: { lang: Lang }) {
  const t = staleCopy[lang];
  const panel = (ox: number, n: number, title: string, slotLabel: string, slotSub: string, handles: { text: string; ok: boolean; note: string }[], slotAccent: boolean) => (
    <g key={n}>
      <PanelTitle x={ox} n={n}>{title}</PanelTitle>
      <Box x={ox + 20} y={80} w={150} h={56} title={slotLabel} sub={slotSub} accent={slotAccent} dashed={!slotAccent} />
      {handles.map((h, i) => {
        const y = 170 + i * 44;
        return (
          <g key={h.text}>
            <rect x={ox + 20} y={y} width={92} height={28} rx={14} fill="none" stroke={h.ok ? ACCENT : DENY} strokeDasharray={h.ok ? undefined : "4 3"} />
            <text x={ox + 66} y={y + 18} textAnchor="middle" fill={INK} fontSize="12">{h.text}</text>
            <text x={ox + 124} y={y + 18} fill={h.ok ? ACCENT : DENY} fontSize="12">{h.ok ? "✓" : "✕"} {h.note}</text>
          </g>
        );
      })}
    </g>
  );
  return (
    <Frame
      title={t.title}
      desc={t.desc}
      width={900}
      height={270}
    >
      {panel(10, 1, t.panels[0], t.slot, t.inUse, [{ text: "(7, 3)", ok: true, note: t.valid }], true)}
      {panel(310, 2, t.panels[1], t.slot, t.free, [{ text: "(7, 3)", ok: false, note: t.mismatch }], false)}
      {panel(610, 3, t.panels[2], t.slot, t.reused, [{ text: "(7, 3)", ok: false, note: t.stillRefused }, { text: "(7, 4)", ok: true, note: t.valid }], true)}
      <path d="M300 60 L300 250 M600 60 L600 250" stroke="rgba(232,237,248,.1)" />
    </Frame>
  );
}

/* ------------------------------------------------------------ message path */
const messageCopyEn = {
  title: "The path of a message",
  desc: "A sender worker's message is resolved by name, checked against hypervisor group rules and the target's access list, stamped with the sender's identity, placed in a bounded pending queue and then an inbox ring, and delivered to the receiver. A denied check faults the sender, and so does a pending queue that stays full.",
  banner: "DONE BY THE VIRTUAL MACHINE, NOT BY THE SENDER",
  sender: "Sender",
  find: "1 · Find target",
  findSub: "registry, by name",
  group: "2 · Group rule",
  groupSub: "cross-group → fault",
  acl: "3 · Access list",
  aclSub: "denied → sender faults",
  stamp: "4 · Stamp identity",
  stampSub: "kernel, worker, pid, owner",
  pending: "Pending queue",
  pendingSub: "1,024 messages · full ~200 ms → fault",
  ring: "Inbox ring",
  ringSub: "256 words by default · full → wait",
  receiver: "Receiver",
  receiverSub: "copy, never a pointer",
  note: "Red text marks where a misbehaving sender is blamed. The receiver is never given a pointer to the sender's memory.",
  subSize: 11.5,
};
const messageCopy: Record<Lang, typeof messageCopyEn> = {
  en: messageCopyEn,
  es: {
    title: "El recorrido de un mensaje",
    desc: "El mensaje de un worker emisor se resuelve por nombre, se comprueba contra las reglas de grupo del hipervisor y la lista de acceso del destino, se sella con la identidad del emisor, se coloca en una cola de pendientes acotada y luego en un anillo de bandeja de entrada, y se entrega al receptor. Una comprobación denegada provoca un fallo en el emisor, y también una cola de pendientes que sigue llena.",
    banner: "LO HACE LA MÁQUINA VIRTUAL, NO EL REMITENTE",
    sender: "Emisor",
    find: "1 · Buscar destino",
    findSub: "registro, por nombre",
    group: "2 · Regla de grupo",
    groupSub: "entre grupos → fallo",
    acl: "3 · Lista de acceso",
    aclSub: "denegado → fallo (emisor)",
    stamp: "4 · Sellar identidad",
    stampSub: "kernel, worker, pid, propietario",
    pending: "Cola de pendientes",
    pendingSub: "1,024 mensajes · llena ~200 ms → fallo",
    ring: "Anillo de bandeja de entrada",
    ringSub: "256 palabras por defecto · llena → espera",
    receiver: "Receptor",
    receiverSub: "copia, nunca un puntero",
    note: "El texto rojo marca dónde se culpa a un emisor que se comporta mal. Al receptor nunca se le da un puntero a la memoria del emisor.",
    subSize: 10,
  },
  de: {
    title: "Der Weg einer Nachricht",
    desc: "Die Nachricht eines sendenden Workers wird über den Namen aufgelöst, gegen die Gruppenregeln des Hypervisors und die Zugriffsliste des Ziels geprüft, mit der Identität des Senders gestempelt, in eine begrenzte Pending-Warteschlange und dann in einen Posteingangsring gelegt und an den Empfänger zugestellt. Eine abgelehnte Prüfung löst beim Sender einen Fehler aus, ebenso eine Pending-Warteschlange, die voll bleibt.",
    banner: "ERLEDIGT DIE VIRTUELLE MASCHINE, NICHT DER SENDER",
    sender: "Sender",
    find: "1 · Ziel finden",
    findSub: "Registry, nach Name",
    group: "2 · Gruppenregel",
    groupSub: "andere Gruppe → Fehler",
    acl: "3 · Zugriffsliste",
    aclSub: "abgelehnt → Sender-Fehler",
    stamp: "4 · Identität stempeln",
    stampSub: "Kernel, Worker, PID, Besitzer",
    pending: "Pending-Warteschlange",
    pendingSub: "1.024 Nachr. · ~200 ms voll → Fehler",
    ring: "Posteingangsring",
    ringSub: "Standard 256 Wörter · voll → warten",
    receiver: "Empfänger",
    receiverSub: "Kopie, nie ein Zeiger",
    note: "Roter Text zeigt, wo ein fehlerhafter Sender belangt wird. Der Empfänger erhält nie einen Zeiger auf den Speicher des Senders.",
    subSize: 10,
  },
};

export function MessagePathDiagram({ lang }: { lang: Lang }) {
  const t = messageCopy[lang];
  const id = "message-path";
  return (
    <Frame
      title={t.title}
      desc={t.desc}
      width={900}
      height={330}
    >
      <defs><marker id={`${id}-arrow`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill={ACCENT} /></marker></defs>
      <Label x={10} y={24} color={DIM} anchor="start" size={11}>{t.banner}</Label>
      <rect x={176} y={34} width={714} height={100} rx={14} fill="none" stroke="rgba(157,184,255,.35)" strokeDasharray="4 4" />

      <Box x={10} y={54} w={120} h={60} title={t.sender} sub="far_signal" accent />
      <Box x={196} y={48} w={150} h={72} title={t.find} sub={t.findSub} subSize={t.subSize} />
      <Box x={366} y={48} w={150} h={72} title={t.group} sub={t.groupSub} subColor={DENY} subSize={t.subSize} />
      <Box x={536} y={48} w={150} h={72} title={t.acl} sub={t.aclSub} subColor={DENY} subSize={t.subSize} />
      <Box x={706} y={48} w={170} h={72} title={t.stamp} sub={t.stampSub} subSize={t.subSize} />
      {[[130, 84, 196], [346, 84, 366], [516, 84, 536], [686, 84, 706]].map(([x1, y, x2]) => (
        <path key={x1} d={`M${x1} ${y} L${x2 - 2} ${y}`} stroke={ACCENT} strokeWidth={1.5} markerEnd={`url(#${id}-arrow)`} />
      ))}

      <path d="M791 120 L791 170 L70 170 L70 206" stroke={ACCENT} strokeWidth={1.5} fill="none" markerEnd={`url(#${id}-arrow)`} />

      <Box x={10} y={210} w={230} h={72} title={t.pending} sub={t.pendingSub} subColor={DENY} subSize={t.subSize} />
      <Box x={310} y={210} w={230} h={72} title={t.ring} sub={t.ringSub} subSize={t.subSize} />
      <Box x={610} y={210} w={170} h={72} title={t.receiver} sub={t.receiverSub} subSize={t.subSize} accent />
      <path d="M240 246 L308 246" stroke={ACCENT} strokeWidth={1.5} markerEnd={`url(#${id}-arrow)`} />
      <path d="M540 246 L608 246" stroke={ACCENT} strokeWidth={1.5} markerEnd={`url(#${id}-arrow)`} />
      <Label x={10} y={312} color={DIM} anchor="start" size={11.5}>{t.note}</Label>
    </Frame>
  );
}

/* ----------------------------------------------------------------- pipeline */
const pipelineCopyEn = {
  title: "Work as a pipeline of workers",
  desc: "A message arrives at stage one in kernel one. The worker hands it to stage two in the same kernel with next, then to stage three in a second kernel with far_next. At every step ownership moves and the data is not copied.",
  message: "Message",
  object: "object",
  stage: (n: number) => `Worker · stage ${n}`,
  note: "Each hand-over moves ownership of the same bytes. Nothing is copied, and the previous holder loses access.",
};
const pipelineCopy: Record<Lang, typeof pipelineCopyEn> = {
  en: pipelineCopyEn,
  es: {
    title: "El trabajo como pipeline de workers",
    desc: "Un mensaje llega a la etapa uno en el kernel uno. El worker lo traspasa a la etapa dos del mismo kernel con next y luego a la etapa tres en un segundo kernel con far_next. En cada paso la propiedad se mueve y los datos no se copian.",
    message: "Mensaje",
    object: "objeto",
    stage: (n: number) => `Worker · etapa ${n}`,
    note: "Cada traspaso mueve la propiedad de los mismos bytes. No se copia nada y el propietario anterior pierde el acceso.",
  },
  de: {
    title: "Arbeit als Pipeline von Workern",
    desc: "Eine Nachricht erreicht Stufe eins in Kernel eins. Der Worker übergibt sie mit next an Stufe zwei im selben Kernel und dann mit far_next an Stufe drei in einem zweiten Kernel. Bei jedem Schritt wandert der Besitz, und die Daten werden nicht kopiert.",
    message: "Nachricht",
    object: "Objekt",
    stage: (n: number) => `Worker · Stufe ${n}`,
    note: "Jede Übergabe verschiebt den Besitz derselben Bytes. Nichts wird kopiert, und der vorherige Besitzer verliert den Zugriff.",
  },
};

export function PipelineDiagram({ lang }: { lang: Lang }) {
  const t = pipelineCopy[lang];
  const id = "pipeline";
  return (
    <Frame
      title={t.title}
      desc={t.desc}
      width={900}
      height={250}
    >
      <defs><marker id={`${id}-arrow`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill={ACCENT} /></marker></defs>
      <rect x={150} y={30} width={400} height={160} rx={16} fill="none" stroke={LINE} strokeDasharray="5 4" />
      <Label x={168} y={52} anchor="start" size={11}>KERNEL 1</Label>
      <rect x={600} y={30} width={290} height={160} rx={16} fill="none" stroke={LINE} strokeDasharray="5 4" />
      <Label x={618} y={52} anchor="start" size={11}>KERNEL 2</Label>

      <Box x={10} y={80} w={100} h={60} title={t.message} sub={t.object} />
      <Box x={176} y={80} w={150} h={60} title={t.stage(1)} accent />
      <Box x={376} y={80} w={150} h={60} title={t.stage(2)} accent />
      <Box x={650} y={80} w={150} h={60} title={t.stage(3)} accent />

      <path d="M110 110 L174 110" stroke={ACCENT} strokeWidth={1.5} markerEnd={`url(#${id}-arrow)`} />
      <path d="M326 110 L374 110" stroke={ACCENT} strokeWidth={1.5} markerEnd={`url(#${id}-arrow)`} />
      <path d="M526 110 L648 110" stroke={ACCENT} strokeWidth={1.5} markerEnd={`url(#${id}-arrow)`} />
      <Label x={350} y={102} color={ACCENT} size={11.5}>next</Label>
      <Label x={587} y={102} color={ACCENT} size={11.5}>far_next</Label>

      <Label x={10} y={226} color={DIM} anchor="start" size={12}>{t.note}</Label>
    </Frame>
  );
}

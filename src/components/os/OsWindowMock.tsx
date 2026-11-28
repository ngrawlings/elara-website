import type { Lang } from "@/i18n/config";

const en = {
  aria: "Conceptual Elara OS glass interface",
  bar: "ELARA OS · SYSTEM OVERVIEW",
  overview: "Overview",
  fabricNav: "Compute fabric",
  authorities: "Authorities",
  memory: "Memory",
  network: "Network",
  systemState: "System state",
  nominal: "All services nominal",
  workers: "Workers",
  isolated: "Isolated",
  fabric: "Fabric",
  online: "Online",
  memoryModel: "Memory model",
  protectedLabel: "Protected",
};

const copy = {
  en,
  es: {
    aria: "Interfaz de cristal conceptual de Elara OS",
    bar: "ELARA OS · RESUMEN DEL SISTEMA",
    overview: "Resumen",
    fabricNav: "Malla de cómputo",
    authorities: "Autoridades",
    memory: "Memoria",
    network: "Red",
    systemState: "Estado del sistema",
    nominal: "Todos los servicios funcionan con normalidad",
    workers: "Workers",
    isolated: "Aisladas",
    fabric: "Malla",
    online: "En línea",
    memoryModel: "Modelo de memoria",
    protectedLabel: "Protegido",
  },
  de: {
    aria: "Konzeptentwurf der Glasoberfläche von Elara OS",
    bar: "ELARA OS · SYSTEMÜBERSICHT",
    overview: "Überblick",
    fabricNav: "Rechen-Fabric",
    authorities: "Befugnisse",
    memory: "Speicher",
    network: "Netzwerk",
    systemState: "Systemzustand",
    nominal: "Alle Dienste im Normalbetrieb",
    workers: "Worker",
    isolated: "Isoliert",
    fabric: "Fabric",
    online: "Online",
    memoryModel: "Speichermodell",
    protectedLabel: "Geschützt",
  },
} satisfies Record<Lang, typeof en>;

export function OsWindowMock({ lang }: { lang: Lang }) {
  const c = copy[lang];
  return (
    <div className="os-window" aria-label={c.aria}>
      <div className="os-window-bar">
        <div className="window-dots"><span /><span /><span /></div>
        <span>{c.bar}</span>
        <span>GENESIS</span>
      </div>
      <div className="os-window-body">
        <aside>
          <span className="active">{c.overview}</span>
          <span>{c.fabricNav}</span>
          <span>{c.authorities}</span>
          <span>{c.memory}</span>
          <span>{c.network}</span>
        </aside>
        <main>
          <div className="system-title">
            <span>{c.systemState}</span>
            <strong>{c.nominal}</strong>
          </div>
          <div className="system-grid">
            <div><span>{c.workers}</span><strong>16,384</strong></div>
            <div><span>{c.authorities}</span><strong>{c.isolated}</strong></div>
            <div><span>{c.fabric}</span><strong>{c.online}</strong></div>
            <div><span>{c.memoryModel}</span><strong>{c.protectedLabel}</strong></div>
          </div>
          <div className="signal-chart">
            <span /><span /><span /><span /><span /><span /><span /><span /><span /><span />
          </div>
        </main>
      </div>
    </div>
  );
}

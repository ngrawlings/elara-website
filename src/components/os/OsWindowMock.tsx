export function OsWindowMock() {
  return (
    <div className="os-window" aria-label="Conceptual Elara OS glass interface">
      <div className="os-window-bar">
        <div className="window-dots"><span /><span /><span /></div>
        <span>ELARA OS · SYSTEM OVERVIEW</span>
        <span>GENESIS</span>
      </div>
      <div className="os-window-body">
        <aside>
          <span className="active">Overview</span>
          <span>Compute fabric</span>
          <span>Authorities</span>
          <span>Memory</span>
          <span>Network</span>
        </aside>
        <main>
          <div className="system-title">
            <span>System state</span>
            <strong>All services nominal</strong>
          </div>
          <div className="system-grid">
            <div><span>Workers</span><strong>16,384</strong></div>
            <div><span>Authorities</span><strong>Isolated</strong></div>
            <div><span>Fabric</span><strong>Online</strong></div>
            <div><span>Memory model</span><strong>Protected</strong></div>
          </div>
          <div className="signal-chart">
            <span /><span /><span /><span /><span /><span /><span /><span /><span /><span />
          </div>
        </main>
      </div>
    </div>
  );
}

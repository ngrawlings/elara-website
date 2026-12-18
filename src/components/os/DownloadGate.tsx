"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { GlassPanel } from "@/components/GlassPanel";
import type { DownloadCopy } from "@/content/download";
import type { Lang } from "@/i18n/config";

type Edition = { id: string; name: string; body: string; note?: string; href: string; size: number | null };

type Props = {
  lang: Lang;
  geo: "allowed" | "blocked" | "unavailable";
  copy: DownloadCopy;
  version: string;
  accepted: boolean;
  stale: boolean;
  editions: Edition[];
  eulaHref: string;
  listHref: string;
  privacyHref: string;
  children: ReactNode; // the agreement text
};

function formatSize(bytes: number, lang: Lang): string {
  const fmt = (n: number) => n.toLocaleString(lang === "en" ? "en-GB" : lang, { maximumFractionDigits: 1 });
  if (bytes >= 1e9) return `${fmt(bytes / 1e9)} GB`;
  return `${fmt(bytes / 1e6)} MB`;
}

/**
 * The download section: editions stay locked until both confirmations are ticked and the acceptance is saved on
 * the server. The server checks the acceptance again on every download (src/app/api/download/file).
 */
export function DownloadGate(p: Props) {
  const c = p.copy;
  const [accepted, setAccepted] = useState(p.accepted);
  const [eula, setEula] = useState(false);
  const [territory, setTerritory] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [pending, setPending] = useState<Edition | null>(null);

  async function accept() {
    setBusy(true);
    setError(false);
    try {
      const r = await fetch("/api/download/accept", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ version: p.version, lang: p.lang, eula, territory }),
      });
      if (!r.ok) throw new Error(String(r.status));
      setAccepted(true);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  if (p.geo !== "allowed") {
    return (
      <GlassPanel id="licence" className="topic-card download-licence" variant="default">
        <header>
          <h2>{p.geo === "blocked" ? c.blockedTitle : c.title}</h2>
        </header>
        <p>{p.geo === "blocked" ? c.blocked : c.geoUnavailable}</p>
        <p>
          <Link href={p.listHref}>{c.readList}</Link> · <Link href={p.eulaHref}>{c.openFull}</Link>
        </p>
      </GlassPanel>
    );
  }

  return (
    <>
      <div className="download-prealpha" role="note">
        <strong>{c.noticeTitle}</strong>
        {c.noticeBody.map((t, i) => <p key={i}>{t}</p>)}
      </div>

      {pending ? (
        <div className="download-modal-backdrop" onClick={() => setPending(null)}>
          <div
            className="glass-panel glass-panel--strong download-modal"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="download-notice-title"
            onClick={(ev) => ev.stopPropagation()}
          >
            <h2 id="download-notice-title">{c.noticeTitle}</h2>
            <p className="download-modal-edition">{pending.name}</p>
            {c.noticeBody.map((t, i) => <p key={i}>{t}</p>)}
            <div className="download-modal-actions">
              <a className="button button--primary" href={pending.href} download onClick={() => setPending(null)}>
                {c.noticeConfirm}
              </a>
              <button type="button" className="button button--secondary" onClick={() => setPending(null)} autoFocus>
                {c.noticeCancel}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <h2 className="section-title download-heading">{c.editionsTitle}</h2>
      <div className="download-editions">
        {p.editions.map((e) => (
          <GlassPanel key={e.id} className="topic-card download-edition" variant="subtle">
            <header>
              <h3>{e.name}</h3>
            </header>
            <p>{e.body}</p>
            {e.note ? <p className="download-note">{e.note}</p> : null}
            {e.size === null ? (
              <p className="download-status">{c.unavailable}</p>
            ) : accepted ? (
              <button type="button" className="button button--primary" onClick={() => setPending(e)}>
                {c.download} · {formatSize(e.size, p.lang)}
              </button>
            ) : (
              <a className="button button--secondary" href="#licence">
                {c.locked}
              </a>
            )}
          </GlassPanel>
        ))}
      </div>

      <GlassPanel id="licence" className="topic-card download-licence" variant="default">
        <header>
          <h2>{c.gateTitle}</h2>
        </header>
        {accepted ? (
          <>
            <p>{c.accepted}</p>
            <p>
              <Link href={p.eulaHref}>{c.openFull}</Link> · <Link href={p.listHref}>{c.readList}</Link>
            </p>
          </>
        ) : (
          <>
            {p.stale ? <p className="download-warning">{c.needAgain}</p> : null}
            <p>{c.gateIntro}</p>
            <p>
              <Link href={p.eulaHref} target="_blank">
                {c.openFull}
              </Link>{" "}
              · <Link href={p.listHref} target="_blank">{c.readList}</Link>
            </p>
            <div className="download-eula-text" tabIndex={0} role="region" aria-label={c.gateTitle}>
              {p.children}
            </div>
            <label className="download-check">
              <input type="checkbox" checked={eula} onChange={(e) => setEula(e.target.checked)} />
              <span>{c.acceptEula}</span>
            </label>
            <label className="download-check">
              <input type="checkbox" checked={territory} onChange={(e) => setTerritory(e.target.checked)} />
              <span>{c.acceptTerritory}</span>
            </label>
            <button
              type="button"
              className="button button--primary"
              disabled={!eula || !territory || busy}
              onClick={accept}
            >
              {busy ? c.sending : c.confirm}
            </button>
            {error ? <p className="download-warning" role="alert">{c.failed}</p> : null}
            <p className="download-note">
              <Link href={p.privacyHref}>{c.privacyNote}</Link>
            </p>
          </>
        )}
      </GlassPanel>
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Markdown } from "@/components/community/Markdown";
import { PageHeader } from "@/components/os/PageHeader";
import { StatusBadge } from "@/components/os/StatusBadge";
import { AgeNote } from "@/components/system/AgeNote";
import { systemCopy } from "@/components/system/copy";
import { alternates, getLang, locales, lp, type Lang } from "@/i18n/config";
import type { KernelFacts, SystemNode } from "@/lib/system/map";
import { limits, sendersOf, site, SYSTEM_PATH } from "@/lib/system/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((lang) => site().nodes.map((n) => ({ lang, id: n.id })));
}

type Props = { params: Promise<{ lang: string; id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await getLang(params);
  const n = site().node((await params).id);
  return n ? { title: n.title[lang], description: n.summary[lang], alternates: alternates(lang, `${SYSTEM_PATH}/${n.id}`) } : {};
}

const NodeLinks = ({ lang, nodes }: { lang: Lang; nodes: SystemNode[] }) => (
  <span className="sys-links">
    {nodes.map((n) => <Link key={n.id} href={lp(lang, `${SYSTEM_PATH}/${n.id}`)} title={n.summary[lang]}>{n.title[lang]}</Link>)}
  </span>
);

/** A message type: its fields in order, with the audited limits. */
function TypeDoc({ name, k, lang }: { name: string; k: KernelFacts; lang: Lang }) {
  const t = systemCopy[lang];
  const type = k.types[name];
  return (
    <div className="sys-type">
      <h4><code>{name}</code></h4>
      {type ? (
        <>
          <div className="md-table">
            <table>
              <thead><tr><th>{t.field}</th><th>{t.type}</th><th>{t.limits}</th></tr></thead>
              <tbody>{type.fields.map((f) => <tr key={f.name}><td><code>{f.name}</code></td><td><code>{f.type}</code></td><td>{limits(f)}</td></tr>)}</tbody>
            </table>
          </div>
          <p className="sys-note">{t.defined} <code>{type.at}</code></p>
        </>
      ) : null}
    </div>
  );
}

export default async function SystemNodePage({ params }: Props) {
  const lang = await getLang(params);
  const t = systemCopy[lang];
  const s = site();
  const n = s.node((await params).id);
  if (!n) notFound();
  const k = n.kernel;
  const l = n.library;
  const group = s.groups.find((g) => g.id === n.group)!;
  const num = (v: number) => v.toLocaleString(lang === "en" ? "en-GB" : lang);
  const body = n.body.replace(/\[\[([\w-]+)\]\]/g, (_, id) => `[${s.node(id)?.title[lang] ?? id}](${lp(lang, `${SYSTEM_PATH}/${id}`)})`);
  const out = s.sendsTo(n);
  const inn = s.receivesFrom(n);
  const libs = k ? s.nodes.filter((x) => x.library && k.builtFrom.includes(x.library.library)) : [];
  const used = s.usedBy(n);
  const flows = s.flowsOf(n.id);
  const related = n.related.map((r) => s.node(r)).filter((x): x is SystemNode => !!x);

  const conn = (label: string, list: typeof out, places: boolean) =>
    list.length ? (
      <div className="sys-conn">
        <h3>{label}</h3>
        <ul>
          {list.map((e) => (
            <li key={e.node.id}>
              <Link href={lp(lang, `${SYSTEM_PATH}/${e.node.id}`)}>{e.node.title[lang]}</Link>
              {e.types.length ? (
                <span>
                  {e.types.map((x) => <span key={x} title={places ? undefined : e.at[x].join(", ")}><code>{x}</code>{places ? <small>{e.at[x].map((p) => <code key={p}>{p.split("/").pop()}</code>)}</small> : null}</span>)}
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    ) : null;

  return (
    <article className="sys-doc">
      <p className="sys-back"><Link href={lp(lang, `${SYSTEM_PATH}#${n.id}`)}>{t.chart}</Link></p>
      <PageHeader eyebrow={`${t.title} · ${group.title[lang]}`.toUpperCase()} title={n.title[lang]} lede={n.summary[lang]}>
        <p className="sys-head-row">
          <StatusBadge status={n.status} lang={lang} />
          <a href={`${SYSTEM_PATH}/md/${n.id}.md`}>{t.aiNode}</a>
          {n.app ? <Link href={lp(lang, `/elara-os/apps/${n.app}`)}>{t.appPage}</Link> : null}
        </p>
        <AgeNote lang={lang} age={n.age} facts={s} />
        {t.englishOnly ? <p className="sys-note">{t.englishOnly}</p> : null}
      </PageHeader>

      {k || l ? (
        <dl className="sys-facts">
          {k ? <div><dt>{t.kernelId}</dt><dd><code>{k.kernel}</code></dd></div> : null}
          <div><dt>{t.source}</dt><dd><code>{k ? k.kernelAt : l!.entry}</code></dd></div>
          {k?.installed ? <div><dt>{t.installed}</dt><dd>{k.installed.map((x) => <code key={x}>{x} </code>)}</dd></div> : null}
          {k?.images.length ? <div><dt>{t.image}</dt><dd>{t.imageOf(k.images)}</dd></div> : null}
          {k ? <div><dt>{t.size}</dt><dd>{t.sizeOf(k.files, num(k.lines))}</dd></div> : null}
          {k ? <div><dt>{t.workers}</dt><dd>{k.workers.length}</dd></div> : null}
          {l ? <div><dt>{t.functions}</dt><dd>{num(l.functionCount)}</dd></div> : null}
        </dl>
      ) : null}

      <div className="sys-body" lang="en"><Markdown source={body} headingShift={0} /></div>

      {k ? (
        <section className="sys-section">
          <h2>{t.iface}</h2>
          <p>{t.ifaceIntro}</p>
          {k.workers.map((w) => {
            const who = sendersOf(s, n, w.name);
            return (
              <details key={w.name} id={`worker-${w.name}`} className="sys-worker">
                <summary>
                  <span className="sys-worker-no">{w.id}</span>
                  <code>{w.name}</code>
                  <span className={who.open ? "sys-open any" : "sys-open"}>{who.open ? t.any : who.nodes.length ? who.nodes.map((x) => x.title[lang]).slice(0, 3).join(", ") + (who.nodes.length > 3 ? ` +${who.nodes.length - 3}` : "") : t.own}</span>
                </summary>
                {!who.open && who.nodes.length ? <p>{t.openTo}: <NodeLinks lang={lang} nodes={who.nodes} /></p> : null}
                <p className="sys-note">{t.defined} <code>{w.at}</code></p>
                {w.mailbox ? <p>{t.inbox}: {num(w.mailbox)}</p> : null}
                {w.accepts.length ? null : <p>{t.noMessage}</p>}
                {w.accepts.map((name) => <TypeDoc key={name} name={name} k={k} lang={lang} />)}
              </details>
            );
          })}
        </section>
      ) : null}

      {k?.replies.length ? (
        <section className="sys-section">
          <h2>{t.replies}</h2>
          <p>{t.repliesIntro}</p>
          {k.replies.map((r) => (
            <details key={r.type} id={`reply-${r.type}`} className="sys-worker">
              <summary><code>{r.type}</code></summary>
              {r.at.length ? <p className="sys-note">{t.sentAt} {r.at.map((p, i) => <span key={p}>{i ? ", " : ""}<code>{p}</code></span>)}</p> : null}
              <TypeDoc name={r.type} k={k} lang={lang} />
            </details>
          ))}
        </section>
      ) : null}

      {out.length || inn.length || libs.length ? (
        <section className="sys-section">
          <h2>{t.connections}</h2>
          <div className="sys-conns">{conn(t.sends, out, true)}{conn(t.receives, inn, false)}</div>
          {libs.length ? <p>{t.builtFrom}: <NodeLinks lang={lang} nodes={libs} /></p> : null}
        </section>
      ) : null}

      {k?.gsm.length ? (
        <section className="sys-section">
          <h2>{t.gsm}</h2>
          <div className="md-table">
            <table>
              <thead><tr><th>{t.gsmKey}</th><th>{t.gsmWho}</th><th>{t.gsmMode}</th></tr></thead>
              <tbody>{k.gsm.map((g, i) => <tr key={i}><td><code>{g.key}</code>{g.local ? ` (${t.local})` : ""}</td><td><code>{g.who}</code></td><td>{g.mode}</td></tr>)}</tbody>
            </table>
          </div>
        </section>
      ) : null}

      {l ? (
        <section className="sys-section">
          <h2>{t.files}</h2>
          {l.files.some((f) => !f.functions) ? <p>{t.filesIntro}</p> : null}
          {l.files.map((f) =>
            f.functions ? (
              <details key={f.file} className="sys-worker">
                <summary><code>{f.file.slice(l.entry.length + 1)}</code><span className="sys-open">{t.count(f.functions.length)}</span></summary>
                <ul className="sys-fns">{f.functions.map((x) => <li key={x.name}><code><b>{x.name}</b>({x.params}){x.returns ? ` => ${x.returns}` : ""}</code> <code className="sys-line-no">:{x.line}</code></li>)}</ul>
              </details>
            ) : (
              <p key={f.file} className="sys-file"><code>{f.file.slice(l.entry.length + 1)}</code><span>{t.count(f.count ?? 0)}</span></p>
            ),
          )}
          {used.length ? <p>{t.usedBy}: <NodeLinks lang={lang} nodes={used} /></p> : null}
        </section>
      ) : null}

      {flows.length ? (
        <section className="sys-section">
          <h2>{t.inFlows}</h2>
          <ul className="sys-flow-list">{flows.map((f) => <li key={f.id}><Link href={lp(lang, `${SYSTEM_PATH}/flows/${f.id}`)}>{f.title[lang]}</Link><span>{f.summary[lang]}</span></li>)}</ul>
        </section>
      ) : null}
      {related.length ? <section className="sys-section"><h2>{t.related}</h2><NodeLinks lang={lang} nodes={related} /></section> : null}
    </article>
  );
}

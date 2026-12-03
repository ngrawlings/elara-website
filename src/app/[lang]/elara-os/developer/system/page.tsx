import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/os/PageHeader";
import { systemCopy } from "@/components/system/copy";
import { SystemChart, type ChartEdge } from "@/components/system/SystemChart";
import { alternates, getLang, lp } from "@/i18n/config";
import { SYSTEM_PATH, site } from "@/lib/system/site";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await getLang(params);
  const t = systemCopy[lang];
  return { title: t.title, description: t.mapTeaser, alternates: alternates(lang, SYSTEM_PATH) };
}

export default async function SystemMapPage({ params }: Props) {
  const lang = await getLang(params);
  const t = systemCopy[lang];
  const s = site();
  const libs = new Map(s.nodes.filter((n) => n.library).map((n) => [n.library!.library, n.id]));
  const edges: ChartEdge[] = [
    ...s.edges.map(({ from, to, types }) => ({ from, to, types })),
    ...s.nodes.flatMap((n) => (n.kernel?.builtFrom ?? []).filter((l) => libs.has(l)).map((l) => ({ from: n.id, to: libs.get(l)!, types: [], lib: true }))),
  ];
  return (
    <div className="sys-page">
      <p className="sys-back"><Link href={lp(lang, "/elara-os/developer")}>{t.back}</Link></p>
      <PageHeader eyebrow={t.eyebrow} title={t.headline} lede={t.lede}>
        {t.englishOnly ? <p className="sys-note">{t.englishOnly}</p> : null}
      </PageHeader>
      <SystemChart
        lang={lang}
        groups={s.groups.map((g) => ({ id: g.id, title: g.title[lang], intro: g.intro[lang] }))}
        nodes={s.nodes.map((n) => ({
          id: n.id, title: n.title[lang], summary: n.summary[lang], group: n.group, status: n.status, kernel: n.kernel?.kernel,
          accepts: n.kernel ? [...new Set(n.kernel.workers.flatMap((w) => w.accepts))] : [],
        }))}
        edges={edges}
        flows={s.flows.map((f) => ({ id: f.id, title: f.title[lang], summary: f.summary[lang], steps: f.steps.map(({ from, to, type, text }) => ({ from, to, type, text })) }))}
      />
      <div className="sys-about">
        <section>
          <h2>{t.how}</h2>
          {t.howText.map((p) => <p key={p}>{p}</p>)}
          <p>{t.age} <code>{s.commit}</code> · {t.date(s.date)}. {t.stale(s.nodes.filter((n) => n.age.changed).length)}</p>
        </section>
        <section>
          <h2>{t.ai}</h2>
          <p>{t.aiText}</p>
          <ul>
            <li><a href={`${SYSTEM_PATH}/md/index.md`}>{t.aiIndex}</a></li>
            <li><a href={`${SYSTEM_PATH}/md/all.md`}>{t.aiAll}</a></li>
            <li><a href={`${SYSTEM_PATH}/md/system-map.json`}>{t.aiJson}</a></li>
          </ul>
        </section>
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Markdown } from "@/components/community/Markdown";
import { PageHeader } from "@/components/os/PageHeader";
import { AgeNote } from "@/components/system/AgeNote";
import { systemCopy } from "@/components/system/copy";
import { alternates, getLang, locales, lp } from "@/i18n/config";
import { site, SYSTEM_PATH } from "@/lib/system/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((lang) => site().flows.map((f) => ({ lang, id: f.id })));
}

type Props = { params: Promise<{ lang: string; id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await getLang(params);
  const { id } = await params;
  const f = site().flows.find((x) => x.id === id);
  return f ? { title: f.title[lang], description: f.summary[lang], alternates: alternates(lang, `${SYSTEM_PATH}/flows/${id}`) } : {};
}

export default async function FlowPage({ params }: Props) {
  const lang = await getLang(params);
  const t = systemCopy[lang];
  const s = site();
  const { id } = await params;
  const f = s.flows.find((x) => x.id === id);
  if (!f) notFound();
  const md = (text: string) => text.replace(/\[\[([\w-]+)\]\]/g, (_, x) => `[${s.node(x)?.title[lang] ?? x}](${lp(lang, `${SYSTEM_PATH}/${x}`)})`);
  const part = (x: string) => <Link href={lp(lang, `${SYSTEM_PATH}/${x}`)}>{s.node(x)?.title[lang]}</Link>;
  return (
    <article className="sys-doc">
      <p className="sys-back"><Link href={lp(lang, `${SYSTEM_PATH}#flow=${id}`)}>{t.chart}</Link></p>
      <PageHeader eyebrow={t.flowEyebrow} title={f.title[lang]} lede={f.summary[lang]}>
        <p className="sys-head-row"><a href={`${SYSTEM_PATH}/md/flow-${id}.md`}>{t.aiNode}</a></p>
        <AgeNote lang={lang} age={f.age} facts={s} />
        {t.englishOnly ? <p className="sys-note">{t.englishOnly}</p> : null}
      </PageHeader>
      {f.intro ? <div className="sys-body" lang="en"><Markdown source={md(f.intro)} headingShift={0} /></div> : null}
      <section className="sys-section">
        <h2>{t.steps}</h2>
        <ol className="sys-steps">
          {f.steps.map((x, i) => (
            <li key={i}>
              <h3>{part(x.from)} <span aria-hidden="true">→</span> {part(x.to)}</h3>
              {x.type ? <p className="sys-note"><code>{x.type}</code>{x.dynamic ? ` · ${t.runtime}` : ""}</p> : null}
              <div lang="en"><Markdown source={md(x.text)} /></div>
            </li>
          ))}
        </ol>
      </section>
    </article>
  );
}

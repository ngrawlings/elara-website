import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { GlassPanel } from "@/components/GlassPanel";
import { Navigation } from "@/components/Navigation";
import { PageHeader } from "@/components/os/PageHeader";
import { privacyFor } from "@/content/privacy";
import { alternates, getLang } from "@/i18n/config";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = privacyFor(await getLang(params));
  return { title: p.title, description: p.lede, alternates: alternates(await getLang(params), "/privacy") };
}

export default async function PrivacyPage({ params }: Props) {
  const lang = await getLang(params);
  const p = privacyFor(lang);
  return (
    <>
      <Navigation lang={lang} />
      <main className="section-shell os-page">
        <PageHeader eyebrow={p.eyebrow} title={p.title} lede={p.lede} />
        <p className="section-sub" style={{ marginBottom: 20 }}>{p.updated}</p>
        <div className="topic-list">
          {p.sections.map((s) => (
            <GlassPanel key={s.id} id={s.id} className="topic-card" variant="subtle">
              <header><h2>{s.title}</h2></header>
              {s.paras.map((t, i) => <p key={i}>{t}</p>)}
              {s.bullets ? <ul className="bullets">{s.bullets.map((b, i) => <li key={i}>{b}</li>)}</ul> : null}
              {s.after?.map((t, i) => <p key={`a${i}`}>{t}</p>)}
            </GlassPanel>
          ))}
        </div>
      </main>
      <Footer lang={lang} />
    </>
  );
}

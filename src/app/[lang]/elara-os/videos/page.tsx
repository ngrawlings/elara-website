import type { Metadata } from "next";
import { GlassPanel } from "@/components/GlassPanel";
import { DemoVideoPlayer } from "@/components/os/DemoVideoPlayer";
import { PageHeader } from "@/components/os/PageHeader";
import { VIDEOS, videosCopy } from "@/content/videos";
import { alternates, getLang } from "@/i18n/config";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await getLang(params);
  const c = videosCopy[lang];
  return { title: c.title, description: c.lede, alternates: alternates(lang, "/elara-os/videos") };
}

export default async function VideosPage({ params }: Props) {
  const lang = await getLang(params);
  const c = videosCopy[lang];
  const date = (d: string) =>
    new Intl.DateTimeFormat(lang, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(d));
  return (
    <>
      <PageHeader eyebrow={c.eyebrow} title={c.title} lede={c.lede} />
      {VIDEOS.map((v) => (
        <section key={v.id} id={v.id} className="demo-section">
          <GlassPanel className="demo-panel" variant="subtle">
            <h2>{v.title[lang]}</h2>
            <p className="demo-body">{v.body[lang]}</p>
            <p className="demo-meta">
              {c.recorded} {date(v.recorded)}
            </p>
            <DemoVideoPlayer
              src={v.src}
              poster={v.poster}
              title={v.title[lang]}
              chaptersLabel={c.chapters}
              chapters={v.chapters.map((ch) => ({ at: ch.at, label: ch.label[lang] }))}
            />
          </GlassPanel>
        </section>
      ))}
    </>
  );
}

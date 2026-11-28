import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/os/PageHeader";
import { TaskBlock } from "@/components/os/TaskBlock";
import { osContent } from "@/content/elara-os";
import { alternates, getLang, locales, lp, type Lang } from "@/i18n/config";

type Props = { params: Promise<{ lang: string; slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((lang) => osContent(lang).apps.map((a) => ({ lang, slug: a.slug })));
}

const en = {
  using: (name: string) => `Using ${name}`,
  breadcrumbAria: "Breadcrumb",
  userGuide: "User guide",
  usingApps: "Using the apps",
  eyebrow: "USER GUIDE · APPS",
  findIt: "Find it:",
  about: (name: string) => `About ${name} →`,
  noGuide: "A step-by-step guide for this app is still being written.",
  goodToKnow: "Good to know",
};

const copy = {
  en,
  es: {
    using: (name: string) => `Usar ${name}`,
    breadcrumbAria: "Ruta de navegación",
    userGuide: "Guía de usuario",
    usingApps: "Usar las aplicaciones",
    eyebrow: "GUÍA DE USUARIO · APLICACIONES",
    findIt: "Dónde encontrarla:",
    about: (name: string) => `Acerca de ${name} →`,
    noGuide: "Todavía se está escribiendo una guía paso a paso para esta aplicación.",
    goodToKnow: "Conviene saber",
  },
  de: {
    using: (name: string) => `${name} nutzen`,
    breadcrumbAria: "Brotkrümelnavigation",
    userGuide: "Benutzerhandbuch",
    usingApps: "Apps nutzen",
    eyebrow: "BENUTZERHANDBUCH · APPS",
    findIt: "Zu finden unter:",
    about: (name: string) => `Über ${name} →`,
    noGuide: "Eine Schritt-für-Schritt-Anleitung für diese App wird noch geschrieben.",
    goodToKnow: "Gut zu wissen",
  },
} satisfies Record<Lang, typeof en>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const lang = await getLang(params);
  const app = osContent(lang).getApp(slug);
  return app
    ? {
        title: copy[lang].using(app.name),
        description: app.tagline,
        alternates: alternates(lang, `/elara-os/user-guide/apps/${slug}`),
      }
    : {};
}

export default async function AppGuidePage({ params }: Props) {
  const { slug } = await params;
  const lang = await getLang(params);
  const c = copy[lang];
  const { apps, getApp } = osContent(lang);
  const app = getApp(slug);
  if (!app) notFound();

  const i = apps.findIndex((a) => a.slug === slug);
  const prev = apps[i - 1];
  const next = apps[i + 1];

  return (
    <>
      <nav className="crumbs" aria-label={c.breadcrumbAria}>
        <Link href={lp(lang, "/elara-os/user-guide")}>{c.userGuide}</Link><span>/</span><span>{c.usingApps}</span>
      </nav>
      <PageHeader eyebrow={c.eyebrow} title={c.using(app.name)} lede={app.tagline}>
        <div className="meta-row">
          {app.launch ? <><span>{c.findIt}</span><code>{app.launch}</code></> : null}
          <Link href={lp(lang, `/elara-os/apps/${app.slug}`)}>{c.about(app.name)}</Link>
        </div>
      </PageHeader>

      {app.tasks.length === 0 ? (
        <section className="doc-section"><p>{c.noGuide}</p></section>
      ) : (
        app.tasks.map((t, k) => <TaskBlock key={t.title} task={t} index={k} />)
      )}

      {app.limits && app.limits.length > 0 ? (
        <section className="doc-section">
          <h2>{c.goodToKnow}</h2>
          <ul className="bullets">
            {app.limits.map((l, k) => <li key={k}>{l}</li>)}
          </ul>
        </section>
      ) : null}

      <div className="pager">
        {prev ? <Link href={lp(lang, `/elara-os/user-guide/apps/${prev.slug}`)}>← {prev.name}</Link> : <span />}
        {next ? <Link href={lp(lang, `/elara-os/user-guide/apps/${next.slug}`)}>{next.name} →</Link> : <span />}
      </div>
    </>
  );
}

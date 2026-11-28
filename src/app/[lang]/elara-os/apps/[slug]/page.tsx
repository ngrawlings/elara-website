import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/os/PageHeader";
import { StatusBadge } from "@/components/os/StatusBadge";
import { CATEGORY_LABEL, osContent } from "@/content/elara-os";
import { alternates, getLang, locales, lp, type Lang } from "@/i18n/config";

type Props = { params: Promise<{ lang: string; slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((lang) => osContent(lang).apps.map((a) => ({ lang, slug: a.slug })));
}

const en = {
  breadcrumbAria: "Breadcrumb",
  apps: "Apps",
  eyebrow: "ELARA OS",
  bundled: "Bundled with Elara OS",
  standalone: "Standalone .eos package",
  overview: "Overview",
  status: "Status",
  features: "Features",
  howTo: "How to",
  stepByStep: "Step-by-step guide →",
  limits: "Known limits",
};

const copy = {
  en,
  es: {
    breadcrumbAria: "Ruta de navegación",
    apps: "Aplicaciones",
    eyebrow: "ELARA OS",
    bundled: "Incluida con Elara OS",
    standalone: "Paquete .eos independiente",
    overview: "Resumen",
    status: "Estado",
    features: "Funciones",
    howTo: "Cómo hacerlo",
    stepByStep: "Guía paso a paso →",
    limits: "Límites conocidos",
  },
  de: {
    breadcrumbAria: "Brotkrümelnavigation",
    apps: "Apps",
    eyebrow: "ELARA OS",
    bundled: "Mit Elara OS mitgeliefert",
    standalone: "Eigenständiges .eos-Paket",
    overview: "Überblick",
    status: "Status",
    features: "Funktionen",
    howTo: "So geht’s",
    stepByStep: "Schritt-für-Schritt-Anleitung →",
    limits: "Bekannte Grenzen",
  },
} satisfies Record<Lang, typeof en>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const lang = await getLang(params);
  const app = osContent(lang).getApp(slug);
  return app
    ? { title: app.name, description: app.tagline, alternates: alternates(lang, `/elara-os/apps/${slug}`) }
    : {};
}

export default async function AppPage({ params }: Props) {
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
    <article className="doc-article" style={{ maxWidth: 860 }}>
      <nav className="crumbs" aria-label={c.breadcrumbAria}>
        <Link href={lp(lang, "/elara-os/apps")}>{c.apps}</Link><span>/</span><span>{app.name}</span>
      </nav>
      <PageHeader eyebrow={`${c.eyebrow} · ${CATEGORY_LABEL[lang][app.category].toUpperCase()}`} title={app.name} lede={app.tagline}>
        <div className="meta-row">
          <StatusBadge status={app.status} lang={lang} />
          <span>{app.distribution === "bundled" ? c.bundled : c.standalone}</span>
          {app.launch ? <code>{app.launch}</code> : null}
        </div>
      </PageHeader>

      <section className="doc-section">
        <h2>{c.overview}</h2>
        <p>{app.summary}</p>
        {app.statusNote ? (
          <aside className="callout">
            <strong>{c.status}</strong>
            <p>{app.statusNote}</p>
          </aside>
        ) : null}
      </section>

      <section className="doc-section">
        <h2>{c.features}</h2>
        <ul className="bullets">
          {app.features.map((f, k) => <li key={k}>{f}</li>)}
        </ul>
      </section>

      {app.tasks.length > 0 ? (
        <section className="doc-section">
          <h2>{c.howTo}</h2>
          <ul className="bullets">
            {app.tasks.map((t) => <li key={t.title}>{t.title}</li>)}
          </ul>
          <p>
            <Link className="button button--secondary" href={lp(lang, `/elara-os/user-guide/apps/${app.slug}`)}>
              {c.stepByStep}
            </Link>
          </p>
        </section>
      ) : null}

      {app.limits && app.limits.length > 0 ? (
        <section className="doc-section">
          <h2>{c.limits}</h2>
          <ul className="bullets">
            {app.limits.map((l, k) => <li key={k}>{l}</li>)}
          </ul>
        </section>
      ) : null}

      <div className="pager">
        {prev ? <Link href={lp(lang, `/elara-os/apps/${prev.slug}`)}>← {prev.name}</Link> : <span />}
        {next ? <Link href={lp(lang, `/elara-os/apps/${next.slug}`)}>{next.name} →</Link> : <span />}
      </div>
    </article>
  );
}

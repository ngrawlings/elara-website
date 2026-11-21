import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/os/PageHeader";
import { StatusBadge } from "@/components/os/StatusBadge";
import { apps, getApp } from "@/content/elara-os";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return apps.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const app = getApp(slug);
  return app ? { title: app.name, description: app.tagline } : {};
}

export default async function AppPage({ params }: Props) {
  const { slug } = await params;
  const app = getApp(slug);
  if (!app) notFound();

  const i = apps.findIndex((a) => a.slug === slug);
  const prev = apps[i - 1];
  const next = apps[i + 1];

  return (
    <article className="doc-article" style={{ maxWidth: 860 }}>
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href="/elara-os/apps">Apps</Link><span>/</span><span>{app.name}</span>
      </nav>
      <PageHeader eyebrow={`ELARA OS · ${app.category.toUpperCase()}`} title={app.name} lede={app.tagline}>
        <div className="meta-row">
          <StatusBadge status={app.status} />
          <span>{app.distribution === "bundled" ? "Bundled with Elara OS" : "Standalone .eos package"}</span>
          {app.launch ? <code>{app.launch}</code> : null}
        </div>
      </PageHeader>

      <section className="doc-section">
        <h2>Overview</h2>
        <p>{app.summary}</p>
        {app.statusNote ? (
          <aside className="callout">
            <strong>Status</strong>
            <p>{app.statusNote}</p>
          </aside>
        ) : null}
      </section>

      <section className="doc-section">
        <h2>Features</h2>
        <ul className="bullets">
          {app.features.map((f, k) => <li key={k}>{f}</li>)}
        </ul>
      </section>

      {app.tasks.length > 0 ? (
        <section className="doc-section">
          <h2>How to</h2>
          <ul className="bullets">
            {app.tasks.map((t) => <li key={t.title}>{t.title}</li>)}
          </ul>
          <p>
            <Link className="button button--secondary" href={`/elara-os/user-guide/apps/${app.slug}`}>
              Step-by-step guide →
            </Link>
          </p>
        </section>
      ) : null}

      {app.limits && app.limits.length > 0 ? (
        <section className="doc-section">
          <h2>Known limits</h2>
          <ul className="bullets">
            {app.limits.map((l, k) => <li key={k}>{l}</li>)}
          </ul>
        </section>
      ) : null}

      <div className="pager">
        {prev ? <Link href={`/elara-os/apps/${prev.slug}`}>← {prev.name}</Link> : <span />}
        {next ? <Link href={`/elara-os/apps/${next.slug}`}>{next.name} →</Link> : <span />}
      </div>
    </article>
  );
}

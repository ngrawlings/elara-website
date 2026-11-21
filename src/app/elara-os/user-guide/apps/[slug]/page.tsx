import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/os/PageHeader";
import { TaskBlock } from "@/components/os/TaskBlock";
import { apps, getApp } from "@/content/elara-os";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return apps.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const app = getApp(slug);
  return app ? { title: `Using ${app.name}`, description: app.tagline } : {};
}

export default async function AppGuidePage({ params }: Props) {
  const { slug } = await params;
  const app = getApp(slug);
  if (!app) notFound();

  const i = apps.findIndex((a) => a.slug === slug);
  const prev = apps[i - 1];
  const next = apps[i + 1];

  return (
    <>
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href="/elara-os/user-guide">User guide</Link><span>/</span><span>Using the apps</span>
      </nav>
      <PageHeader eyebrow="USER GUIDE · APPS" title={`Using ${app.name}`} lede={app.tagline}>
        <div className="meta-row">
          {app.launch ? <><span>Find it:</span><code>{app.launch}</code></> : null}
          <Link href={`/elara-os/apps/${app.slug}`}>About {app.name} →</Link>
        </div>
      </PageHeader>

      {app.tasks.length === 0 ? (
        <section className="doc-section"><p>A step-by-step guide for this app is still being written.</p></section>
      ) : (
        app.tasks.map((t, k) => <TaskBlock key={t.title} task={t} index={k} />)
      )}

      {app.limits && app.limits.length > 0 ? (
        <section className="doc-section">
          <h2>Good to know</h2>
          <ul className="bullets">
            {app.limits.map((l, k) => <li key={k}>{l}</li>)}
          </ul>
        </section>
      ) : null}

      <div className="pager">
        {prev ? <Link href={`/elara-os/user-guide/apps/${prev.slug}`}>← {prev.name}</Link> : <span />}
        {next ? <Link href={`/elara-os/user-guide/apps/${next.slug}`}>{next.name} →</Link> : <span />}
      </div>
    </>
  );
}

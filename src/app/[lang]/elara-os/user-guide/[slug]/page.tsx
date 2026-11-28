import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GuideBody } from "@/components/os/GuideBody";
import { PageHeader } from "@/components/os/PageHeader";
import { GROUP_LABEL, osContent } from "@/content/elara-os";
import { alternates, getLang, locales, lp, type Lang } from "@/i18n/config";

type Props = { params: Promise<{ lang: string; slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((lang) => osContent(lang).guides.map((g) => ({ lang, slug: g.slug })));
}

const en = {
  breadcrumbAria: "Breadcrumb",
  userGuide: "User guide",
  eyebrow: "USER GUIDE",
  related: "Related apps",
};

const copy = {
  en,
  es: {
    breadcrumbAria: "Ruta de navegación",
    userGuide: "Guía de usuario",
    eyebrow: "GUÍA DE USUARIO",
    related: "Aplicaciones relacionadas",
  },
  de: {
    breadcrumbAria: "Brotkrümelnavigation",
    userGuide: "Benutzerhandbuch",
    eyebrow: "BENUTZERHANDBUCH",
    related: "Passende Apps",
  },
} satisfies Record<Lang, typeof en>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const lang = await getLang(params);
  const g = osContent(lang).getGuide(slug);
  return g
    ? { title: g.title, description: g.summary, alternates: alternates(lang, `/elara-os/user-guide/${slug}`) }
    : {};
}

export default async function GuidePage({ params }: Props) {
  const { slug } = await params;
  const lang = await getLang(params);
  const c = copy[lang];
  const { guides, getGuide, getApp } = osContent(lang);
  const guide = getGuide(slug);
  if (!guide) notFound();

  const i = guides.findIndex((g) => g.slug === slug);
  const prev = guides[i - 1];
  const next = guides[i + 1];
  const related = (guide.apps ?? []).map(getApp).filter((a) => a !== undefined);
  const groupLabel = GROUP_LABEL[lang][guide.group];

  return (
    <>
      <nav className="crumbs" aria-label={c.breadcrumbAria}>
        <Link href={lp(lang, "/elara-os/user-guide")}>{c.userGuide}</Link><span>/</span><span>{groupLabel}</span>
      </nav>
      <PageHeader eyebrow={`${c.eyebrow} · ${groupLabel.toUpperCase()}`} title={guide.title} lede={guide.summary} />
      <GuideBody sections={guide.sections} />
      {related.length > 0 ? (
        <section className="doc-section">
          <h2>{c.related}</h2>
          <div className="filter-row">
            {related.map((a) => (
              <Link key={a.slug} href={lp(lang, `/elara-os/user-guide/apps/${a.slug}`)}>{a.name}</Link>
            ))}
          </div>
        </section>
      ) : null}
      <div className="pager">
        {prev ? <Link href={lp(lang, `/elara-os/user-guide/${prev.slug}`)}>← {prev.title}</Link> : <span />}
        {next ? <Link href={lp(lang, `/elara-os/user-guide/${next.slug}`)}>{next.title} →</Link> : <span />}
      </div>
    </>
  );
}

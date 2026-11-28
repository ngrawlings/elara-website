import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InvestorShow } from "@/components/slideshow/InvestorShow";
import { getLang } from "@/i18n/config";

const title = "Investor & Partnership Information";
const description =
  "The Elara ecosystem of cooperating enterprises, the risk and reward of each, and the current partnership opportunity with Elara Computers.";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title,
    description,
    alternates: { canonical: "/slideshow/investors" },
    /* Unlisted while under review: not linked, not in the sitemap. */
    robots: { index: false, follow: false },
  };
}

export default async function InvestorSlideshow({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await getLang(params);
  // English only until the show is approved; the Spanish and German versions come later.
  if (lang !== "en") notFound();
  return <InvestorShow lang={lang} />;
}

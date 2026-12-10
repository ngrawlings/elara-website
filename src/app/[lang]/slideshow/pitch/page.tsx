import type { Metadata } from "next";
import { PitchShow } from "@/components/slideshow/PitchShow";
import { getLang } from "@/i18n/config";

const title = "Elara in Four Minutes";
const description =
  "The Elara computer and its security in four minutes, future plans for a chip for native Elara Parallel Assembly execution, and the current opportunity with Elara Computers.";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title,
    description,
    /* Every language serves the English show for now, so the English page is canonical for all three. */
    alternates: { canonical: "/slideshow/pitch" },
    /* Unlisted while under review: not linked, not in the sitemap. */
    robots: { index: false, follow: false },
  };
}

export default async function PitchSlideshow({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await getLang(params);
  // English for now: /es and /de play the English show (narration, captions and scene text) with the
  // player's own controls in the page language, until the user asks for the translations.
  return <PitchShow lang={lang} />;
}

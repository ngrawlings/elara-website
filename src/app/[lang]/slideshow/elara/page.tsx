import type { Metadata } from "next";
import { MythShow } from "@/components/slideshow/MythShow";
import { getLang } from "@/i18n/config";

/* The narration is recorded in English only, so this show has no Spanish version yet. */
export const dynamicParams = false;
export function generateStaticParams() {
  return [{ lang: "en" }];
}

const title = "Who was Elara?";
const description = "The Greek myth behind the name: a princess hidden from a goddess, a giant born of the earth, and a small moon that carries her name.";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  await getLang(params);
  return {
    title,
    description,
    alternates: { canonical: "/slideshow/elara" },
    openGraph: {
      title,
      description: "A narrated three-minute animation of the Greek myth behind the name Elara.",
      siteName: "Elara",
      type: "website",
      url: "/slideshow/elara",
      images: [{ url: "/opengraph-image.png", width: 1200, height: 630 }],
    },
  };
}

export default async function ElaraMythShow({ params }: { params: Promise<{ lang: string }> }) {
  await getLang(params);
  return <MythShow />;
}

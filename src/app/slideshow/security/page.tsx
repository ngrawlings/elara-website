import type { Metadata } from "next";
import { Slideshow } from "@/components/slideshow/Slideshow";

export const metadata: Metadata = {
  title: "Why Elara is secure",
  description: "A short animated explanation of how Elara isolates programs by design.",
  robots: { index: false, follow: false },
};

export default function SecuritySlideshow() {
  return <Slideshow />;
}

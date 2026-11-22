import { FeatureGrid } from "@/components/FeatureGrid";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { Navigation } from "@/components/Navigation";
import { OsTeaser } from "@/components/OsTeaser";
import { SecurityRoadmap } from "@/components/SecurityRoadmap";
import { Splash } from "@/components/Splash";
import { getLang } from "@/i18n/config";

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await getLang(params);
  return (
    <main id="home">
      <Splash />
      <Navigation lang={lang} />
      <Hero lang={lang} />
      <FeatureGrid lang={lang} />
      <OsTeaser lang={lang} />
      <SecurityRoadmap lang={lang} />
      <Footer lang={lang} />
    </main>
  );
}

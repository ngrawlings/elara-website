import { FeatureGrid } from "@/components/FeatureGrid";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { Navigation } from "@/components/Navigation";
import { OsTeaser } from "@/components/OsTeaser";
import { SecurityRoadmap } from "@/components/SecurityRoadmap";

export default function Home() {
  return (
    <main>
      <Navigation />
      <Hero />
      <FeatureGrid />
      <OsTeaser />
      <SecurityRoadmap />
      <Footer />
    </main>
  );
}

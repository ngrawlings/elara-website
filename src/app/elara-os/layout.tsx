import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Navigation } from "@/components/Navigation";
import { OsSubNav } from "@/components/os/OsSubNav";

export const metadata: Metadata = {
  title: { default: "Elara OS", template: "%s · Elara OS" },
  description:
    "Elara OS: an authority-based operating system with a native glass desktop, a full app set and a command line, built on the Elara worker model.",
};

export default function ElaraOsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navigation />
      <main className="section-shell os-page">
        <OsSubNav />
        {children}
      </main>
      <Footer />
    </>
  );
}

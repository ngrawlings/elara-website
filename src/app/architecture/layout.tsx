import type { Metadata } from "next";
import { ArchSubNav } from "@/components/arch/ArchSubNav";
import { Footer } from "@/components/Footer";
import { Navigation } from "@/components/Navigation";

export const metadata: Metadata = {
  title: { default: "Architecture", template: "%s · Elara Architecture" },
  description:
    "How the Elara Parallel Assembly (EPA) virtual machine works: execution model, instruction set, memory, messaging, security, language and silicon status.",
};

export default function ArchitectureLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navigation />
      <main className="section-shell os-page">
        <ArchSubNav />
        {children}
      </main>
      <Footer />
    </>
  );
}

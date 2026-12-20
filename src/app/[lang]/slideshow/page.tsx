import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { GlassPanel } from "@/components/GlassPanel";
import { Navigation } from "@/components/Navigation";
import { PageHeader } from "@/components/os/PageHeader";
import { narratedSeconds } from "@/content/slideshow";
import { HW_SECONDS, HW_SECONDS_DE, HW_SECONDS_ES } from "@/content/slideshow/hardware-1";
import { INV_SECONDS, INV_SECONDS_DE, INV_SECONDS_ES } from "@/content/slideshow/investors-1";
import { CONTRACT_SECONDS, CONTRACT_SECONDS_DE, CONTRACT_SECONDS_ES } from "@/content/slideshow/contract-1";
import { PITCH_SECONDS, PITCH_SECONDS_DE, PITCH_SECONDS_ES } from "@/content/slideshow/pitch-1";
import { mythFor } from "@/content/slideshow/myth";
import { alternates, getLang, lp, type Lang } from "@/i18n/config";

type Card = { href: string; title: string; text: string; seconds: (lang: Lang) => number };

const copy = {
  en: {
    eyebrow: "ELARA · SLIDE SHOWS",
    title: "Narrated slide shows",
    lede: "Short animated films about how Elara works and where its name comes from. Each one is narrated in English, Spanish and German, with captions.",
    meta: (m: number) => `Slide show · about ${m} min`,
    watch: "Watch →",
    shows: [
      ["/slideshow/elara-introduction", "Elara in Three Minutes", "A short introduction to the Elara platform: the computer and its security, Elara Computers, and the plans for a future chip."],
      ["/slideshow/elara-contract", "Elara Contract", "Custom business software for virtual Elara phones: design your application free, test it free on two virtual phones, and pay only to deploy it."],
      ["/slideshow/security", "Why Elara is secure", "How programs are isolated by design: private worlds, tickets instead of addresses, one owner per object and messages the machine signs."],
      ["/slideshow/hardware", "Beyond Hardware Trust", "What if the hardware itself cannot be trusted? How Elara separates computation from communication and limits what a compromised component can do."],
      ["/slideshow/investors", "Investor & Partnership Information", "The Elara ecosystem of four cooperating enterprises, the risk and reward of each, and the current opportunity to partner with Elara Computers."],
      ["/slideshow/elara", "Who was Elara?", "The Greek myth behind the name: a princess hidden from a goddess, a giant born of the earth, and a small moon of Jupiter."],
    ],
  },
  es: {
    eyebrow: "ELARA · PRESENTACIONES",
    title: "Presentaciones narradas",
    lede: "Pequeñas películas animadas sobre cómo funciona Elara y de dónde viene su nombre. Todas están narradas en inglés, español y alemán, con subtítulos.",
    meta: (m: number) => `Presentación · unos ${m} min`,
    watch: "Ver →",
    shows: [
      ["/slideshow/elara-introduction", "Elara en tres minutos", "Una breve introducción a la plataforma Elara: el ordenador y su seguridad, Elara Computers y los planes para un futuro chip."],
      ["/slideshow/elara-contract", "Elara Contract", "Software empresarial a medida para teléfonos Elara virtuales: diseña tu aplicación gratis, pruébala gratis en dos teléfonos virtuales y paga solo para implantarla."],
      ["/slideshow/security", "Por qué Elara es segura", "Cómo se aíslan los programas por diseño: mundos privados, tickets en lugar de direcciones, un solo dueño por objeto y mensajes que firma la máquina."],
      ["/slideshow/hardware", "Más allá de la confianza en el hardware", "¿Y si no se puede confiar en el propio hardware? Cómo Elara separa el cálculo de la comunicación y limita lo que puede hacer un componente comprometido."],
      ["/slideshow/investors", "Información para inversores y socios", "El ecosistema Elara de cuatro empresas que cooperan, el riesgo y la recompensa de cada una y la oportunidad actual de colaborar con Elara Computers."],
      ["/slideshow/elara", "¿Quién fue Elara?", "El mito griego detrás del nombre: una princesa oculta de una diosa, un gigante nacido de la tierra y una pequeña luna de Júpiter."],
    ],
  },
  de: {
    eyebrow: "ELARA · DIASHOWS",
    title: "Diashows mit Erzählstimme",
    lede: "Kurze Animationsfilme darüber, wie Elara funktioniert und woher sein Name kommt. Alle sind auf Englisch, Spanisch und Deutsch erzählt, mit Untertiteln.",
    meta: (m: number) => `Diashow · etwa ${m} Min.`,
    watch: "Ansehen →",
    shows: [
      ["/slideshow/elara-introduction", "Elara in drei Minuten", "Eine kurze Einführung in die Elara-Plattform: der Computer und seine Sicherheit, Elara Computers und die Pläne für einen künftigen Chip."],
      ["/slideshow/elara-contract", "Elara Contract", "Maßgeschneiderte Unternehmenssoftware für virtuelle Elara-Telefone: Entwirf deine Anwendung kostenlos, teste sie kostenlos auf zwei virtuellen Telefonen und zahle erst für den Einsatz."],
      ["/slideshow/security", "Warum Elara sicher ist", "Wie Programme von Grund auf isoliert werden: private Welten, Tickets statt Adressen, ein Besitzer pro Objekt und Nachrichten, die die Maschine stempelt."],
      ["/slideshow/hardware", "Jenseits des Hardware-Vertrauens", "Was, wenn man der Hardware selbst nicht vertrauen kann? Wie Elara Berechnung und Kommunikation trennt und begrenzt, was eine kompromittierte Komponente tun kann."],
      ["/slideshow/investors", "Informationen für Investoren und Partner", "Das Elara-Ökosystem aus vier kooperierenden Unternehmen, Risiko und Chancen jedes einzelnen und die aktuelle Möglichkeit, Partner von Elara Computers zu werden."],
      ["/slideshow/elara", "Wer war Elara?", "Der griechische Mythos hinter dem Namen: eine Prinzessin, vor einer Göttin versteckt, ein Riese aus der Erde und ein kleiner Mond des Jupiter."],
    ],
  },
} satisfies Record<Lang, { eyebrow: string; title: string; lede: string; meta: (m: number) => string; watch: string; shows: string[][] }>;

/** Runtime of each show's narration in a language, in seconds. */
const SECONDS: Record<string, (lang: Lang) => number> = {
  "/slideshow/elara-introduction": (lang) => ({ en: PITCH_SECONDS, es: PITCH_SECONDS_ES, de: PITCH_SECONDS_DE })[lang],
  "/slideshow/elara-contract": (lang) => ({ en: CONTRACT_SECONDS, es: CONTRACT_SECONDS_ES, de: CONTRACT_SECONDS_DE })[lang],
  "/slideshow/security": (lang) => narratedSeconds(lang),
  "/slideshow/hardware": (lang) => ({ en: HW_SECONDS, es: HW_SECONDS_ES, de: HW_SECONDS_DE })[lang],
  "/slideshow/investors": (lang) => ({ en: INV_SECONDS, es: INV_SECONDS_ES, de: INV_SECONDS_DE })[lang],
  "/slideshow/elara": (lang) => mythFor(lang).seconds,
};

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await getLang(params);
  const t = copy[lang];
  return { title: t.title, description: t.lede, alternates: alternates(lang, "/slideshow") };
}

export default async function SlideshowIndex({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await getLang(params);
  const t = copy[lang];
  const cards: Card[] = t.shows.map(([href, title, text]) => ({ href, title, text, seconds: SECONDS[href] }));
  return (
    <>
      <Navigation lang={lang} />
      <main className="section-shell os-page">
        <PageHeader eyebrow={t.eyebrow} title={t.title} lede={t.lede} />
        <div className="link-grid show-index">
          {cards.map((c) => (
            <Link key={c.href} href={lp(lang, c.href)}>
              <GlassPanel className="link-card show-card" variant="subtle">
                <div>
                  <span className="show-meta">{t.meta(Math.max(1, Math.round(c.seconds(lang) / 60)))}</span>
                  <h3>{c.title}</h3>
                  <p>{c.text}</p>
                </div>
                <span className="more">{t.watch}</span>
              </GlassPanel>
            </Link>
          ))}
        </div>
      </main>
      <Footer lang={lang} />
    </>
  );
}

import type { Lang } from "@/i18n/config";

export type Category = { slug: string; name: Record<Lang, string>; blurb: Record<Lang, string> };

/** The forum's fixed categories. A slug, once used, must never change: topics store it. */
export const CATEGORIES: Category[] = [
  {
    slug: "polls",
    name: { en: "Polls and roadmap", es: "Encuestas y hoja de ruta", de: "Umfragen und Roadmap" },
    blurb: {
      en: "Vote on which capabilities and apps the Elara team builds next.",
      es: "Vota qué funciones y aplicaciones desarrollará después el equipo de Elara.",
      de: "Stimmen Sie ab, welche Funktionen und Apps das Elara-Team als Nächstes baut.",
    },
  },
  {
    slug: "getting-started",
    name: { en: "Getting started", es: "Primeros pasos", de: "Erste Schritte" },
    blurb: {
      en: "Installing Elara OS, first boot, the desktop and finding your way around.",
      es: "Instalar Elara OS, el primer arranque, el escritorio y cómo orientarse.",
      de: "Elara OS installieren, der erste Start, der Desktop und sich zurechtfinden.",
    },
  },
  {
    slug: "using-elara-os",
    name: { en: "Using Elara OS", es: "Usar Elara OS", de: "Elara OS verwenden" },
    blurb: {
      en: "Apps, settings, users, files, networking and the command line.",
      es: "Aplicaciones, ajustes, usuarios, archivos, red y línea de comandos.",
      de: "Apps, Einstellungen, Benutzer, Dateien, Netzwerk und Kommandozeile.",
    },
  },
  {
    slug: "developing",
    name: { en: "Developing with E", es: "Desarrollar con E", de: "Entwickeln mit E" },
    blurb: {
      en: "The E language, the standard library, building apps, services and packages.",
      es: "El lenguaje E, la biblioteca estándar y cómo crear aplicaciones, servicios y paquetes.",
      de: "Die Sprache E, die Standardbibliothek, Apps, Dienste und Pakete bauen.",
    },
  },
  {
    slug: "bugs",
    name: { en: "Bug reports", es: "Errores", de: "Fehlerberichte" },
    blurb: {
      en: "Something not working as it should. Say what you did, what you expected and what happened.",
      es: "Algo no funciona como debería. Cuenta qué hiciste, qué esperabas y qué pasó.",
      de: "Etwas funktioniert nicht wie erwartet. Was haben Sie getan, was erwartet, was ist passiert?",
    },
  },
  {
    slug: "general",
    name: { en: "General and ideas", es: "General e ideas", de: "Allgemeines und Ideen" },
    blurb: {
      en: "Anything else about Elara, and suggestions for what comes next.",
      es: "Todo lo demás sobre Elara y sugerencias para lo que viene.",
      de: "Alles andere rund um Elara und Vorschläge für das, was kommt.",
    },
  },
];

export const categoryBySlug = (slug: string) => CATEGORIES.find((c) => c.slug === slug);

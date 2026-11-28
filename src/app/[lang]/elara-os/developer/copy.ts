import type { DevGroup } from "@/content/developer/types";
import type { Lang } from "@/i18n/config";

type Copy = {
  eyebrow: string;
  title: string;
  headline: string;
  lede: string;
  readMore: string;
  note: string;
  prev: string;
  next: string;
  pagerAria: string;
  groups: Record<DevGroup, string>;
  groupIntro: Record<DevGroup, string>;
};

const en: Copy = {
  eyebrow: "ELARA OS · DEVELOPERS",
  title: "Developer guide",
  headline: "Write software for Elara OS.",
  lede: "Everything on Elara OS, from the kernel services to the desktop, the browser and the other programming languages, is written in E. This guide introduces E, shows a Hello, world for every kind of program, and documents the standard library and the OS types.",
  readMore: "Read →",
  note: "Written from the Elara source on 28 November 2026. Statuses are conservative: working means it is built and tested; partial means it works with stated gaps; planned means it is not built yet.",
  prev: "← Previous",
  next: "Next →",
  pagerAria: "Previous and next page",
  groups: { start: "Start here", apps: "Hello, world", language: "The E language", reference: "Reference" },
  groupIntro: {
    start: "What E is, why everything on Elara is built on it, and how a program is built, packaged and installed.",
    apps: "A complete program for each kind of Elara OS software, with its install script.",
    language: "The E language from the ground up: types and control flow, state and memory, messages, and safety.",
    reference: "The OS message types, the standard library, recipes from real code and the mistakes to avoid.",
  },
};

const es: Copy = {
  eyebrow: "ELARA OS · DESARROLLADORES",
  title: "Guía para desarrolladores",
  headline: "Escribe software para Elara OS.",
  lede: "Todo en Elara OS, desde los servicios del núcleo hasta el escritorio, el navegador y los demás lenguajes de programación, está escrito en E. Esta guía presenta E, muestra un «Hola, mundo» para cada tipo de programa y documenta la biblioteca estándar y los tipos del sistema operativo.",
  readMore: "Leer →",
  note: "Escrito a partir del código fuente de Elara el 28 de noviembre de 2026. Los estados son conservadores: «funciona» significa que está construido y probado; «parcial», que funciona con limitaciones indicadas; «planificado», que aún no está construido.",
  prev: "← Anterior",
  next: "Siguiente →",
  pagerAria: "Página anterior y siguiente",
  groups: { start: "Empieza aquí", apps: "Hola, mundo", language: "El lenguaje E", reference: "Referencia" },
  groupIntro: {
    start: "Qué es E, por qué todo en Elara se construye sobre él y cómo se compila, empaqueta e instala un programa.",
    apps: "Un programa completo para cada tipo de software de Elara OS, con su script de instalación.",
    language: "El lenguaje E desde la base: tipos y control de flujo, estado y memoria, mensajes y seguridad.",
    reference: "Los tipos de mensaje del sistema, la biblioteca estándar, recetas de código real y los errores que conviene evitar.",
  },
};

const de: Copy = {
  eyebrow: "ELARA OS · ENTWICKLER",
  title: "Entwicklerhandbuch",
  headline: "Software für Elara OS schreiben.",
  lede: "Alles in Elara OS, von den Kerndiensten über den Desktop und den Browser bis zu den anderen Programmiersprachen, ist in E geschrieben. Dieses Handbuch stellt E vor, zeigt ein „Hallo, Welt“ für jede Art von Programm und dokumentiert die Standardbibliothek und die Typen des Betriebssystems.",
  readMore: "Lesen →",
  note: "Auf Grundlage des Elara-Quellcodes am 28. November 2026 geschrieben. Die Statusangaben sind zurückhaltend: „funktioniert“ heißt gebaut und getestet, „teilweise“ heißt, es funktioniert mit genannten Lücken, „geplant“ heißt, es ist noch nicht gebaut.",
  prev: "← Zurück",
  next: "Weiter →",
  pagerAria: "Vorherige und nächste Seite",
  groups: { start: "Erste Schritte", apps: "Hallo, Welt", language: "Die Sprache E", reference: "Referenz" },
  groupIntro: {
    start: "Was E ist, warum bei Elara alles darauf aufbaut und wie ein Programm gebaut, verpackt und installiert wird.",
    apps: "Ein vollständiges Programm für jede Art von Elara-OS-Software, mit seinem Installationsskript.",
    language: "Die Sprache E von Grund auf: Typen und Kontrollfluss, Zustand und Speicher, Nachrichten und Sicherheit.",
    reference: "Die Nachrichtentypen des Systems, die Standardbibliothek, Rezepte aus echtem Code und Fehler, die du vermeiden solltest.",
  },
};

export const devCopy: Record<Lang, Copy> = { en, es, de };

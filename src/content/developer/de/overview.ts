import type { Block } from "../types";

/** Blocks shown on the developer guide's landing page, above the page index. */
export const overview: Block[] = [
  {
    kind: "cards",
    heading: "Wo du anfängst",
    cards: [
      {
        title: "Neu bei Elara",
        body: "Lies „Einführung in E“, dann „Bauen und installieren“, und schreibe danach den Befehl „Hallo, Welt“. Er ist das kürzeste vollständige Programm und zeigt den ganzen Ablauf vom Quellcode bis zum installierten Programm.",
      },
      {
        title: "Eine App bauen",
        body: "„Programmarten“ vergleicht die vier Arten von Programmen. Jedes „Hallo, Welt“ ist ein vollständiges Projekt mit seinem Installationsskript, und „Beispiele“ enthält Rezepte für Dateien, Timer, Netzwerk und mehr.",
      },
      {
        title: "Etwas nachschlagen",
        body: "„OS-Typen“ listet die Nachrichten auf, die jede Befugnis annimmt und zurückgibt. Die Seite zur Standardbibliothek behandelt jedes Modul. „Häufige Fehler“ macht aus Compilerfehlern Lösungen.",
      },
    ],
  },
  {
    kind: "callout",
    title: "Wie dieser Leitfaden geprüft wurde",
    body: "Jedes E-Beispiel auf diesen Seiten kompiliert mit dem aktuellen E-Compiler (Toolchain-Build 61). Die „Hallo, Welt“-Programme wurden außerdem mit den Elara-Werkzeugen gebaut und in .eos-Pakete gepackt; für diesen Leitfaden wurden sie noch nicht vollständig auf Elara OS ausgeführt. Aussagen über die Sprache folgen dem Compiler, wo er und die schriftliche Spezifikation voneinander abweichen.",
  },
];

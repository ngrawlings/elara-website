import type { ArchPage } from "../types";

export const verification: ArchPage = {
  slug: "verification",
  nav: "Verifikation",
  title: "Verifikation und Status",
  headline: "Gemessen, mit markierten Grenzen.",
  lede:
    "Die Aussagen von Elara kommen mit ihren Belegen. Diese Seite listet auf, was gezählt wird, wie getestet wird, was die Tests nicht belegen und unter welchen Bedingungen das Projekt geteilt wird.",
  teaser: "Testzahlen, Benchmarks, Lizenz und was noch offen ist.",
  blocks: [
    {
      kind: "stats",
      heading: "Aus dem Quellcode gezählt",
      items: [
        { value: "184", label: "Einträge in der Befehlstabelle" },
        { value: "43.879", label: "Zeilen C in der virtuellen Maschine" },
        { value: "815", label: "Quelldateien des Betriebssystems in E (etwa 1,0 Mio. Zeilen)" },
        { value: "559", label: "Dateien der Hardware-Beschreibung (etwa 293.000 Zeilen)" },
      ],
      note: "Gezählt am 22. November 2026 bei Toolchain-Build 61 im Repository des Projekts. Das Repository hat seit dem 28. April 2026 etwa 4.100 Commits.",
    },
    {
      kind: "table",
      heading: "Wie getestet wird",
      columns: ["Ebene", "Was es ist", "Umfang"],
      rows: [
        ["C-Unit-Tests", "Native Tests für Speicher, Handles, Pools und Scheduler-Teile der virtuellen Maschine.", "228 Tests"],
        ["Fehlerproben", "Programme, die eine unzulässige Operation versuchen und nur bestehen, wenn die Maschine genau den erwarteten Fehler auslöst. Viele davon sind generierte Fuzz-Varianten.", "391 Probedateien, davon 198 Fuzz-Vorlagen"],
        ["Positive Kontrollen", "Programme, die sauber laufen müssen, um zu belegen, dass die Proben aus dem richtigen Grund scheitern.", "146 Dateien"],
        ["Tests für Sprache und Toolchain", "Programme in der Elara-Sprache, die überwiegend den selbst gehosteten Compiler, den Builder und die Kommandozeilenwerkzeuge prüfen.", "1.274 Dateien, davon 1.014 für die Toolchain"],
        ["Security Test Centre", "Ein Katalog von Angriffsproben für ein laufendes System, mit einem Host-Harness, das die Verweigerungsfälle ausführt.", "76 Proben und 2 Scans"],
        ["Prüfungen des Betriebssystems", "Prüfungen, die ein gebootetes Elara OS benötigen: Python-, Shell- und Tests innerhalb des Betriebssystems.", "133 externe und 51 im Betriebssystem"],
        ["Hardware-Simulation", "Testbenches für jede Hardware-Komponente und -Komposition sowie kernelübergreifende Paritätsprogramme gegen die virtuelle Maschine.", "Siehe Silizium"],
      ],
      note: "Die statischen Lints für den Befehlssatz und die Operandenformate laufen als Teil des Builds. Build-Profile mit Address- und Undefined-Behavior-Sanitizer existieren, aber es wurde kein Continuous-Integration-System gefunden, daher sind die Bestehensquoten der vollständigen Suite die, die die Entwickler zuletzt aufgezeichnet haben.",
    },
    {
      kind: "cards",
      heading: "Was die Tests nicht belegen",
      cards: [
        {
          title: "Getestet, nicht bewiesen",
          status: "partial",
          body: "Die Proben sind auf Scheitern ausgelegt und haben echte Defekte gefunden, die behoben wurden. Sie sind kein formaler Beweis, und das Projekt hat noch kein unabhängiges Sicherheitsaudit durchlaufen.",
        },
        {
          title: "Virtuelle Maschine, nicht Silizium",
          status: "partial",
          body: "Die Sicherheitstests laufen auf der virtuellen Maschine in Software. Das Hardware-Modell wird separat verifiziert, und ein Teil der Durchsetzung ist dort noch nicht gezeigt.",
        },
        {
          title: "Einige Ergebnisse stehen noch aus",
          status: "partial",
          body: "Ein aufgezeichneter Lauf aller Proben des Security Test Centre auf einem vollständig gebooteten Elara OS steht noch aus, und eine kleine Anzahl von Fehlerproben-Instanzen scheitert derzeit und wird gerade gesichtet.",
        },
      ],
    },
    {
      kind: "table",
      heading: "Leistung, wie das Projekt sie gemessen hat",
      intro: "Dies sind Messungen der Entwickler aus den eigenen Dokumenten des Projekts. Vergleiche nur mit Läufen auf derselben Maschine.",
      columns: ["Messung", "Ergebnis", "Hinweise"],
      rows: [
        ["Interpreterkosten pro Anweisung", "etwa 30 ns, gesenkt von etwa 190 ns", "September 2026, nach dem Tuning des Interpreters. Seit den späteren Änderungen am Befehlssatz nicht erneut gemessen."],
        ["Übergabe von Worker zu Worker", "etwa 7 µs (3,8 µs unmittelbar)", "100.000 Hin- und Rückwege durch einen Kernel."],
        ["Übergabe über Kernels hinweg", "etwa 17 µs", "Gleiche Methode."],
        ["Startkosten eines atomaren Tasks", "etwa 9,8 µs pro einzelner Einheit, 0,2 µs in Blöcken zu 64", "65.536 nahezu leere Einheiten."],
        ["Dichte des kompilierten Codes", "gleich oder unter der Anweisungszahl von x86-Code, kompiliert mit gcc -O2, auf den Benchmark-Kernels des Projekts", "Verglichen werden ausgeführte Anweisungszahlen, nicht die Zeit."],
      ],
      note: "Diese Zahlen beschreiben den Interpreter auf der eigenen Hardware der Entwickler und sind keine Aussage über absolute Geschwindigkeit. Ergebnisse zur Inferenz großer Modelle sind ausgelassen, weil sie aus der Zeit vor späteren Änderungen stammen und nicht erneut gemessen wurden.",
    },
    {
      kind: "cards",
      heading: "Bedingungen und Status",
      cards: [
        {
          title: "Lizenz",
          status: "working",
          body: "Elara ist proprietär: Alle Rechte sind vorbehalten, und es ist weder Open Source noch freie Software. Der Befehlssatz, die Opcodes und die Semantik sind gesondert als geschützte Architektur ausgewiesen. Es gibt noch keinen öffentlichen Prozess für Beiträge.",
        },
        {
          title: "Stabilität",
          status: "working",
          body: "Die virtuelle Maschine hat ihre Alpha-Phase hinter sich: Neue Arbeit gilt jetzt der Stabilität und Sicherheit, und der Befehlssatz ist stabil, aber nicht eingefroren. Die eigene Checkliste des Projekts verzeichnet 748 erledigte und 156 offene Punkte, und das Kriterium des Betriebssystems für sichere Updates für eine öffentliche Alpha ist noch nicht erfüllt.",
        },
        {
          title: "Termine",
          status: "planned",
          body: "Das Projekt dokumentiert keine Veröffentlichungstermine, und diese Website tut es auch nicht.",
        },
      ],
    },
  ],
};

import type { ArchPage } from "../types";

export const silicon: ArchPage = {
  slug: "silicon",
  nav: "Silizium",
  title: "Silizium",
  headline: "Ein Hardware-Design, das in der Simulation existiert.",
  lede:
    "Elara ist dafür entworfen, in Hardware zu laufen. Die virtuelle Maschine ist die Referenz dafür, wie sich die Maschine verhält, und eine Hardware-Beschreibung derselben Maschine wird gebaut und gegen sie verifiziert. Diese Seite sagt genau, wie weit das gediehen ist.",
  teaser: "Das Hardware-Design und eine ehrliche Statusleiter.",
  blocks: [
    {
      kind: "table",
      heading: "Die Statusleiter",
      intro: "Vom Quellcode bis zu einem Chip in jemandes Händen. Jede Sprosse hat eine andere Bedeutung, und wir trennen sie mit Absicht.",
      columns: ["Stufe", "Wo sie steht"],
      rows: [
        ["Hardware-Beschreibung (VHDL) existiert", "Ja. Etwa 160 Komponenten, 102 Kompositionen und 60 Schnittstellenpakete."],
        ["Besteht die Simulation", "Der Tracker des Projekts verzeichnet 156 von 160 Komponenten und 101 von 102 Integrationen als bestanden (26. Oktober 2026). Eine Integration ist als fehlgeschlagen verzeichnet."],
        ["Stimmt mit der virtuellen Maschine überein", "18 von 18 kernelübergreifenden Testprogrammen stimmen in der Simulation vollständig mit der virtuellen Maschine überein (20. November 2026). 143 von 146 Anweisungen wurden beim letzten Tabellen-Audit des Projekts über den integrierten Kern verifiziert; dieses Audit ist inzwischen hinter dem Befehlssatz zurückgeblieben."],
        ["Lässt sich synthetisieren und passt auf ein FPGA", "Nur eine Front-End-Syntheseprobe. Keine Ergebnisse zu Place-and-Route oder Timing."],
        ["Läuft auf einer FPGA-Platine", "Kein Nachweis im Projekt."],
        ["Bootet das echte Elara OS in Hardware oder deren Modell", "Noch nicht. Das Boot-Harness verwendet simulierte Meilensteine, und das echte Betriebssystem bootet auf der virtuellen Maschine."],
        ["Gefertigter Chip", "Nein. Das Projekt dokumentiert keine Foundry, keinen Prozessknoten, kein Tape-out und keine Die-Größe."],
      ],
      note: "Dies sind die eigenen Aufzeichnungen des Projekts, entnommen aus seinen eingecheckten Dokumenten zum Stand vom 22. November 2026, und sie wurden für diese Seite nicht erneut ausgeführt. Diese Website nennt keinen Zeitplan für das Silizium, weil das Projekt keinen dokumentiert.",
    },
    {
      kind: "cards",
      heading: "Das Design",
      cards: [
        {
          title: "Kern-Layout",
          status: "partial",
          body: "Das erste FPGA-Ziel sind acht schlanke Kern-Slots, mit zwei Engines voller Breite, die an die Slots 0 und 1 gebunden sind. Der Hardware-Baum wird Komponente für Komponente aufgebaut und definiert noch keinen einheitlichen Prozessor.",
        },
        {
          title: "Speicherhierarchie",
          status: "partial",
          body: "Drei Ebenen: kernnaher L1, L2 für den RAM der Worker-Kontexte und ein globaler On-Chip-L3-SRAM, der den Speicher für geteilte Datensätze und den Videospeicher hält, ohne Auslagerung in DRAM. Jeder laufende Kern besitzt genau eine Bindung an eine Speicherbank. Die erklärten Ziele des Projekts sind 128 MiB für das erste FPGA und 16 GiB für einen ersten kommerziellen Chip. Externer DRAM ist vorübergehend ein einzelner Kanal, und es ist noch kein Speicherbaustein ausgewählt.",
        },
        {
          title: "Chip-zu-Chip-Verbindungen",
          status: "partial",
          body: "Chips kommunizieren über eUCI, eine für Elara entworfene Protokollschicht auf Basis von UCIe, mit einer Daisy-Chain-Topologie, die in der Simulation verifiziert ist. Die physische UCIe-Verbindung ist nicht entworfen: Der Hersteller-Adapter und die physikalische Schicht müssen noch ausgewählt werden.",
        },
        {
          title: "Boot-Vertrauen und sichere Geräte",
          status: "partial",
          body: "Das Vertrauen beim Booten ist ein Hash-Vergleich mit einem Wert, den ein TPM hält, nachgebildet in Komponententests. Sichere Geräte sind als USB-Protokoll spezifiziert, dessen Geräteseite für FPGAs vorgesehen ist, und dafür gibt es noch keine Hardware-Beschreibung.",
        },
        {
          title: "Absichtliche Unterschiede",
          status: "working",
          body: "Das Projekt führt eine schriftliche Liste der Stellen, an denen das Hardware-Modell absichtlich von der virtuellen Maschine abweicht: Zuständigkeit für das Timing, der Takt, die Laufdauer, die Worker-Kapazität, die Platzierung von Anweisungen voller Breite und der Videopfad. Die virtuelle Maschine bleibt die maßgebliche Instanz für das Verhalten und ist immer der Weg zur Wiederherstellung.",
        },
      ],
    },
    {
      kind: "callout",
      title: "Warum die virtuelle Maschine zuerst kommt",
      body: "Die Maschine zuerst als Software zu bauen, gab dem Projekt eine vollständige, testbare Referenz für den Befehlssatz, die Speicherregeln und das Betriebssystem. Die Hardware-Arbeit hat damit ein präzises Ziel, und jede Simulation lässt sich damit vergleichen. Der Preis ist, dass die heutigen Sicherheitsgarantien die der virtuellen Maschine sind und die Hardware sich jede einzelne erneut verdienen muss.",
    },
  ],
};

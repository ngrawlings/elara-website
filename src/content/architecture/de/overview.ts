import type { Block } from "../types";

export const overviewBlocks: Block[] = [
  {
    kind: "text",
    heading: "Eine Idee, von unten nach oben gebaut",
    paragraphs: [
      "Herkömmliche Computer teilen einen einzigen Speicherraum zwischen vielen Programmen und versuchen dann, sie mit Zäunen voneinander zu trennen. Elara ist umgekehrt entworfen. Programme bestehen aus kleinen Workern, die jeweils einen privaten Zustand besitzen, standardmäßig nichts teilen und nur zusammenarbeiten, indem sie Nachrichten austauschen und den Besitz an Daten übergeben. Das Betriebssystem, die Sprache und das Silizium sind um diese eine Idee herum entworfen.",
      "Alles, was in diesem Bereich beschrieben wird, ist die virtuelle Maschine Elara Parallel Assembly (EPA), die heute die Referenzimplementierung der Maschine ist, sowie Elara OS und die Sprache, die darauf laufen. Die Seiten sind anhand des Quellcodes des Projekts geschrieben, und wenn ein Designdokument und der Code sich widersprechen, gilt der Code.",
    ],
  },
  {
    kind: "layers",
    heading: "Der Stack heute",
    layers: [
      { name: "Anwendungen und der Elara-OS-Desktop", detail: "In der Elara-Sprache geschrieben. Jede App ist ein eigener Prozess.", tone: "vm" },
      { name: "Befugnisse von Elara OS", detail: "Anzeige, Eingabe, Speicher, Netzwerk, Benutzer und Prozesse – jede ein kleines Programm, das genau eine Sache besitzt.", tone: "vm" },
      { name: "Virtuelle Maschine EPA", detail: "Der Befehlssatz, der Scheduler, die Speicherregeln, der Nachrichtenaustausch und die Zugriffskontrolle. Eine C-Bibliothek mit etwa 44.000 Zeilen.", tone: "vm" },
      { name: "Host", detail: "Eine C++-Anwendung und ein virtueller I/O-Chipsatz auf einem gewöhnlichen Computer.", tone: "host" },
      { name: "Elara-Silizium", detail: "Ein Hardware-Design, das in der Simulation läuft und bei seinen Testprogrammen mit der virtuellen Maschine übereinstimmt. Noch kein Chip.", tone: "future" },
    ],
    caption: "Hervorgehobene Schichten sind die, die heute existieren und laufen.",
  },
  {
    kind: "table",
    heading: "Was heute existiert",
    columns: ["Teil", "Stand", "Details"],
    rows: [
      ["Virtuelle Maschine EPA", "Funktioniert", "Befehlssatz mit 184 Einträgen, Scheduler, Speicher, Nachrichtenaustausch, Fehler und Zugriffskontrolle. Ein CPU-Interpreter."],
      ["Elara OS", "Funktioniert auf der VM", "Desktop, Apps, Kommandozeile und Dienste. Läuft in der virtuellen Maschine auf einem Linux-Host."],
      ["Sprache und Werkzeuge", "Funktioniert", "Ein Compiler, Assembler, Debugger, eine IDE und Projektwerkzeuge. Siehe Sprache."],
      ["Hardware-Modell", "Teilweise", "Besteht die Simulation und stimmt bei seinen Testprogrammen mit der virtuellen Maschine überein."],
      ["FPGA oder Chip", "Noch nicht", "Kein Nachweis eines Laufs auf einer Platine oder eines gefertigten Chips."],
      ["GPU-Ausführung", "Geplant", "Ein Designziel. Heute läuft kein GPU-Code."],
    ],
    note: "Elara ist proprietär und noch in einem frühen Stadium. Das Projekt dokumentiert keine Veröffentlichungstermine, und diese Website nennt keine.",
  },
];

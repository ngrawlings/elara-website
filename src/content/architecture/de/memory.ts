import type { ArchPage } from "../types";

export const memory: ArchPage = {
  slug: "memory",
  nav: "Speicher",
  title: "Speicher",
  headline: "Speicher, der immer genau einen Besitzer hat.",
  lede:
    "In Elara gibt es keine Zeiger. Ein Programm erreicht geteilten Speicher nur über Handles, die die Maschine bei jeder Verwendung prüft, und jedes geteilte Objekt hat jeweils genau einen Besitzer.",
  teaser: "Privater Worker-Zustand, Handles, Besitz und geteilte Datensätze.",
  blocks: [
    {
      kind: "layers",
      heading: "Wo Speicher liegt",
      intro: "Von der ganzen Maschine bis hinunter zu einem einzelnen Worker.",
      layers: [
        { name: "Maschine", detail: "Ein benannter, zugriffskontrollierter Datensatzspeicher (GSM) mit 65.536 Einträgen, den alle Prozesse teilen." },
        { name: "Prozess", detail: "Ein Besitzer, eine Berechtigungsstufe, eine Sitzung und ein oder mehrere Kernels." },
        { name: "Kernel", detail: "Eine Handle-Tabelle (GHS) mit 65.536 Slots, vom Image deklarierte dynamische Pools und eine begrenzte Nachrichtenwarteschlange für jeden Worker." },
        { name: "Worker", detail: "Vier Register, 64 Systemargument-Wörter, 32.768 lokale Wörter, eine Byte-Arena, 4.096 Scope-Marken und ein verborgener Aufrufstapel." },
      ],
      caption: "Eine Namensfalle, die man kennen sollte: Der Global Handle Space (GHS) existiert pro Kernel. Global Shared Memory (GSM) ist der maschinenweite Speicher.",
    },
    {
      kind: "cards",
      heading: "Privat durch Konstruktion",
      cards: [
        {
          title: "Worker-privater Speicher",
          status: "working",
          body: "Jeder Worker hat seine eigenen Register, lokalen Wörter und seine eigene Byte-Arena. Anweisungen erreichen sie nur über kleine Indizes in den eigenen Datensatz des Workers, und der Programmzähler ist ein Paar (Block, Offset), dessen Grenzen bei jedem Abruf geprüft werden. Es gibt keine Anweisung, die einen Host-Zeiger oder eine rohe Adresse entgegennimmt.",
          points: [
            "Lokale Wörter: 32.768 pro Worker. Byte-Arena: standardmäßig 64 KiB, vom Programm pro Worker festgelegt.",
            "Bereichsgebundene Allokation lässt den Compiler Platz wiederverwenden, sobald lexikalische Scopes enden.",
            "Der Zustand eines Workers umfasst rund 190 KB, sodass ein Kernel mit allen 256 Worker-Slots etwa 67 MB Adressraum belegt. Unberührte Seiten werden an den Host zurückgegeben.",
          ],
        },
        {
          title: "Bei der Allokation mit Nullen gefüllt",
          status: "working",
          body: "Neue geteilte Objekte und neue Arenen beginnen mit Nullen, sodass ein Programm nie sieht, was ein früheres zurückgelassen hat. Speicher wird beim Freigeben nicht gelöscht; das Nullen geschieht bei der Allokation.",
        },
      ],
    },
    {
      kind: "cards",
      heading: "Geteilte Objekte: Handles und Besitz",
      cards: [
        {
          title: "Handles mit Generationsstempel (GHS)",
          status: "working",
          body: "Geteilte Objekte sind kopierfreie Puffer in einer Tabelle pro Kernel. Ein Handle hat 64 Bit: einen 32-Bit-Slot-Index und eine 32-Bit-Generation. Jeder Zugriff prüft, dass der Slot im gültigen Bereich liegt, belegt ist und die Generation übereinstimmt. Das Freigeben eines Slots erhöht seine Generation, sodass ein veraltetes Handle abgewiesen wird, statt den nächsten Bewohner zu erreichen. Slot 0 wird nie vergeben.",
          points: [
            "Objekttypen: Bytes, 32-Bit-Ganzzahlen, 32-Bit-Gleitkommazahlen, Pixel und Zeichenketten.",
            "Bereichsprüfungen sind überlaufsicher, auch bei Offsets, die gezielt einen Überlauf herbeiführen sollen.",
            "Ein Handle aus einem Kernel bedeutet in einem anderen nichts, weil jeder Kernel seine eigene Tabelle hat.",
          ],
        },
        {
          title: "Jeweils ein Besitzer",
          status: "working",
          body: "Jedes Objekt hat einen einzigen besitzenden Worker, und der rohe Zugriff hängt davon ab. Der Besitz wechselt durch eine ausdrückliche Übergabe, nach der der vorherige Besitzer abgewiesen wird. Über Kernels hinweg löst die Übergabe den Speicher aus der einen Tabelle und übernimmt ihn in die andere, ohne ihn zu kopieren.",
          points: [
            "Objekte tragen ihre Herkunft mit sich: ein Tag, den Ursprung, der sie verursacht hat, den vorherigen Halter und eine Zustands-ID, die über Übergaben hinweg stabil bleibt, auch wenn sich das Handle ändert.",
            "Die Allokation kann einen Fehlercode zurückgeben, statt einen Fehler auszulösen, für Programme, die Erschöpfung selbst behandeln wollen.",
          ],
        },
        {
          title: "Dynamische Pools",
          status: "working",
          body: "Wachsender Speicher wird im Programm-Image deklariert, mit einem besitzenden Worker, einer Elementgröße und Wachstumsgrenzen, sodass schon beim Laden bekannt ist, wie weit ein Worker überhaupt wachsen kann. Pool-Handles packen den besitzenden Worker in das Handle.",
        },
      ],
    },
    {
      kind: "diagram",
      heading: "Besitz, Schritt für Schritt",
      intro: "Nur der Besitzer darf ein Objekt berühren. Die Übergabe ist eine einzige Anweisung, und der vorherige Besitzer wird von da an abgewiesen.",
      id: "handover",
    },
    {
      kind: "diagram",
      heading: "Warum ein veraltetes Handle kein neues Objekt erreichen kann",
      intro: "Ein Handle besteht aus einem Slot und einer Generation. Das Freigeben eines Slots erhöht seine Generation, sodass ein aufbewahrtes Handle scheitert, selbst nachdem der Slot wiederverwendet wurde.",
      id: "stale-handle",
    },
    {
      kind: "cards",
      heading: "Geteilte Datensätze: GSM",
      cards: [
        {
          title: "Benannte, zugriffskontrollierte Datensätze",
          status: "working",
          body: "GSM ist der eine maschinenweite Speicher. Datensätze sind über einen 64-Bit-Namens-Hash adressiert, und jeder deklariert, wer ihn lesen oder schreiben darf, auf Prozess-, globaler oder Sitzungsebene. Aktualisierungen tauschen einen neuen referenzgezählten Puffer ein, sodass Leser entweder den alten oder den neuen Inhalt sehen, und ein First-in-first-out-Tor ordnet die Schreiber pro Datensatz. Datensätze werden gelöscht, wenn der besitzende Prozess endet. Videoframes laufen über denselben Speicher.",
        },
        {
          title: "Inline-Verschlüsselung und TPM-Bindung",
          status: "partial",
          body: "Eine Gruppe von Anweisungen bindet Blöcke des geteilten Speichers an ein TPM-Modell und versiegelt Zustand in externem nichtflüchtigem Speicher. Sie sind in der VM als Softwaremodell einer Funktion implementiert, die für die Hardware entworfen wurde.",
        },
      ],
    },
    {
      kind: "table",
      heading: "Grenzen auf einen Blick",
      intro: "Architekturkonstanten und Standardwerte aus der Implementierung.",
      columns: ["Element", "Wert"],
      rows: [
        ["Register pro Worker", "4"],
        ["Lokale Wörter pro Worker", "32.768 (32 Bit)"],
        ["Verborgener Aufrufstapel", "1.024 Frames zu 32 Byte (fest)"],
        ["Scope-Marken pro Worker", "4.096"],
        ["Worker pro Kernel", "256"],
        ["Handle-Slots pro Kernel (GHS)", "65.536 (65.535 nutzbar)"],
        ["Datensätze im maschinenweiten Speicher (GSM)", "65.536"],
        ["Pro Aufruf in einen Datensatz kopierte Bytes", "bis zu 1.024"],
        ["Ausstehende Nachrichten pro Worker", "1.024"],
      ],
      note: "Es gibt noch keine Speicher- oder CPU-Kontingente pro Prozess. Ein Speicherbuch pro Kernel summiert die Nutzung für Diagnosezwecke, aber nichts erzwingt daraus ein Budget.",
    },
  ],
};

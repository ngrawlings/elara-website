import type { ArchPage } from "../types";

export const messaging: ArchPage = {
  slug: "messaging",
  nav: "Nachrichten",
  title: "Prozesse und Nachrichtenaustausch",
  headline: "Alles überschreitet eine Grenze als Nachricht.",
  lede:
    "Programme teilen niemals implizit Speicher und machen niemals Systemaufrufe. Sie senden begrenzte Nachrichten, und die Maschine entscheidet, wer an wen senden darf.",
  teaser: "Signale, Routing, Warteschlangen, Prozesse, Fehler und die Gerätegrenze.",
  blocks: [
    {
      kind: "layers",
      heading: "Wo es im Stack sitzt",
      layers: [
        { name: "Anwendungen", detail: "Jede App ist ein eigener Prozess: Desktop-Apps, Kommandozeilenwerkzeuge und Dienste.", tone: "vm" },
        { name: "Befugnisse von Elara OS", detail: "Anzeige, Eingabe, Speicher, Netzwerk, Benutzer, Prozesse: gewöhnliche EPA-Programme, die jeweils eine Sache besitzen und auf Nachrichten antworten.", tone: "vm" },
        { name: "Virtuelle Maschine EPA", detail: "Befehlssatz, Scheduler, Handles und geteilte Datensätze, Signale und Zugriffslisten, Prozessregister, Fehlermonitor, TPM-Modell, Video-Controller.", tone: "vm" },
        { name: "Host-Schicht", detail: "C++-Host-Anwendung, ein virtueller I/O-Chipsatz in Python und das Host-Betriebssystem.", tone: "host" },
        { name: "Hardware-Modell", detail: "Ein VHDL-Modell derselben Maschine hinter demselben Chip-Protokoll. Heute nur Simulation.", tone: "future" },
      ],
      caption: "Die virtuelle Maschine ist die Referenz. Das Hardware-Modell bildet sie nach, und das Projekt führt eine Liste der Stellen, an denen sich beide absichtlich unterscheiden.",
    },
    {
      kind: "cards",
      heading: "Nachrichten",
      cards: [
        {
          title: "Signale",
          status: "working",
          body: "Ein Signal sendet eine begrenzte Kopie einiger Bytes an einen benannten Worker in einem anderen Kernel. Der Empfänger erhält eine Kopie, niemals einen Zeiger. Bei großen Datenmengen verschiebt stattdessen die kopierfreie Übergabe von der Seite Speicher den Besitz.",
        },
        {
          title: "Blockierende Aufrufe",
          status: "working",
          body: "Ein Aufruf wartet auf eine Antwort. Er ist eine Bequemlichkeit für Code, der sich wie Anfrage und Antwort liest, und er ist optional: Reine Pipeline-Designs vermeiden ihn. Nur der Worker, der tatsächlich gefragt wurde, kann antworten, und ein Aufruf kann einmal beantwortet werden. Wird der Prozess des Aufgerufenen beendet, werden seine Wartenden aufgeweckt. Blockierende Aufrufe haben kein eigenes Timeout.",
        },
        {
          title: "Wer sie gesendet hat",
          status: "working",
          body: "Die virtuelle Maschine stempelt jede Nachricht mit Kernel, Worker, Prozess-ID und Besitzer des Senders. Der Sender kann diese Felder weder wählen noch verändern.",
        },
      ],
    },
    {
      kind: "cards",
      heading: "Routing und Zugriff",
      cards: [
        {
          title: "Kein Router, dem man vertrauen muss",
          status: "working",
          body: "Es gibt keine Routing-Komponente. Beim Senden löst die virtuelle Maschine das Ziel selbst auf: Suche im Register nach Namen, eine Prüfung, ob Sender und Empfänger über hypervisierte Gruppen hinweg miteinander sprechen dürfen, dann die Zugriffsliste des Ziels und die Wahl des Workers.",
        },
        {
          title: "Zugriffslisten",
          status: "working",
          body: "Ein Kernel kann deklarieren, welche Aufrufer welche seiner Worker erreichen dürfen, und die Maschine weist alle anderen im Moment des Sendens ab. Ein verweigertes Senden löst beim Sender einen Fehler aus. Zugriffslisten zur Laufzeit zu ändern erfordert Berechtigung.",
          points: [
            "Von Diensten wird erwartet, dass sie eine Liste für ihre Worker deklarieren.",
            "Namen werden vom Prozessregister abgeglichen, daher bleibt die Logik der Dienste wichtig. Die Zugriffsliste ist eine Schicht des Designs, nicht die einzige.",
          ],
        },
        {
          title: "Berechtigung",
          status: "working",
          body: "Die Berechtigung beginnt bei null. Prozesse starten und beenden, Zugriffslisten verwalten, Videomodi setzen und TPM-Bänke binden erfordern alle eine hohe Berechtigungsstufe, und ein Programm kann seine eigene nicht erhöhen.",
        },
      ],
    },
    {
      kind: "diagram",
      heading: "Was mit einer Nachricht passiert",
      id: "message-path",
    },
    {
      kind: "cards",
      heading: "Warteschlangen und Gegendruck",
      cards: [
        {
          title: "Überall begrenzt",
          status: "working",
          body: "Jeder Worker hat eine Warteschlange für 1.024 ausstehende Nachrichten und einen Posteingangsring (standardmäßig 256 Wörter, was einige Dutzend kleine Nachrichten fasst). Ein Sender, der ein Ziel überfüllt, trägt die Schuld, sodass ein Programm, das ein anderes überflutet, sich selbst schadet. Eine Übergabe mit next in einen vollen Posteingang löst sofort einen Fehler beim Sender aus. Ein Signal an einen anderen Kernel wartet bis zu etwa 200 ms und löst dann einen Fehler aus, es sei denn, der Sender hat eine Try- oder Drop-Richtlinie gewählt, die nie wartet.",
        },
      ],
    },
    {
      kind: "cards",
      heading: "Prozesslebenszyklus und Fehler",
      cards: [
        {
          title: "Starten, aktivieren, beenden",
          status: "working",
          body: "Ein neuer Prozess wird als vorbereitet registriert. Erst nach einer ausdrücklichen Aktivierung werden seine Kernels zum Scheduler zugelassen. Wenn ein Prozess endet, entfernt ihn ein einziger Beendigungspfad aus dem Register, löscht seinen Fehlerzustand und seine geteilten Datensätze, weckt alle, die auf ihn warten, und benachrichtigt das Betriebssystem.",
        },
        {
          title: "Klassifizierte Fehler",
          status: "working",
          body: "Eine unzulässige Operation löst einen klassifizierten Fehler aus. Es gibt drei Richtlinien. Ein Fehler, von dem sich das Programm nicht erholen kann, beendet diesen Prozess, und ein Prozess kann einen Handler mit einer Entscheidungsfrist (standardmäßig 5 Sekunden) registrieren, damit ein stummer Handler einen Worker nicht für immer warten lassen kann. Jeder Prozess bewahrt seine letzten 32 Fehlerdatensätze auf.",
        },
        {
          title: "Hypervisierte Gruppen",
          status: "partial",
          body: "Prozesse können in hypervisierte Gruppen gelegt werden (Prozess-IDs 2000 bis 3999), die jeweils an einen Hypervisor-Dienst berichten. Ein Senden zwischen Gruppen löst einen Isolationsfehler aus. Die Prüfung ist im Code vorhanden, aber das Projekt hat noch keinen direkten Test dafür geschrieben.",
        },
      ],
    },
    {
      kind: "cards",
      heading: "Geräte erreichen",
      cards: [
        {
          title: "Keine Syscalls, kein roher Zugriff",
          status: "working",
          body: "Ein Programm erreicht die Außenwelt, indem es einer Befugnis des Betriebssystems, die das Gerät besitzt, eine Nachricht sendet. Am Rand der virtuellen Maschine transportiert eine kleine Gruppe von Kanälen Daten hinaus und herein: Signale an den Host, vom Host eingespeiste Eingaben, 32-Byte-Pakete des Chip-Protokolls über eine lokale Verbindung und Frames, die über geteilte Datensätze veröffentlicht werden.",
        },
        {
          title: "Chip- und Host-Dienste",
          status: "partial",
          body: "Heute ist der I/O-Chipsatz ein Python-Programm. Ein passender Hardware-Chipsatz ist Teil des Silizium-Designs und noch nicht gebaut.",
        },
      ],
    },
    {
      kind: "table",
      heading: "Grenzen auf einen Blick",
      columns: ["Element", "Wert"],
      rows: [
        ["Ausstehende Nachrichten pro Worker", "1.024"],
        ["Standard-Posteingangsring pro Worker", "256 Wörter"],
        ["Wartezeit, bevor ein blockierter Sender zwischen Kernels einen Fehler auslöst", "etwa 200 ms (keine bei next, keine mit try oder drop)"],
        ["Entscheidungsfrist bei Fehlern", "5.000 ms (konfigurierbar)"],
        ["Fehlerdatensätze pro Prozess", "32"],
        ["Hypervisierte Prozess-IDs", "2000 bis 3999"],
        ["Benötigte Berechtigung für Systemoperationen", "100"],
      ],
      note: "Eine Größenobergrenze pro Nachricht, ein Kontingent pro Prozess oder ein Timeout für blockierende Aufrufe ist noch nicht definiert.",
    },
  ],
};

import type { ArchPage } from "../types";

export const execution: ArchPage = {
  slug: "execution",
  nav: "Ausführung",
  title: "Ausführungsmodell",
  headline: "Isolierte Worker, die Arbeit weiterreichen.",
  lede:
    "Elara-Programme bestehen aus kleinen Workern, die jeweils ihren eigenen Zustand besitzen und miteinander sprechen, indem sie Nachrichten senden. Die virtuelle Maschine Elara Parallel Assembly (EPA) führt sie heute aus; dasselbe Modell ist das, für dessen Ausführung das Silizium entworfen wird.",
  teaser: "Kernels, Worker, Prozesse, Scheduling und atomare Tasks.",
  blocks: [
    {
      kind: "text",
      heading: "Was EPA heute ist",
      paragraphs: [
        "EPA ist der Befehlssatz von Elara und die virtuelle Maschine, die ihn ausführt. Die virtuelle Maschine ist eine C-Bibliothek, die auf einer gewöhnlichen Host-CPU läuft und einen festen Pool von Threads nutzt. Elara OS und jede Elara-Anwendung laufen heute darauf.",
        "Es ist ein Software-Interpreter. Einige Designdokumente des Projekts beschreiben EPA als etwas, das auf einer GPU lebt. Das ist ein Designziel. Der Code, der existiert und läuft, ist der CPU-Interpreter, und deshalb beschreibt diese Website ihn.",
      ],
    },
    {
      kind: "cards",
      heading: "Die Bausteine",
      intro: "Drei ineinander verschachtelte Ideen decken das gesamte Ausführungsmodell ab.",
      cards: [
        {
          title: "Worker",
          status: "working",
          body: "Ein Worker ist eine nachrichtengesteuerte Schleife mit eigenem privatem Zustand: vier Register, 32.768 lokale Wörter, eine Byte-Arena und ein verborgener Aufrufstapel. Er wartet an einem einzigen Wartepunkt, bis eine Nachricht eintrifft, verarbeitet sie und wartet dann wieder.",
          points: [
            "Nichts, was ein Worker besitzt, ist für einen anderen Worker über den Befehlssatz adressierbar.",
            "Im Befehlssatz gibt es keine Threads, keine Mutexe und keinen allgemein geteilten Speicher. Zusammenarbeit geschieht über Nachrichten und über die Übergabe von Besitz.",
          ],
        },
        {
          title: "Kernel",
          status: "working",
          body: "Ein Kernel ist ein geladenes Programm-Image. Sein erster Einstiegsblock ist der eigene Steuercode des Kernels, und bis zu 255 weitere Einstiegsblöcke sind Worker, sodass ein Kernel höchstens 256 Worker enthält. Der Kernel startet Worker und koordiniert sie. Jeder Kernel bekommt außerdem seine eigene Handle-Tabelle für geteilte Objekte.",
        },
        {
          title: "Prozess",
          status: "working",
          body: "Ein Prozess fasst einen oder mehrere Kernels unter einer Prozess-ID zusammen, mit einem Besitzer und einer Berechtigungsstufe. Ein gestarteter Prozess ist registriert, aber inaktiv, bis er ausdrücklich aktiviert wird, und erst dann bekommen seine Kernels Rechenzeit.",
        },
      ],
    },
    {
      kind: "text",
      heading: "Pipeline-Computing",
      paragraphs: [
        "Elara-Programme sind als Pipelines aufgebaut. Ein Worker, der seine Stufe abgeschlossen hat, übergibt das Objekt, das er hält, mit einer einzigen Anweisung an den nächsten Worker – next innerhalb eines Kernels oder far_next über Kernels hinweg – und wartet dann wieder auf seine nächste Nachricht. Die Übergabe ist kopierfrei: Der Besitz an denselben Bytes wandert weiter, und der Gebende verliert den Zugriff. Eine Kette solcher Übergaben ist eine Pipeline, und Daten fließen kontinuierlich durch sie hindurch.",
        "In einer Pipeline gibt es keine Sperren, denn zu jedem Zeitpunkt besitzt genau ein Worker die Daten, und es gibt nichts, worum konkurriert werden müsste. Eine Stufe wartet nicht darauf, dass die nachfolgende Stufe ihre Arbeit beendet. Jeder Worker ist eine unabhängige Schleife, und die Maschine bewegt das Objekt zwischen ihnen.",
        "Blockierende Aufrufe, die auf eine Antwort warten, sind aus Bequemlichkeit im Befehlssatz enthalten und für Code, der sich wie gewöhnliche Anfrage und Antwort liest. Sie sind optional. Eine reine Pipeline verwendet sie nie, und eine so zu schreiben ist heute möglich. Es verlangt von einem menschlichen Programmierer nur mehr Sorgfalt als Code nach dem Anfrage-Antwort-Muster.",
      ],
    },
    {
      kind: "cards",
      heading: "Was den Fluss sicher macht",
      cards: [
        {
          title: "Besitz statt Sperren",
          status: "working",
          body: "Gegenseitiger Ausschluss ergibt sich aus dem Speichermodell, nicht aus Sperranweisungen. Der Befehlssatz hat keinen Mutex, und nur der aktuelle Besitzer kann ein geteiltes Objekt berühren.",
        },
        {
          title: "Begrenzte Puffer statt unbegrenzter Warteschlangen",
          status: "working",
          body: "Jeder Schritt hat einen Posteingang fester Größe, und nichts puffert ohne Grenze. Eine Übergabe in einen vollen Posteingang ist ein Fehler für den Sender, kein Warten, deshalb muss eine Pipeline für den Fluss, den sie trägt, passend dimensioniert und getaktet sein. Signale zwischen Kernels verhalten sich anders: Sie warten kurz und können stattdessen einer wählbaren Try- oder Drop-Richtlinie folgen. In beiden Fällen geht eine Nachricht nie stillschweigend verloren.",
        },
        {
          title: "Günstige Übergaben",
          status: "working",
          body: "Das Projekt misst eine Übergabe zwischen Workern innerhalb eines Kernels auf seiner Entwicklungsmaschine mit wenigen Mikrosekunden, und der Scheduler kann den empfangenden Worker direkt ausführen, statt einen anderen Thread aufzuwecken. Die Zahlen und ihre Einschränkungen findest du unter Verifikation.",
        },
        {
          title: "Gebaut, um weiterzutragen",
          status: "planned",
          body: "Die Designabsicht ist, dass so geschriebene Programme auf künftige Maschinen übertragbar sind, die Pipelines nativ ausführen, weil ein Programm Stufen und Übergaben benennt und niemals Threads oder Kerne. Die virtuelle Maschine setzt das Modell heute um, und die native Ausführung ist zukünftige Arbeit.",
        },
      ],
    },
    {
      kind: "diagram",
      id: "pipeline",
    },
    {
      kind: "cards",
      heading: "Scheduling",
      intro: "Ein Scheduler wird im Produktivbetrieb verwendet, ein zweiter zum Debuggen.",
      cards: [
        {
          title: "Globaler Thread-Pool",
          status: "working",
          body: "Alle Kernels teilen sich einen festen Pool von Host-Threads. Ein untätiger Thread übernimmt einen lauffähigen Worker, führt ihn für einen begrenzten Zeitabschnitt aus und gibt ihn zurück.",
          points: [
            "Der Pool hat standardmäßig einen Thread pro aktiver CPU (mindestens vier) und kann ausdrücklich festgelegt werden.",
            "Ein Worker führt pro Übernahme höchstens 262.144 VM-Anweisungen aus, und ausstehende Nachrichten zwischen Kernels werden alle 256 Anweisungen erneut geprüft.",
            "Höchstens die Hälfte des Pools (begrenzt auf 4 bis 16 Threads) arbeitet gleichzeitig an einem Kernel, sodass ein ausgelasteter Kernel nicht die ganze Maschine belegen kann.",
            "Drei Prioritätsstufen: Video, Festplatten-I/O und alles andere. Höhere Stufen werden zuerst bedient; innerhalb einer Stufe werden Kernels reihum (Round-Robin) bedient.",
          ],
        },
        {
          title: "Debug-Stepper",
          status: "working",
          body: "Ein synchroner Scheduler, der pro Durchlauf eine Anweisung pro Worker ausführt. Er dient dem Debugger und dem Test-Harness als Grundlage und macht Verschränkungen reproduzierbar.",
        },
        {
          title: "Fairness, keine Kontingente",
          status: "partial",
          body: "Begrenzte Zeitabschnitte geben jedem Worker einen Anteil, aber es gibt kein CPU-Kontingent und keinen Watchdog. Ein Worker in einer Endlosschleife bekommt weiterhin seinen Anteil. Ressourcengrenzen pro Prozess sind noch nicht definiert.",
        },
      ],
    },
    {
      kind: "cards",
      heading: "Atomare Tasks: Massenberechnung",
      intro: "Große, regelmäßige Berechnungen wie Matrixoperationen werden als atomare Tasks geschrieben.",
      cards: [
        {
          title: "Wie sie laufen",
          status: "working",
          body: "Ein atomarer Task ist ein Block EPA-Code, den ein Worker startet und den der VM-eigene Interpreter in parallelen Einheiten auf einem separaten CPU-Pool ausführt. Der Start ist asynchron, und der Worker wartet später auf das Ergebnis.",
          points: [
            "Der Task-Pool ist an die Kerne der Maschine angepasst, mit bis zu 64 Threads.",
            "Ein Schutz gegen Durchläufer löst nach 2^28 Anweisungen einen Fehler für die Einheit aus.",
            "Während ein Task verteilt ist, ist die Handle-Tabelle eingefroren, sodass Einheiten geteilte Daten ohne Sperren lesen können.",
          ],
        },
        {
          title: "Native Task-Bibliotheken und GPU-Backends",
          status: "planned",
          body: "Für einige Tasks gibt es C-Referenzimplementierungen, aber sie werden nur in den Unit-Test-Runner kompiliert. Die GPU-Ausführung von Tasks ist ein erklärtes Ziel und existiert noch nicht.",
        },
      ],
    },
    {
      kind: "cards",
      heading: "Determinismus",
      cards: [
        {
          title: "Was exakt ist und was nicht",
          status: "partial",
          body: "Die Arithmetik ist dort exakt, wo das Design es vorsieht: 32-Bit-Gleitkommaoperationen verwenden eine feste Reihenfolge ohne Fused Multiply-Add, und der 128-Bit-Gleitkommatyp ist eine reine Ganzzahl-Implementierung, die auf jedem Host identisch ist. Einige 64-Bit-Gleitkommafunktionen rufen die Mathematikbibliothek des Hosts auf und sind über Hosts hinweg nicht bitgenau reproduzierbar. Die Verschränkung von Threads im Multithread-Pool ist nicht deterministisch; der Einzelschritt-Scheduler existiert, um sie für Tests deterministisch zu machen.",
        },
      ],
    },
    {
      kind: "table",
      heading: "Ausführungs-Backends",
      intro: "Wo der Befehlssatz laufen kann und wie weit jedes Backend gekommen ist.",
      columns: ["Backend", "Was es ist", "Stand"],
      rows: [
        ["Host-Interpreter", "Die virtuelle Maschine in C. Führt heute Elara OS und alle Anwendungen aus.", "Funktioniert"],
        ["Debug-Stepper", "Synchroner Einzelschritt-Scheduler für den Debugger und Tests.", "Funktioniert"],
        ["VHDL-Hardware-Modell", "Eine simulierte Hardware-Implementierung desselben Befehlssatzes. Siehe Silizium.", "Teilweise: nur Simulation"],
        ["GPU / CUDA", "In Designdokumenten als langfristiges Ziel beschrieben. Der Code ist ein reiner Kompilier-Smoke-Test.", "Geplant"],
        ["Just-in-time-Compiler", "Es gibt keinen JIT. Die Geschwindigkeit stammt bisher aus Interpreter-Tuning und Compiler-Optimierung.", "Nicht begonnen"],
      ],
    },
    {
      kind: "callout",
      title: "Zum Lesen der Projektdokumente",
      body: "Die internen Designnotizen von Elara enthalten mehrere ehrgeizige Dokumente, die vor dem Code geschrieben wurden. Wo sie von der Implementierung abweichen, folgt diese Website der Implementierung zum Stand von Toolchain-Build 61 (November 2026).",
    },
  ],
};

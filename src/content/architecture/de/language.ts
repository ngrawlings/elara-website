import type { ArchPage } from "../types";

export const language: ArchPage = {
  slug: "language",
  nav: "Sprache",
  title: "Sprache und Toolchain",
  headline: "Eine Sprache, geformt wie die Maschine.",
  lede:
    "Elara-Software wird in E geschrieben, einer statisch typisierten, C-ähnlichen Sprache, deren Aufbau das Ausführungsmodell widerspiegelt: Kernels, Worker, typisierte Nachrichten und ausdrückliche Zugriffslisten. Sie wird zu EPA-Assembler kompiliert und in eine signierte ausführbare Datei gepackt.",
  teaser: "Die Sprache E, die Compiler-Pipeline, Entwicklerwerkzeuge und KI-Unterstützung.",
  blocks: [
    {
      kind: "text",
      heading: "Warum eine neue Sprache",
      paragraphs: [
        "Eine Sprache für das Elara-Modell muss sagen, wo Daten liegen, wer an wen senden darf und wie eine Nachricht aussieht, denn die Maschine erzwingt alle drei Punkte. In E sind das gewöhnliche Quellcode-Konstrukte: Ein Worker deklariert den Nachrichtentyp, den er annimmt, ein Kernel deklariert seine Zugriffsliste, und große Massenarbeit wird als atomarer Task geschrieben. Der Compiler prüft so viel wie möglich, bevor die Maschine den Rest zur Laufzeit prüft.",
        "Das Betriebssystem selbst, einschließlich Desktop, Browser, Terminal und dieser Entwicklerwerkzeuge, ist in E geschrieben: rund 800 Quelldateien und etwa eine Million Zeilen.",
      ],
    },
    {
      kind: "code",
      heading: "Wie E aussieht",
      intro: "Ein Kernel deklariert, wer an ihn senden darf. Ein Worker empfängt eine typisierte Nachricht und sendet eine typisierte Kopie weiter. Beide Beispiele sind echter Projektcode.",
      title: "far_signal_helper.e (Auszug)",
      code: `acl {
  "example.far_signal_helper" -> target;
}

function forward_signal(int value) => int {
  local HelperSignal outbound;
  outbound.value = value;
  far_signal("example.far_signal_helper", target, outbound);
  return value;
}

worker entry(HelperSignal ingress) {
  forward_signal(ingress.value);
}`,
      caption: "Der acl-Block legt per Positivliste fest, welcher entfernte Kernel welchem lokalen Worker Signale senden darf. far_signal sendet eine typisierte Kopie an einen benannten Worker in einem anderen Kernel.",
    },
    {
      kind: "code",
      intro: "Worker halten ihren Zustand in statischen Variablen, die von einer Nachricht zur nächsten erhalten bleiben. Der Compiler erzeugt die Warteschleife.",
      title: "player_avatar.e (Auszug)",
      code: `@attributes signal_mail_box_size:16384
worker player_intent_ingress(KeyInput input) {
  static int x;
  static int y;
  static int size;
  int key_code = input.key_code;
  int pressed = input.pressed;

  if (size) {
  } else {
    x = 640;
    y = 360;
    size = 48;
  }`,
    },
    {
      kind: "code",
      intro: "Massenarbeit wird als atomarer Task geschrieben: eine Funktion, die über viele virtuelle Einheiten läuft, verteilt auf echte Threads.",
      title: "at_async_smoke.e (Auszug)",
      code: `at_entry double_it(u32 idx, AtBody body) {
  int i = 0;
  int acc = 0;
  while (i < 20000) {
    acc = acc + i;
    i = i + 1;
  }
  if (idx == 0) {
    ghs_store_i32(body, 4, ghs_load_i32(body, 0) * 2);
  }
}

// launched with:
launch_a = request_at_async(double_it, a, 4, 2);`,
    },
    {
      kind: "cards",
      heading: "Die Sprache in sechs Ideen",
      cards: [
        {
          title: "Kernels und Worker",
          status: "working",
          body: "Ein Kernel pro Quelleinheit startet Worker und wartet. Ein Worker ist ein Handler für einen typisierten Nachrichtentyp oder für eine Vereinigung von Typen. Die Sprache kennt keine Threads, Sperren oder geteilten Variablen.",
        },
        {
          title: "Typisierte, validierte Nachrichten",
          status: "working",
          body: "Ein deklarierter Typ ist ein strukturiertes Nachrichtenlayout mit einer stabilen Typ-ID und einem generierten Validator. Typen können Audit-Bereiche tragen, und ein Produktions-Build weist Typen zurück, deren Validierung Lücken hat. Ein Typ kann als nur intern markiert werden, sodass er niemals von außen eintreffen kann.",
        },
        {
          title: "Streng darin, wo Daten liegen",
          status: "working",
          body: "Scratch-Register, skalare lokale Variablen, typisierte Objekte in der Byte-Arena und statischer Zustand pro Worker sind unterschiedliche Speicherklassen, und Handle-Typen wie Pool-Referenzen und Referenzen auf geteilte Datensätze haben ihre eigenen Regeln. Dynamische Handles können keine Nachrichtengrenze überschreiten.",
        },
        {
          title: "Zugriffskontrolle im Quellcode",
          status: "working",
          body: "acl-Blöcke deklarieren, wer welchem Worker Signale senden darf, und gsm_acl-Blöcke deklarieren benannte geteilte Datensätze und ihre Lese- und Schreibrechte. Der Compiler warnt, wenn ein Kernel keinen acl-Block hat. Pipeline-Deklarationen sorgen dafür, dass jedes Senden an ein aufgeführtes Ziel typgeprüft wird.",
        },
        {
          title: "Fehler und Wiederherstellung",
          status: "working",
          body: "Ein Programm kann einen Fehler mit der Richtlinie wiederherstellbar, zurücksetzbar oder System anhalten auslösen, Fehler-Handler pro Prozess registrieren und seinen eigenen Fehlerverlauf lesen. Das Verhalten bei voller Warteschlange ist pro Worker wählbar: fault, try oder drop.",
        },
        {
          title: "Bewusste Einfachheit",
          status: "working",
          body: "Es gibt keine bitweisen Operatoren (benannte Funktionen stellen sie bereit), keine Gleitkomma-Literale (Gleitkommaarithmetik läuft über benannte Builtins auf exakten Bitmustern), und Ganzzahldivision und -rest haben eine feste, dokumentierte Semantik. So bleibt die Sprache klein genug, um sie in Hardware umzusetzen und in sich selbst zu portieren.",
        },
      ],
    },
    {
      kind: "table",
      heading: "Vom Quellcode zur ausführbaren Datei",
      intro: "Der Compiler ist ein C-Programm, das heute auf dem Host läuft. Ein zweiter, in E geschriebener Compiler wird gerade gebaut.",
      columns: ["Stufe", "Was sie tut"],
      rows: [
        ["Präprozessor", "Includes, Defines und bedingte Zeilen, mit einer zeilenweisen Source-Map, damit Fehler auf die richtige Stelle zeigen."],
        ["Lexer und Parser", "Tokens mit strenger UTF-8-Validierung, dann ein Syntaxbaum aus Kernels, Workern, Funktionen, atomaren Tasks und Typen."],
        ["Semantische Analyse", "Typlayouts, Regeln für Handle-Arten, Prüfungen der Zugriffslisten, Kernel-Identität, Funktionsexpansion, Reflection-Tabellen und Ableitung von Audit-Bereichen."],
        ["Ausgabe", "Schreibt EPA-Assembler, mit Manifest-Datensätzen für Kernel-Identität, Zugriffslisten, Pools und Einstiege."],
        ["Stapelloses Lowering", "Schreibt stapelartigen Code in die Anweisungen für lokale Wörter des echten Befehlssatzes um, der keinen Operandenstapel hat."],
        ["Peephole (optional)", "Copy-Forwarding und Entfernen toter Speicherzugriffe über Basisblöcke ab -O1."],
        ["Assemblieren und Packen", "Ein deskriptorgesteuerter Assembler erzeugt binäre Kernels, die zu einer signierten ELXPE001-Datei gebündelt werden."],
      ],
      note: "Ein Projekt-Build hat genau eine Wurzeleinheit namens entry.e plus untergeordnete Einheiten. In jedes Werkzeug ist ein Versionsstempel der Toolchain einkompiliert, und ihn zu erhöhen macht veraltete Binärdateien ungültig.",
    },
    {
      kind: "table",
      heading: "Entwicklerwerkzeuge",
      intro: "Beurteilt anhand des Codes, der existiert und läuft.",
      columns: ["Werkzeug", "Was es ist", "Stand"],
      rows: [
        ["Compiler-Treiber", "e2epa (E zu Assembler), e2epabin (E zu ausführbarer Datei) und ein Audit-Generator.", "Funktioniert"],
        ["Assembler", "Zwei Durchläufe, deskriptorgesteuert, teilt sich die Opcode-Tabelle mit dem Interpreter.", "Funktioniert"],
        ["Debugger-Dienst", "Ein kleiner TCP-Dienst rund um die virtuelle Maschine: Einzelschritt, Ausführen bis zum Warten, Haltepunkte, Snapshots und Einsicht in Posteingänge.", "Funktioniert"],
        ["Elara IDE", "Eine umfangreiche Python-IDE mit Editor, Projektbaum, Kompilieren und Debuggen sowie einer KI-Steuerschnittstelle. Benötigt den separaten UI-Server.", "Funktioniert"],
        ["Projekt-Builder", "Erstellt Gerüste für C++- und Python-Framework-Projekte, einschließlich eines Debug-Harness.", "Funktioniert"],
        ["Editor-Unterstützung", "Syntaxhervorhebung für E in VS Code. Kein Language Server.", "Funktioniert (nur Hervorhebung)"],
        ["JavaScript-Engine (EJS)", "Eine in E geschriebene JavaScript-Engine mit etwa 66.000 Zeilen, die per Orakel-Skript gegen Node geprüft wird.", "Teilweise"],
        ["Selbst gehostete E-Toolchain", "Compiler, Assembler und Bundle-Writer, in E neu implementiert, um innerhalb von Elara OS zu laufen. Noch kein installiertes Kommandozeilenwerkzeug.", "Teilweise"],
        ["Debugger im Hypervisor-Stil", "Ein geplanter Debugger, der einen Gast mit nativer Geschwindigkeit ausführt und in einen Monitor aussteigt.", "Geplant"],
      ],
      note: "Der Compiler setzt noch nicht jedes Konstrukt um. Von den mitgelieferten Beispielen des Compilers scheitert derzeit eine kleine Anzahl mit einer klaren Fehlermeldung, und das Projekt führt ein Verzeichnis bekannter Grenzen. Der Compiler muss laut scheitern, statt stillschweigend falschen Code zu erzeugen.",
    },
    {
      kind: "cards",
      heading: "KI-nativ in der Praxis",
      intro: "„KI-nativ“ umfasst mehrere getrennte Dinge. Hier ist jedes davon und wie weit es gekommen ist.",
      cards: [
        {
          title: "Inferenz in E geschrieben",
          status: "working",
          body: "Ein vollständig in E geschriebener Stack für neuronale Netze: ein Modellformat, Import von Hugging-Face-Konfigurationen und Safetensors, ein Tokenizer, ein Key-Value-Cache und Executors für atomare Tasks pro Stufe für die Transformer-Schichten. Er folgt der Phi-3-Decoder-Architektur. Das Projekt dokumentiert einen Lauf mit einem 32-Schichten-Checkpoint, der einen kurzen Prompt korrekt vervollständigt und mit einem Referenz-Orakel übereinstimmt. Dieser Lauf benötigt Modellgewichte, die nicht im Repository liegen, und wir haben ihn für diese Seite nicht reproduziert, deshalb veröffentlichen wir keine Geschwindigkeitsangabe.",
        },
        {
          title: "Claude als Client von Elara OS",
          status: "working",
          body: "Ein Client für die Anthropic-API, ein Anmeldeablauf sowie ein Kommandozeilenwerkzeug und ein Assistentenfenster, in E geschrieben und innerhalb von Elara OS laufend. Streaming ist nicht implementiert, und der Assistent steuert das Betriebssystem noch nicht im Auftrag des Benutzers.",
        },
        {
          title: "Agentenzugriff auf Apps",
          status: "partial",
          body: "Der Fenstermanager kann strukturierte Snapshots der Widgets einer App bereitstellen und Eingaben für einen KI-Agenten zustellen, abgesichert durch eine zeitlich begrenzte Zustimmung des Benutzers. Das ist gebaut, ein Live-Test steht noch aus.",
        },
        {
          title: "Agentische Werkzeugnutzung und Hardwarebeschleunigung",
          status: "planned",
          body: "Eine Werkzeugnutzungsschleife für den Claude-Befehl und ein gestufter Plan, die Inferenz auf Lowering in atomare Tasks, Ausführung im GPU-Stil, einen Coprozessor-Chip und das Hardware-Modell zu verlagern. Beides sind bisher nur schriftliche Pläne.",
        },
      ],
    },
    {
      kind: "callout",
      title: "Keine KI-Konstrukte in der Sprache",
      body: "Die Sprache E hat keinen Tensortyp und kein Schlüsselwort für maschinelles Lernen. Die KI-Arbeit steckt in der Standardbibliothek, den Apps des Betriebssystems und den Entwicklerwerkzeugen, sodass sie sich ändern kann, ohne den Befehlssatz zu ändern.",
    },
  ],
};

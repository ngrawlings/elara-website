import type { DevPage } from "../types";

export const introducingE: DevPage = {
  slug: "introducing-e",
  group: "start",
  nav: "Einführung in E",
  title: "Einführung in E",
  headline: "E: die Sprache, auf der alles andere aufbaut.",
  lede:
    "E ist die native Sprache von Elara. Das Betriebssystem, sein Desktop und seine Apps, sein Compiler und die anderen Programmiersprachen auf Elara sind alle darin geschrieben. Es sieht aus wie C, aber sein Aufbau folgt der Maschine: Programme sind Kernels aus Workern, die typisierte Nachrichten unter Zugriffslisten austauschen, die die Maschine erzwingt.",
  teaser: "Was E ist, warum es E gibt, wie andere Sprachen darauf aufbauen, und ein erstes Programm.",
  blocks: [
    {
      kind: "text",
      heading: "Warum eine neue Sprache",
      paragraphs: [
        "Das Maschinenmodell von Elara hat keinen geteilten Speicher zwischen Programmen, keine Zeiger, die man fälschen könnte, und keine Systemaufrufe. Programme bestehen aus Workern, von denen jeder seinen Zustand besitzt und eine Art typisierter Nachricht annimmt. Wer an wen senden darf, wird deklariert und erzwungen. Eine Sprache für diese Maschine muss all das direkt ausdrücken können, und E kann es: Ein Worker deklariert den Typ, den er annimmt, ein Kernel deklariert seine Zugriffsliste, und ein Typ kann seinen eigenen Validator mitbringen.",
        "E wird zu Elara Parallel Assembly (EPA) kompiliert, dem Befehlssatz der Maschine, und in eine signierte ausführbare Datei gepackt. Dasselbe Programm läuft heute auf der virtuellen Maschine EPA und ist darauf ausgelegt, unverändert auf Elara-Silizium zu laufen.",
      ],
    },
    {
      kind: "cards",
      heading: "Die Grundlage für jede andere Sprache",
      intro: "Keine andere Sprache auf Elara braucht einen C-Compiler oder eine separate Laufzeitumgebung. Jede ist ein E-Programm: ein Interpreter oder Compiler, in E geschrieben, vom E-Compiler gebaut und als gewöhnlicher Elara-Kernel ausgeführt. Jede Sprache, die später hinzukommt, wird auf dieselbe Weise gebaut.",
      cards: [
        {
          title: "Elara Script",
          status: "working",
          body: "Eine kleine Skriptsprache für Installations- und Deinstallationsskripte und einfache Automatisierung. Lexer, Parser und Interpreter sind in E geschrieben und laufen im Befehl eos. Version 1: Funktionen, Schleifen und Arithmetik sind späteren Versionen vorbehalten.",
        },
        {
          title: "JavaScript (node)",
          status: "working",
          body: "Eine JavaScript-Engine in E: ein Compiler in ihren eigenen Bytecode und eine virtuelle Maschine, die ihn ausführt, ein Heap mit Garbage Collection und zwei Dutzend node:-Module. Sie stimmt in der Testsuite des Projekts mit Node überein; vollständige Konformität, npm und Netzwerk stehen noch aus.",
        },
        {
          title: "JavaScript im Browser",
          status: "working",
          body: "Dieselbe Engine mit DOM- und Layout-Anbindungen, ebenfalls in E, führt die Skripte von Webseiten im Elara-Browser aus. Die Testsuite von jQuery besteht, abgesehen vom Zeichnen; einige Funktionen wie Datei-Uploads und Cookies sind noch nicht fertig.",
        },
        {
          title: "E, in E geschrieben",
          status: "partial",
          body: "Ein in E geschriebener Compiler für E wird mit Elara OS als die Befehle e2epa und e2epabin ausgeliefert. Er liegt nah am Referenzcompiler, kann sich aber noch nicht selbst neu bauen, daher bleibt der Compiler auf dem Entwicklungsrechner die Referenz.",
        },
        {
          title: "Python",
          status: "planned",
          body: "Python auf Elara ist geplant und soll wie die anderen auf E aufbauen. Die geteilte Heap-Bibliothek, die die JavaScript-Engine nutzt, wurde mit Blick darauf entworfen. Heute gibt es Python nur als Werkzeuge auf dem Entwicklungsrechner.",
        },
      ],
    },
    {
      kind: "code",
      heading: "Ein erster Blick",
      intro: "Das ist ein vollständiges E-Programm. Es deklariert einen Nachrichtentyp mit Validator, einen Kernel, der sich selbst benennt und einen Worker startet, eine Zugriffsliste, die einem anderen Kernel erlaubt, an diesen Worker zu senden, und den Worker selbst.",
      lang: "e",
      title: "hello.e",
      code: `type Hello(int value) {
  validation {
    return value;
  }
}

kernel() {
  kernalId("guide.hello");     // this kernel's name, hashed to a 64-bit identity
  start_worker(greeter);
}

acl {
  "guide.client" -> greeter;    // only guide.client may send to greeter
}

worker greeter(Hello msg) {
  int doubled = msg.value * 2;
  host_signal();                // tell the host (the VM or a test) we ran
}`,
      caption: "kernalId wird mit a geschrieben. Der kernel-Block nimmt keine Parameter, und der acl-Block folgt nach ihm.",
    },
    {
      kind: "layers",
      heading: "Wie ein E-Programm aufgebaut ist",
      layers: [
        { name: "Kernel", detail: "Einer pro Programm. Benennt das Programm, startet seine Worker und beantwortet Systemanfragen in einer Warteschleife." },
        { name: "Zugriffslisten", detail: "acl legt fest, welche Kernels an welche Worker senden dürfen; gsm_acl legt fest, wer die geteilten Datensätze lesen oder schreiben darf, die dieser Kernel besitzt." },
        { name: "Worker", detail: "Jeder nimmt einen Nachrichtentyp oder eine Vereinigung an. Statischer Zustand bleibt zwischen Nachrichten erhalten; alles andere hält eine Nachricht lang." },
        { name: "Typen", detail: "Nachrichten, Datensätze und Zustand sind deklarierte Typen, optional mit validation-, Identitäts- und audit-Blöcken." },
        { name: "Funktionen und Module", detail: "Gewöhnliche Funktionen, Inline-Funktionen und .em-Module, einschließlich der Standardbibliothek." },
      ],
    },
    {
      kind: "table",
      heading: "Wenn du C kennst",
      intro: "E wird dir vertraut vorkommen, mit einigen bewussten Unterschieden und einigen aktuellen Grenzen.",
      columns: ["In C", "In E"],
      rows: [
        ["int f(int x) { … }", "function f(int x) => int { … }"],
        ["struct", "type, mit optionalen validation-, id- und audit-Blöcken"],
        ["malloc, Zeiger, globale Variablen", "Keine. Statischer Worker-Zustand, Pools im Besitz eines einzigen Workers, geprüfte Handles und geteilte Datensätze"],
        ["Threads und Sperren", "Worker und Nachrichten. Jeder Worker besitzt seinen Zustand, also gibt es nichts zu sperren"],
        ["for-Schleifen", "while-Schleifen. for wird geparst, kann aber noch nicht kompiliert werden"],
        ["&, |, ^, <<, +=, ++", "bit_and_i32 und Verwandte aus common/bytes.em, ~ für NOT und x = x + 1"],
        ["Gleitkomma-Literale", "Keine. Gleitkomma läuft über Builtins und num/"],
        ["errno und Rückgabecodes", "fault() mit einer Richtlinie und typisierte Statusantworten"],
      ],
    },
  ],
};

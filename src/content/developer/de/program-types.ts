import type { DevPage } from "../types";

export const programTypes: DevPage = {
  slug: "program-types",
  group: "apps",
  nav: "Programmarten",
  title: "Arten von Elara-OS-Programmen",
  headline: "Vier Arten von Programmen, ein Modell.",
  lede:
    "Elara OS führt vier Arten von Programmen aus, die du schreiben und installieren kannst: Befehle, Apps mit Fenster, Hintergrunddienste und Control-Panel-Seiten. Sie unterscheiden sich darin, wer sie startet und welche Nachrichten sie austauschen. Darunter sind sie dasselbe: eine gepackte ausführbare EPA-Datei, deren Worker in typisierten Nachrichten mit dem Betriebssystem sprechen.",
  teaser: "Befehle, GUI-Apps, Dienste und Control-Panel-Plugins im Vergleich, und was sie gemeinsam haben.",
  blocks: [
    {
      kind: "table",
      heading: "Auf einen Blick",
      columns: ["Art", "Gestartet von", "Empfängt zuerst", "Endet"],
      rows: [
        ["Befehl", "Bash, dem Terminal oder SSH", "CommandStartRequest", "Nach einem CommandExitEvent und einem ProcessTerminateRequest"],
        ["GUI-App", "Der Shell, über das Start-Menü oder per Startschlüssel", "ShellAppPaintRequest, dann Eingabe- und Widget-Ereignisse", "Wenn ihr Hauptfenster geschlossen wird"],
        ["Dienst", "Dem Dienstmanager, beim Booten oder bei service start", "ServiceStartRequest", "Bei ServiceStopRequest, nach der Antwort"],
        ["Control-Panel-Plugin", "Dem Control Panel, wenn seine Seite ausgewählt wird", "ControlPanelPluginAttach", "Mit dem Control Panel"],
      ],
    },
    {
      kind: "list",
      heading: "Was jedes Programm gemeinsam hat",
      items: [
        "kernel() benennt das Programm mit kernalId, startet seine Worker und läuft in einer Schleife über kernel_wait_signal(), wobei es system_dispatch() aufruft.",
        "acl listet auf, welche Kernels an welchen Worker senden dürfen. Auch Antworten sind Zustellungen: Der Worker, der eine Anfrage gesendet hat, braucht einen Eintrag für die Befugnis, die antworten wird, es sei denn, er ist für \"*\" offen.",
        "Zustand, der länger als eine Nachricht halten muss, ist static und liegt in dem Worker, der ihn besitzt.",
        "Worker werden in der Reihenfolge nummeriert, in der sie deklariert werden. Sobald die Nummer eines Workers beim Betriebssystem registriert ist, verschiebe ihn nicht mehr: Deklariere Worker, die du später hinzufügst, am Ende der Datei.",
        "Jedes Programm registriert einen Fehlerhandler. Die Vorlagen verwenden den Standard-Fehlerhandler.",
        "Jede Nachricht, die abgewiesen oder ignoriert wird, wird mit os_drop gemeldet und niemals stillschweigend verworfen.",
      ],
    },
    {
      kind: "code",
      heading: "Das gemeinsame Grundgerüst",
      intro: "Jede Vorlage beginnt mit dieser Form. Die Includes am Ende fügen den Standard-Fehlerhandler hinzu.",
      lang: "e",
      title: "Grundgerüst",
      code: `#include "common/system.em"

kernel() {
  kernalId("org.example.hello.v0.1.x");
  start_worker(hello_ingress);
  start_worker(default_fault_handler);
  fault_handler_register(worker_id(default_fault_handler));
  int source_wid;
  while (source_wid = kernel_wait_signal()) {
    system_dispatch();
  }
}

acl {
  "elara.os.entry" -> default_fault_handler;
  "*" -> hello_ingress;
}

@attributes signal_mail_box_size:2048
worker hello_ingress(SomeRequest request) {
  // ...
}

#include "elara-os/epa/common/fault_protocol.em"
#define ELARA_DEFAULT_FAULT_HANDLER
#include "common/fault_handler.em"`,
      caption: "Kernel-IDs in den Vorlagen folgen dem Muster <package id>.v<major>.<minor>.x. Includes verwenden das Include-Stammverzeichnis von Elara OS, in dem elara-os/epa/… die Protokoll-Header des Betriebssystems enthält.",
    },
    {
      kind: "cards",
      heading: "Außerdem auf Elara",
      cards: [
        {
          title: "Dynamische Bibliotheken",
          status: "partial",
          body: "Ein Kernel, den andere Programme per Namen mit far_signal erreichen und den die Prozessbefugnis vor der App lädt, die ihn braucht, entweder einmal für das ganze System oder privat für eine App. Die Bilddecoder funktionieren so. Wie du deine eigene Bibliothek paketierst, ist noch nicht dokumentiert.",
        },
        {
          title: "Reine Datenpakete",
          status: "working",
          body: "Ein .eos-Paket kann nur Dateien enthalten: Schriften, Themes, Beispieldaten. Sein run.es kopiert sie in sein Home-Verzeichnis.",
        },
        {
          title: "Elara Script",
          status: "working",
          body: "Die Sprache der run.es-Installationsskripte. Sie installiert und registriert Programme; sie ist keine Sprache, um sie zu schreiben. Siehe „Pakete“.",
        },
      ],
    },
    {
      kind: "callout",
      title: "Wie diese Beispiele geprüft wurden",
      body: "Jedes „Hallo, Welt“ in diesem Abschnitt wurde mit der aktuellen Elara-Toolchain gebaut und in ein .eos-Paket gepackt, und sein Installationsskript wurde geprüft. Für diesen Leitfaden wurden sie noch nicht vollständig auf Elara OS ausgeführt.",
    },
  ],
};

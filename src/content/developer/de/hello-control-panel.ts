import type { DevPage } from "../types";

export const helloControlPanel: DevPage = {
  slug: "hello-control-panel",
  group: "apps",
  nav: "Eine Control-Panel-Seite",
  title: "Hallo, Welt: ein Control-Panel-Plugin",
  headline: "Deine erste Control-Panel-Seite.",
  lede:
    "Ein Control-Panel-Plugin fügt dem Control Panel eine Seite hinzu. Es hat kein eigenes Fenster: Es beschreibt seine Seite als Zeilen aus Beschriftungen, Werten und Schaltflächen, und das Control Panel zeichnet sie im Systemstil. Klicks auf Schaltflächen kommen als Aktionsnachrichten zurück.",
  teaser: "Eine Control-Panel-Seite mit einer Überschrift, einem Wert und einer Schaltfläche, die ihn ändert.",
  blocks: [
    {
      kind: "code",
      heading: "Der Nachrichtenablauf",
      lang: "text",
      title: "Nachrichten",
      code: `Control Panel -> plugin worker 1   ControlPanelPluginAttach   (on launch and each time the page is selected)
plugin -> Control Panel            ControlPanelPluginRow x n, then ControlPanelPluginCommit
Control Panel -> plugin worker 1   ControlPanelPluginAction   (a button was pressed)`,
      caption: "Eine Seite hat bis zu 14 Zeilen. Jede Zeile hat eine Beschriftung und einen Wert von bis zu 32 Bytes sowie bis zu zwei Schaltflächen mit 16-Byte-Beschriftungen und Aktions-IDs, die du selbst wählst. Die Zeilen einer Revision erscheinen erst, wenn ihr Commit eintrifft.",
    },
    {
      kind: "code",
      heading: "Das Programm",
      lang: "e",
      title: "src/entry.e",
      code: `#include "elara-os/epa/app/control_panel/control_panel_plugin_protocol.em"   // includes common/system.em
#include "common/string.em"
#include "elara-os/epa/common/drop_report.em"

// One page with a heading and a "Say hello" button.
function hello_row(int parent_pid, int slot, int revision, int row, int kind,
                   local_ref label, int label_len, local_ref value, int value_len,
                   local_ref b1, int b1_len, int b1_action) => int {
  local ControlPanelPluginRow r;
  r.protocol_magic = control_panel_plugin_magic;
  r.plugin_slot = slot;
  r.revision = revision;
  r.row_index = row;
  r.kind = kind;
  r.flags = 0;
  r.label_len = label_len;
  r.label_w0 = control_panel_plugin_pack_word(label, label_len, 0);
  r.label_w1 = control_panel_plugin_pack_word(label, label_len, 4);
  r.label_w2 = control_panel_plugin_pack_word(label, label_len, 8);
  r.label_w3 = control_panel_plugin_pack_word(label, label_len, 12);
  r.label_w4 = control_panel_plugin_pack_word(label, label_len, 16);
  r.label_w5 = control_panel_plugin_pack_word(label, label_len, 20);
  r.label_w6 = control_panel_plugin_pack_word(label, label_len, 24);
  r.label_w7 = control_panel_plugin_pack_word(label, label_len, 28);
  r.value_len = value_len;
  r.value_w0 = control_panel_plugin_pack_word(value, value_len, 0);
  r.value_w1 = control_panel_plugin_pack_word(value, value_len, 4);
  r.value_w2 = control_panel_plugin_pack_word(value, value_len, 8);
  r.value_w3 = control_panel_plugin_pack_word(value, value_len, 12);
  r.value_w4 = control_panel_plugin_pack_word(value, value_len, 16);
  r.value_w5 = control_panel_plugin_pack_word(value, value_len, 20);
  r.value_w6 = control_panel_plugin_pack_word(value, value_len, 24);
  r.value_w7 = control_panel_plugin_pack_word(value, value_len, 28);
  r.button1_len = b1_len;
  r.button1_w0 = control_panel_plugin_pack_word(b1, b1_len, 0);
  r.button1_w1 = control_panel_plugin_pack_word(b1, b1_len, 4);
  r.button1_w2 = control_panel_plugin_pack_word(b1, b1_len, 8);
  r.button1_w3 = control_panel_plugin_pack_word(b1, b1_len, 12);
  r.button1_action = b1_action;
  r.button2_len = 0;
  r.button2_w0 = 0;
  r.button2_w1 = 0;
  r.button2_w2 = 0;
  r.button2_w3 = 0;
  r.button2_action = 0;
  far_signal(parent_pid, 0, control_panel_plugin_shell_worker_ordinal, r);
  return row + 1;
}

function hello_page(int parent_pid, int slot, int revision, int clicks) => int {
  local byte[4] empty;
  local ControlPanelPluginCommit c;
  hello_row(parent_pid, slot, revision, 0, control_panel_plugin_row_heading,
            "Hello", empty, 0, empty, 0, 0);
  if (clicks > 0) {
    hello_row(parent_pid, slot, revision, 1, control_panel_plugin_row_text,
              "Greeting", "Hello, Elara!", "Say hello", 1);
  } else {
    hello_row(parent_pid, slot, revision, 1, control_panel_plugin_row_text,
              "Greeting", "(press the button)", "Say hello", 1);
  }
  c.protocol_magic = control_panel_plugin_magic;
  c.plugin_slot = slot;
  c.revision = revision;
  c.row_count = 2;
  c.flags = 0;
  far_signal(parent_pid, 0, control_panel_plugin_shell_worker_ordinal, c);
  return 2;
}

kernel() {
  kernalId("org.example.hellopanel.v0.1.x");
  start_worker(hello_panel_ingress);   // must be worker 1 (control_panel_plugin_ingress_worker_id)
  start_worker(default_fault_handler);
  fault_handler_register(worker_id(default_fault_handler));
  int source_wid;
  while (source_wid = kernel_wait_signal()) {
    system_dispatch();
  }
}

acl {
  "elara.os.entry" -> default_fault_handler;
  "*" -> hello_panel_ingress;
}

worker hello_panel_ingress(ControlPanelPluginAttach|ControlPanelPluginAction event) {
  static int parent_pid;
  static int slot;
  static int revision;
  static int clicks;
  int event_type = typeof(event);
  if (event_type == typeid(ControlPanelPluginAttach)) {
    // The attach must come from the process it names.
    if (current_payload_load_i32(0) == control_panel_plugin_magic && current_payload_load_i32(4) == ingress_source_process_id()) {
      parent_pid = current_payload_load_i32(4);
      slot = current_payload_load_i32(12);
      revision = revision + 1;
      hello_page(parent_pid, slot, revision, clicks);
    } else {
      os_drop(os_drop_denied, "hello panel: bad attach");
    }
  }
  if (event_type == typeid(ControlPanelPluginAction)) {
    if (parent_pid > 0 && ingress_source_process_id() == parent_pid && current_payload_load_i32(4) == slot) {
      if (current_payload_load_i32(8) == 1) { clicks = clicks + 1; }
      revision = revision + 1;
      hello_page(parent_pid, slot, revision, clicks);
    } else {
      os_drop(os_drop_denied, "hello panel: action from a process that did not attach");
    }
  }
}

#include "elara-os/epa/common/fault_protocol.em"
#define ELARA_DEFAULT_FAULT_HANDLER
#include "common/fault_handler.em"
`,
    },
    {
      kind: "steps",
      heading: "So funktioniert es",
      steps: [
        "Das Control Panel startet das Plugin, wenn seine Seite zum ersten Mal ausgewählt wird, und sendet ControlPanelPluginAttach an Worker 1, daher muss der Ingress-Worker als Erster gestartet werden.",
        "Der Worker prüft, ob das Attach von dem Prozess kam, den es nennt, und merkt sich dann diesen Prozess und den Slot in statischen Variablen.",
        "hello_page sendet pro Zeile eine ControlPanelPluginRow, wobei control_panel_plugin_pack_word den Text zu vier Bytes pro Wort packt, und danach ein ControlPanelPluginCommit mit derselben Revisionsnummer.",
        "Wird die Schaltfläche mit der Aktions-ID 1 gedrückt, prüft der Worker, ob die Aktion vom angehängten Control Panel kommt, zählt den Klick und sendet eine neue Revision der Seite.",
        "Alles andere wird mit os_drop abgewiesen, sodass nichts stillschweigend ignoriert wird.",
      ],
    },
    {
      kind: "code",
      heading: "Das Installationsskript",
      lang: "text",
      title: "package/run.es",
      code: `bundle  org.example.hellopanel
name    "Hello panel"
version 0.1.0
kind    app
elara   ">=0.1.0 <1.0.0"

on install
  copy "hellopanel.epa.bin" "$APP_HOME/hellopanel.epa.bin"
  register panel hello "Hello" "$APP_HOME/hellopanel.epa.bin"
end

on uninstall
  unregister panel hello
end`,
      caption: "register panel fügt die Seite zu /etc/control-panel/plugins.json hinzu. Höchstens vier Plugins können registriert werden; die ID darf bis zu 32 Bytes lang sein, der Titel bis zu 16. Die ausführbare Datei muss im Home-Verzeichnis des Pakets liegen.",
    },
    {
      kind: "list",
      heading: "Häufige Fehler",
      items: [
        "Einen anderen Worker vor dem Ingress-Worker starten. Das Control Panel sendet immer an Worker 1.",
        "Ein Attach oder eine Aktion annehmen, ohne zu prüfen, welcher Prozess sie gesendet hat.",
        "Zeilen ohne Commit derselben Revision senden: Dann erscheint nichts.",
        "Text, der länger als 32 Bytes ist (oder 16 auf einer Schaltfläche), wird abgeschnitten.",
        "common/system.em ein zweites Mal einbinden. Der Header des Plugin-Protokolls bindet es bereits ein.",
      ],
    },
  ],
};

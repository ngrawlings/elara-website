import type { DevPage } from "./types";

export const helloControlPanel: DevPage = {
  slug: "hello-control-panel",
  group: "apps",
  nav: "A Control Panel page",
  title: "Hello, world: a Control Panel plugin",
  headline: "Your first Control Panel page.",
  lede:
    "A Control Panel plugin adds a page to the Control Panel. It has no window of its own: it describes its page as rows of labels, values and buttons, and the Control Panel draws them in the system style. Button presses come back as action messages.",
  teaser: "A Control Panel page with a heading, a value and a button that changes it.",
  blocks: [
    {
      kind: "code",
      heading: "The conversation",
      lang: "text",
      title: "messages",
      code: `Control Panel -> plugin worker 1   ControlPanelPluginAttach   (on launch and each time the page is selected)
plugin -> Control Panel            ControlPanelPluginRow x n, then ControlPanelPluginCommit
Control Panel -> plugin worker 1   ControlPanelPluginAction   (a button was pressed)`,
      caption: "A page has up to 14 rows. Each row has a label and a value of up to 32 bytes and up to two buttons with 16-byte captions and action ids you choose. Rows of a revision appear only when its commit arrives.",
    },
    {
      kind: "code",
      heading: "The program",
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
  kernelId("org.example.hellopanel.v0.1.x");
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
      heading: "How it works",
      steps: [
        "The Control Panel launches the plugin the first time its page is selected and sends ControlPanelPluginAttach to worker 1, so the ingress worker must be started first.",
        "The worker checks the attach came from the process it names, then remembers that process and the slot in static variables.",
        "hello_page sends one ControlPanelPluginRow per row, packing text four bytes to a word with control_panel_plugin_pack_word, then a ControlPanelPluginCommit with the same revision number.",
        "When the button with action id 1 is pressed, the worker checks the action comes from the attached Control Panel, counts the click and sends a new revision of the page.",
        "Anything else is refused with os_drop, so nothing is ignored silently.",
      ],
    },
    {
      kind: "code",
      heading: "The install script",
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
      caption: "register panel adds the page to /etc/control-panel/plugins.json. At most four plugins can be registered; the id is up to 32 bytes and the title up to 16. The executable must be inside the package's home.",
    },
    {
      kind: "list",
      heading: "Common mistakes",
      items: [
        "Starting another worker before the ingress worker. The Control Panel always sends to worker 1.",
        "Accepting an attach or an action without checking which process sent it.",
        "Sending rows without a commit of the same revision: nothing appears.",
        "Text longer than 32 bytes, or 16 on a button, is cut off.",
        "Including common/system.em again. The plugin protocol header already includes it.",
      ],
    },
  ],
};

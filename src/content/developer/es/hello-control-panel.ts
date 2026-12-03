import type { DevPage } from "../types";

export const helloControlPanel: DevPage = {
  slug: "hello-control-panel",
  group: "apps",
  nav: "Una página del Control Panel",
  title: "«Hola, mundo»: un plugin del Control Panel",
  headline: "Tu primera página del Control Panel.",
  lede:
    "Un plugin del Control Panel añade una página al Control Panel. No tiene ventana propia: describe su página como filas de etiquetas, valores y botones, y el Control Panel las dibuja con el estilo del sistema. Las pulsaciones de botón vuelven como mensajes de acción.",
  teaser: "Una página del Control Panel con un encabezado, un valor y un botón que lo cambia.",
  blocks: [
    {
      kind: "code",
      heading: "La conversación",
      lang: "text",
      title: "mensajes",
      code: `Control Panel -> plugin worker 1   ControlPanelPluginAttach   (on launch and each time the page is selected)
plugin -> Control Panel            ControlPanelPluginRow x n, then ControlPanelPluginCommit
Control Panel -> plugin worker 1   ControlPanelPluginAction   (a button was pressed)`,
      caption: "Una página tiene hasta 14 filas. Cada fila tiene una etiqueta y un valor de hasta 32 bytes, y hasta dos botones con textos de 16 bytes e IDs de acción que eliges tú. Las filas de una revisión solo aparecen cuando llega su commit.",
    },
    {
      kind: "code",
      heading: "El programa",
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
      heading: "Cómo funciona",
      steps: [
        "El Control Panel lanza el plugin la primera vez que se selecciona su página y envía ControlPanelPluginAttach al worker 1, así que el worker de entrada debe iniciarse primero.",
        "El worker comprueba que el attach procede del proceso que nombra y después recuerda ese proceso y la ranura en variables estáticas.",
        "hello_page envía un ControlPanelPluginRow por fila, empaquetando el texto de cuatro en cuatro bytes por palabra con control_panel_plugin_pack_word, y después un ControlPanelPluginCommit con el mismo número de revisión.",
        "Cuando se pulsa el botón con el ID de acción 1, el worker comprueba que la acción procede del Control Panel adjunto, cuenta el clic y envía una nueva revisión de la página.",
        "Todo lo demás se rechaza con os_drop, de modo que nada se ignora en silencio.",
      ],
    },
    {
      kind: "code",
      heading: "El script de instalación",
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
      caption: "register panel añade la página a /etc/control-panel/plugins.json. Se pueden registrar como máximo cuatro plugins; el ID tiene hasta 32 bytes y el título hasta 16. El ejecutable debe estar dentro del directorio propio del paquete.",
    },
    {
      kind: "list",
      heading: "Errores habituales",
      items: [
        "Iniciar otro worker antes que el worker de entrada. El Control Panel siempre envía al worker 1.",
        "Aceptar un attach o una acción sin comprobar qué proceso lo envió.",
        "Enviar filas sin un commit de la misma revisión: no aparece nada.",
        "El texto de más de 32 bytes, o de más de 16 en un botón, se corta.",
        "Volver a incluir common/system.em. La cabecera del protocolo del plugin ya lo incluye.",
      ],
    },
  ],
};

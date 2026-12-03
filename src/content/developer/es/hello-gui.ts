import type { DevPage } from "../types";

export const helloGui: DevPage = {
  slug: "hello-gui",
  group: "apps",
  nav: "Una app con interfaz gráfica",
  title: "«Hola, mundo»: una app con interfaz gráfica",
  headline: "Tu primera ventana.",
  lede:
    "Una app con interfaz gráfica describe su ventana como un formulario: un archivo JSON que lista los widgets, su disposición y los eventos que generan. La compilación convierte el formulario en E, y tu código reacciona a ids de evento. Esta app muestra una etiqueta y un botón, y cuenta los clics.",
  teaser: "Una ventana con una etiqueta y un botón, construida con un archivo de formulario y unas pocas líneas de E.",
  blocks: [
    {
      kind: "code",
      heading: "El formulario",
      intro: "Los widgets usan estilos semánticos como primary_button, de modo que el tema activo decide los colores. Cada widget tiene un número wid fijo; next_wid solo crece.",
      lang: "text",
      title: "src/helloform.form.json",
      code: `{
  "format": "elara.ui.form",
  "version": 3,
  "form": {
    "id": "helloform",
    "title": "Hello Form",
    "size": {"width": 320, "height": 140},
    "flags": ["activate"],
    "app": {"kernel_id": "org.example.helloform.v0.1.x", "app_key": "helloform", "surface_id": 1},
    "next_wid": 4,
    "root": {
      "id": "root", "wid": 1, "type": "grid",
      "size": {"width": 320, "height": 140},
      "style": "surface",
      "container": {
        "type": "grid",
        "columns": [{"mode": "fill", "weight": 1}],
        "rows": [{"mode": "fixed", "size": 24}, {"mode": "fixed", "size": 36}],
        "gap": 12, "padding": 16
      },
      "children": [
        {"id": "status", "wid": 2, "type": "label", "layout": {"row": 0, "column": 0},
         "size": {"width": 200, "height": 24}, "props": {"text": "Hello, Elara!"}},
        {"id": "greet_button", "wid": 3, "type": "button",
         "layout": {"row": 1, "column": 0, "align_h": "start"},
         "size": {"width": 120, "height": 36}, "style": "primary_button",
         "props": {"text": "Click me", "default": true}, "events": {"click": "on_greet"}}
      ]
    }
  }
}`,
      caption: "La compilación ejecuta el generador de formularios, que escribe helloform.form.em con constantes como helloform_w_status (un widget) y helloform_ev_on_greet (un evento), además de helloform_ui_init, helloform_register y helloform_app_id. No edites nunca el archivo generado.",
    },
    {
      kind: "code",
      heading: "El código",
      lang: "e",
      title: "src/entry.e",
      code: `#include "elara-os/epa/app/shell/shell_input_protocol.em"
#include "helloform.form.em"          // generated from helloform.form.json

#include "common/system.em"

kernel() {
  kernelId("org.example.helloform.v0.1.x");
  int pid = current_process_id();

  start_worker(helloform_dispatch_ingress);
  start_worker(helloform_window_action_ingress);
  start_worker(helloform_state_ingress);

  start_worker(default_fault_handler);
  fault_handler_register(worker_id(default_fault_handler));
  helloform_register(worker_id(helloform_dispatch_ingress));

  frame_begin(shell_app_frame_magic, pid, helloform_app_id(), worker_id(helloform_dispatch_ingress), 1);
  frame_commit();
  host_signal();

  int source_wid;
  while (source_wid = kernel_wait_signal()) {
    system_dispatch();
  }
}

acl {
  "elara.os.entry" -> default_fault_handler;
  "*" -> helloform_dispatch_ingress;
}

@attributes signal_mail_box_size:2048
worker helloform_dispatch_ingress(ShellAppPaintRequest|AppWidgetActivated|ShellInputEvent|AppWindowAction event) {
  dispatch(helloform_router, event);
}

router helloform_router {
  ShellAppPaintRequest => helloform_state_ingress,
  AppWidgetActivated => helloform_state_ingress,
  ShellInputEvent => helloform_state_ingress,
  AppWindowAction => helloform_window_action_ingress
}

@attributes signal_mail_box_size:4096
worker helloform_state_ingress(ShellAppPaintRequest|AppWidgetActivated|ShellInputEvent event) {
  static int ui_idx;
  static int ui_gen;
  static int ui_ready;
  static int clicks;
  int ui_event = 0;

  if (ui_ready == 0) {
    ui_ready = 1;
    ghs_alloc_bytes(helloform_ui_bytes, ui_idx, ui_gen);
    helloform_ui_init(ui_idx, ui_gen);
  }

  ui_event = ui_handle_event(ui_idx, ui_gen, typeof(event));
  if (ui_event == helloform_ev_on_greet) {
    clicks = clicks + 1;
    ui_set_text_i32(ui_idx, ui_gen, helloform_w_status, clicks);
  }
  ui_paint_if_dirty(ui_idx, ui_gen);
}

#include "elara-os/epa/common/fault_protocol.em"
#define ELARA_DEFAULT_FAULT_HANDLER
#include "common/fault_handler.em"

// Declared last on purpose: worker ids are positional, and the registered dispatch worker must not move.
worker helloform_window_action_ingress(AppWindowAction event) {
  int wa_app_id = current_payload_load_i32(4);
  int wa_window_id = current_payload_load_i32(8);
  int wa_action = current_payload_load_i32(12);
  int wa_is_main = current_payload_load_i32(16);
  app_window_default_action(wa_app_id, wa_window_id, wa_action, wa_is_main);
}`,
    },
    {
      kind: "steps",
      heading: "Cómo funciona",
      steps: [
        "kernel() inicia tres workers, registra el worker de despacho en la shell (helloform_register envía un ShellAppRouteRegistration) y envía un primer fotograma vacío para que la ventana aparezca enseguida.",
        "El worker de despacho es la única puerta pública de la app. Un router entrega cada mensaje al worker privado que corresponde sin copiarlo.",
        "El worker de estado es dueño de todo lo que cambia. Con su primer mensaje reserva el estado del formulario y lo inicializa; guarda el identificador en variables estáticas.",
        "ui_handle_event convierte un mensaje en bruto de pintado, clic o tecla en un id de evento del formulario. No hay callbacks: el worker compara el id con helloform_ev_on_greet y actúa.",
        "ui_set_text_i32 cambia la etiqueta, y ui_paint_if_dirty envía un nuevo fotograma de widgets a la shell solo cuando algo ha cambiado.",
        "Cerrar, minimizar y maximizar la ventana van al worker de acciones de ventana, donde app_window_default_action da el comportamiento estándar: cerrar la ventana principal termina la app.",
      ],
    },
    {
      kind: "code",
      heading: "El script de instalación",
      intro: "La clave de lanzamiento, aquí helloform, debe coincidir con el app_key del formulario. register menu añade una entrada al menú Start.",
      lang: "text",
      title: "package/run.es",
      code: `bundle  org.example.helloform
name    "Hello Form"
version 0.1.0
kind    app
elara   ">=0.1.0 <1.0.0"

on install
  copy "helloform.epa.bin" "$APP_HOME/helloform.epa.bin"
  register app helloform "$APP_HOME/helloform.epa.bin"
  register menu Accessories "Hello Form" helloform
end

on uninstall
  unregister menu helloform
  unregister app helloform
end`,
    },
    {
      kind: "table",
      heading: "Funciones del entorno de formularios",
      intro: "Tu worker de estado lee y cambia los widgets a través del entorno de formularios, mediante las constantes de widget generadas.",
      columns: ["Función", "Qué hace"],
      rows: [
        ["ui_set_text(ui_idx, ui_gen, wid, text, len), ui_set_text_i32(..., wid, value)", "Cambia el texto de un widget o muestra un número."],
        ["ui_copy_text, ui_text_len", "Lee el texto de un campo de entrada."],
        ["ui_value, ui_set_value, ui_checked, ui_set_checked", "Valores de controles deslizantes, listas y casillas de verificación."],
        ["ui_set_enabled, ui_set_visible, ui_set_error, ui_set_focus", "Activa, oculta, marca un error o mueve el foco."],
        ["ui_event_widget(ui_idx, ui_gen)", "Qué widget generó el último evento, para listas y manejadores compartidos."],
        ["ui_paint_if_dirty(ui_idx, ui_gen)", "Envía un nuevo fotograma si algo ha cambiado."],
      ],
    },
    {
      kind: "list",
      heading: "Errores habituales",
      items: [
        "Editar el archivo .form.em generado. Se reescribe en cada compilación.",
        "Reutilizar un wid tras eliminar un widget. Usa siempre next_wid.",
        "Fijar colores directos en lugar de estilos semánticos; la app chocará con el tema del usuario.",
        "Añadir un worker por encima del worker de despacho después de haberlo registrado. Los ids de worker son posicionales: añade los workers nuevos al final.",
        "Un worker que envía peticiones de archivos o de red necesita una entrada acl para la autoridad que responde, salvo que esté abierto a \"*\".",
        "La disposición queda fijada al generar el formulario: los widgets ocultos no hacen que se recoloque el resto, y las ventanas todavía no se pueden redimensionar.",
      ],
    },
    {
      kind: "callout",
      title: "Sin formularios",
      body: "Los formularios se apoyan en un protocolo de más bajo nivel que también puedes usar directamente: en cada ShellAppPaintRequest, la app envía a la shell WidgetFrameBegin, un WidgetNode por widget y WidgetFrameCommit (consulta Tipos del sistema). La plantilla gui (elara_dev.py new --kind gui) es un ejemplo completo, construido a mano, de una etiqueta, un botón y un contador de clics.",
    },
  ],
};

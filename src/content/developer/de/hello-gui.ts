import type { DevPage } from "../types";

export const helloGui: DevPage = {
  slug: "hello-gui",
  group: "apps",
  nav: "Eine GUI-App",
  title: "Hallo, Welt: eine GUI-App",
  headline: "Dein erstes Fenster.",
  lede:
    "Eine GUI-App beschreibt ihr Fenster als Formular: eine JSON-Datei, die die Widgets, ihr Layout und die Ereignisse auflistet, die sie auslösen. Der Build macht aus dem Formular E-Code, und dein Code reagiert auf Ereignis-IDs. Diese App zeigt ein Label und einen Button und zählt die Klicks.",
  teaser: "Ein Fenster mit einem Label und einem Button, gebaut mit einer Formulardatei und ein paar Zeilen E.",
  blocks: [
    {
      kind: "code",
      heading: "Das Formular",
      intro: "Widgets verwenden semantische Stile wie primary_button, sodass das aktive Theme über die Farben entscheidet. Jedes Widget hat eine feste wid-Nummer; next_wid wächst immer nur.",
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
      caption: "Der Build führt den Formulargenerator aus, der helloform.form.em mit Konstanten wie helloform_w_status (ein Widget) und helloform_ev_on_greet (ein Ereignis) schreibt, dazu helloform_ui_init, helloform_register und helloform_app_id. Bearbeite die generierte Datei niemals.",
    },
    {
      kind: "code",
      heading: "Der Code",
      lang: "e",
      title: "src/entry.e",
      code: `#include "elara-os/epa/app/shell/shell_input_protocol.em"
#include "helloform.form.em"          // generated from helloform.form.json

#include "common/system.em"

kernel() {
  kernalId("org.example.helloform.v0.1.x");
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
      heading: "Wie es funktioniert",
      steps: [
        "kernel() startet drei Worker, registriert den Dispatch-Worker bei der Shell (helloform_register sendet eine ShellAppRouteRegistration) und sendet einen leeren ersten Frame, damit das Fenster sofort erscheint.",
        "Der Dispatch-Worker ist die einzige öffentliche Tür der App. Ein Router reicht jede Nachricht an den richtigen privaten Worker weiter, ohne sie zu kopieren.",
        "Der Zustands-Worker besitzt alles, was sich ändert. Bei seiner ersten Nachricht reserviert er den Zustand des Formulars und initialisiert ihn; das Handle hält er in statischen Variablen.",
        "ui_handle_event macht aus einer rohen Zeichen-, Klick- oder Tastennachricht eine Ereignis-ID aus dem Formular. Es gibt keine Callbacks: Der Worker vergleicht die ID mit helloform_ev_on_greet und handelt.",
        "ui_set_text_i32 ändert das Label, und ui_paint_if_dirty sendet nur dann einen neuen Frame mit Widgets an die Shell, wenn sich etwas geändert hat.",
        "Schließen, Minimieren und Maximieren des Fensters gehen an den Fensteraktions-Worker, wo app_window_default_action das Standardverhalten liefert: Das Schließen des Hauptfensters beendet die App.",
      ],
    },
    {
      kind: "code",
      heading: "Das Installationsskript",
      intro: "Der Startschlüssel, hier helloform, muss mit dem app_key des Formulars übereinstimmen. register menu fügt einen Eintrag im Start-Menü hinzu.",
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
      heading: "Funktionen der Formular-Laufzeit",
      intro: "Dein Zustands-Worker liest und ändert Widgets über die Formular-Laufzeit, anhand der generierten Widget-Konstanten.",
      columns: ["Funktion", "Bewirkt"],
      rows: [
        ["ui_set_text(ui_idx, ui_gen, wid, text, len), ui_set_text_i32(..., wid, value)", "Ändert den Text eines Widgets oder zeigt eine Zahl an."],
        ["ui_copy_text, ui_text_len", "Liest den Text eines Eingabefelds."],
        ["ui_value, ui_set_value, ui_checked, ui_set_checked", "Werte von Schiebereglern, Listen und Kontrollkästchen."],
        ["ui_set_enabled, ui_set_visible, ui_set_error, ui_set_focus", "Aktiviert, blendet aus, markiert einen Fehler oder verschiebt den Fokus."],
        ["ui_event_widget(ui_idx, ui_gen)", "Welches Widget das letzte Ereignis ausgelöst hat, für Listen und gemeinsame Handler."],
        ["ui_paint_if_dirty(ui_idx, ui_gen)", "Sendet einen neuen Frame, wenn sich etwas geändert hat."],
      ],
    },
    {
      kind: "list",
      heading: "Häufige Fehler",
      items: [
        "Die generierte .form.em-Datei zu bearbeiten. Sie wird bei jedem Build neu geschrieben.",
        "Eine wid nach dem Löschen eines Widgets wiederzuverwenden. Nimm immer next_wid.",
        "Rohe Farben statt semantischer Stile zu setzen; die App beißt sich dann mit dem Theme des Benutzers.",
        "Einen Worker oberhalb des Dispatch-Workers einzufügen, nachdem dieser registriert wurde. Worker-IDs ergeben sich aus der Position: Füge neue Worker am Ende hinzu.",
        "Ein Worker, der Datei- oder Netzwerkanfragen sendet, braucht einen acl-Eintrag für die Befugnis, die antwortet, es sei denn, er ist für \"*\" offen.",
        "Das Layout wird beim Generieren des Formulars festgelegt: Ausgeblendete Widgets lösen keinen Neuumbruch aus, und die Größe von Fenstern lässt sich noch nicht ändern.",
      ],
    },
    {
      kind: "callout",
      title: "Ohne Formulare",
      body: "Formulare bauen auf einem tieferliegenden Protokoll auf, das du auch direkt verwenden kannst: Bei jeder ShellAppPaintRequest sendet die App WidgetFrameBegin, ein WidgetNode pro Widget und WidgetFrameCommit an die Shell (siehe „OS-Typen“). Die gui-Vorlage (elara_dev.py new --kind gui) ist ein vollständiges, von Hand gebautes Beispiel mit einem Label, einem Button und einem Klickzähler.",
    },
  ],
};

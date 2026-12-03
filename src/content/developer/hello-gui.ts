import type { DevPage } from "./types";

export const helloGui: DevPage = {
  slug: "hello-gui",
  group: "apps",
  nav: "A GUI app",
  title: "Hello, world: a GUI app",
  headline: "Your first window.",
  lede:
    "A GUI app describes its window as a form: a JSON file listing the widgets, their layout and the events they raise. The build turns the form into E, and your code reacts to event ids. This app shows a label and a button, and counts the clicks.",
  teaser: "A window with a label and a button, built with a form file and a few lines of E.",
  blocks: [
    {
      kind: "code",
      heading: "The form",
      intro: "Widgets use semantic styles such as primary_button, so the active theme decides the colours. Each widget has a fixed wid number; next_wid only ever grows.",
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
      caption: "The build runs the form generator, which writes helloform.form.em with constants such as helloform_w_status (a widget) and helloform_ev_on_greet (an event), plus helloform_ui_init, helloform_register and helloform_app_id. Never edit the generated file.",
    },
    {
      kind: "code",
      heading: "The code",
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
      heading: "How it works",
      steps: [
        "kernel() starts three workers, registers the dispatch worker with the shell (helloform_register sends a ShellAppRouteRegistration) and sends an empty first frame so the window appears at once.",
        "The dispatch worker is the app's only public door. A router hands each message to the right private worker without copying it.",
        "The state worker owns everything that changes. On its first message it allocates the form's state and initialises it; it keeps the handle in static variables.",
        "ui_handle_event turns a raw paint, click or key message into an event id from the form. There are no callbacks: the worker compares the id with helloform_ev_on_greet and acts.",
        "ui_set_text_i32 changes the label, and ui_paint_if_dirty sends a new frame of widgets to the shell only when something changed.",
        "Window close, minimise and maximise go to the window-action worker, where app_window_default_action gives the standard behaviour: closing the main window ends the app.",
      ],
    },
    {
      kind: "code",
      heading: "The install script",
      intro: "The launch key, here helloform, must match the form's app_key. register menu adds a Start menu entry.",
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
      heading: "Form runtime functions",
      intro: "Your state worker reads and changes widgets through the form runtime, by the generated widget constants.",
      columns: ["Function", "Does"],
      rows: [
        ["ui_set_text(ui_idx, ui_gen, wid, text, len), ui_set_text_i32(..., wid, value)", "Change a widget's text, or show a number."],
        ["ui_copy_text, ui_text_len", "Read the text of an entry field."],
        ["ui_value, ui_set_value, ui_checked, ui_set_checked", "Values of sliders, lists and check boxes."],
        ["ui_set_enabled, ui_set_visible, ui_set_error, ui_set_focus", "Enable, hide, flag an error or move the focus."],
        ["ui_event_widget(ui_idx, ui_gen)", "Which widget raised the last event, for lists and shared handlers."],
        ["ui_paint_if_dirty(ui_idx, ui_gen)", "Send a new frame if anything changed."],
      ],
    },
    {
      kind: "list",
      heading: "Common mistakes",
      items: [
        "Editing the generated .form.em file. It is rewritten on every build.",
        "Reusing a wid after deleting a widget. Always take next_wid.",
        "Setting raw colours instead of semantic styles; the app will clash with the user's theme.",
        "Adding a worker above the dispatch worker after it has been registered. Worker ids are positional: add new workers at the end.",
        "A worker that sends file or network requests needs an acl entry for the authority that replies, unless it is open to \"*\".",
        "Layout is fixed when the form is generated: hidden widgets do not reflow, and windows cannot be resized yet.",
      ],
    },
    {
      kind: "callout",
      title: "Without forms",
      body: "Forms build on a lower-level protocol you can also use directly: on each ShellAppPaintRequest the app sends WidgetFrameBegin, one WidgetNode per widget and WidgetFrameCommit to the shell (see OS types). The gui template (elara_dev.py new --kind gui) is a complete hand-built example of a label, a button and a click counter.",
    },
  ],
};

---
library: lib/ui
title: lib/ui
group: libraries
status: working
summary: Connects an app’s window to the desktop: forms, rich text, images and 3D views.
summary_es: Conecta la ventana de una aplicación con el escritorio: formularios, texto enriquecido, imágenes y vistas 3D.
summary_de: Verbindet das Fenster einer App mit dem Desktop: Formulare, Rich Text, Bilder und 3D-Ansichten.
related: std-dev, os-window-manager, os-shell, app-model
commit: 36742b3a8
---
## What it does

The Elara OS side of every window. `elara-os/epa/lib/ui/ui_runtime.em@ui_handle_event` joins the form framework in [[std-dev]] to the system: it turns messages from the [[os-shell]] into form events and sends the widgets back. The other files publish content that widgets cannot express.

## Talk to it

- Forms: pass each event to `ui_handle_event` and act on the event id it returns. Most of this code is generated from your form.
- Rich text: `rtc_reset`, then `rtc_rect`, `rtc_run` and `rtc_path_begin`, then `rtc_publish`. `rtc_measure` gives text widths. Text sizes are in sixteenths of a pixel, so fractional sizes draw as laid out. Layer groups add blending, 3D perspective, text-clipped backgrounds and underlines that skip descenders, as the browser needs them.
- Video: `rtc_stream_rect` marks where a stream the app opened is shown, or use a stream rectangle widget in a form. Only a remote client shows the picture; the machine's own screen shows a placeholder.
- Own pixels and shaped windows: `sfc_publish`.
- 3D: `view3d_publish`.
- Toolbars in hand-built windows: `ui_tool_pack`.
- The display: `elara-os/epa/lib/ui/display_profile.em@display_layout_fits` and its neighbours tell an app whether it runs on a desktop or a handheld, with a mouse or touch, and how large its area is, so one program can carry several layouts. An app with none that fits calls `display_profile_refuse`: the user sees that it has no layout for this display, and it ends. Defined before the include, a gate function makes that decision once, on the first view.

## Good to know

Rich text, pixels and 3D need a second small worker in your own kernel that hands the finished buffer to [[os-window-manager]], because a shared buffer has one owner at a time; the header of `elara-os/epa/lib/ui/rich_text_client.em@ELARA_NOTE` shows it. One rich text surface holds up to 2048 text runs, 1024 rectangles and 32 KiB of text. A form's multi-line text area holds about 1 KiB. A single-line text input shows its whole 32-byte value. `elara-os/epa/lib/ui/ui_icon_paint.em@ui_icon_paint` is for the renderer, not for apps.

## Where to start

- `elara-os/GUI_FORMS.md` and `elara-os/RICH_TEXT_RENDERING.md`.

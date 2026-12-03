---
library: lib/ui
title: lib/ui
group: libraries
status: working
summary: Connects an app’s window to the desktop: forms, rich text, images and 3D views.
summary_es: Conecta la ventana de una aplicación con el escritorio: formularios, texto enriquecido, imágenes y vistas 3D.
summary_de: Verbindet das Fenster einer App mit dem Desktop: Formulare, Rich Text, Bilder und 3D-Ansichten.
related: std-dev, os-window-manager, os-shell, app-model
commit: 40117c5d4
---
## What it does

The Elara OS side of every window. `elara-os/epa/lib/ui/ui_runtime.em@ui_handle_event` joins the form framework in [[std-dev]] to the system: it turns messages from the [[os-shell]] into form events and sends the widgets back. The other files publish content that widgets cannot express.

## Talk to it

- Forms: pass each event to `ui_handle_event` and act on the event id it returns. Most of this code is generated from your form.
- Rich text: `rtc_reset`, then `rtc_rect`, `rtc_run` and `rtc_path_begin`, then `rtc_publish`. `rtc_measure` gives text widths.
- Own pixels and shaped windows: `sfc_publish`.
- 3D: `view3d_publish`.
- Toolbars in hand-built windows: `ui_tool_pack`.

## Good to know

Rich text, pixels and 3D need a second small worker in your own kernel that hands the finished buffer to [[os-window-manager]], because a shared buffer has one owner at a time; the header of `elara-os/epa/lib/ui/rich_text_client.em@ELARA_NOTE` shows it. One rich text surface holds up to 2048 text runs, 1024 rectangles and 32 KiB of text. A form's multi-line text area holds about 1 KiB. `elara-os/epa/lib/ui/ui_icon_paint.em@ui_icon_paint` is for the renderer, not for apps.

## Where to start

- `elara-os/GUI_FORMS.md` and `elara-os/RICH_TEXT_RENDERING.md`.

---
kernel: elara.os.window_manager
title: Window manager
title_es: Gestor de ventanas
title_de: Fenstermanager
group: session
status: working
app: windows-and-clock
summary: Keeps one session's windows, draws them into a screen frame and sends input to the right one.
summary_es: Guarda las ventanas de una sesión, las dibuja en un fotograma de pantalla y envía la entrada a la que corresponde.
summary_de: Verwaltet die Fenster einer Sitzung, zeichnet sie in ein Bildschirmbild und leitet Eingaben an das richtige Fenster.
related: os-display-dispatcher, os-shell, modules-font, lib-ui, service-remote-desktop
commit: 40117c5d4
---
## What it does

The window manager owns everything visible in one login session: the wallpaper, windows with their title bars and menus, widgets, the Start menu and clock popup, system dialogs and the pointer shape. Apps describe their content; this kernel draws it.

There is one window manager process per session. The console session and every remote session each have their own, so two users never share window state. It runs as an ordinary process and never writes the real screen: finished frames go to [[os-display-dispatcher]].

## How it works

One worker, `window_manager_state`, holds all windows, widgets, menus and styles. The other workers read and change them by asking it, and it also does the painting, so the drawing code can walk the records directly.

A widget frame arrives from [[os-shell]] as a begin message, one message per widget and a commit. The widgets are collected beside the visible ones. When the expected number has arrived, the new set replaces the old one in a single step, so a half-sent frame is never shown. If the new set is identical, nothing is repainted.

A repaint draws from back to front: wallpaper, desktop icons, app windows by height, then the system layers. Only the changed area needs to reach the screen. Text uses a glyph cache filled by [[modules-font]]; until a glyph is ready a small built-in bitmap letter stands in.

Input arrives as `HidInputEvent`. Keys are translated with the user's keyboard layout and go to the active window. Pointer events go to the topmost window under the pointer; dragging and resizing are handled here.

In a remote session each drawing step is also recorded and sent to [[service-remote-desktop]] as drawing commands instead of pixels.

## Talk to it

Most apps never address this kernel. They send `WidgetFrameBegin`, `WidgetNode` and `WidgetFrameCommit` to the shell, usually through [[lib-ui]], and receive `AppWidgetActivated`, `AppWindowAction` and `AppWindowResized` back through the shell.

For content that is not widgets, an app sends a block straight to its session's window manager, found with `shell_route_target_window_manager_pid()`:

- `WindowManagerTerminalGridBlob` for a grid of characters, as in [[app-terminal]] and [[app-text-editor]].
- `WindowManagerRichTextBlob` for styled text, images and shapes, as in [[app-browser]].
- `WindowManagerSurfaceBlob` for an image with transparency, as in [[app-persona]].
- `WindowManagerView3dBlob` for a 3D view.

Each is accepted only for a window of the sender. `WindowManagerTextMeasureRequest` returns text widths measured with the fonts that will draw it.

A process that needs the screen size or the active window subscribes through its shell with `elara-os/epa/io/frame/window/window_manager_view_client.em@window_manager_view_client_start`.

## Good to know

- An app's main window id is its process id.
- A single widget frame may hold 512 widgets, and a widget carries at most 32 bytes of text. Longer text belongs in a grid or rich text.
- After a window exists, its position and size belong to the window manager. The size in later frames is ignored, so follow `AppWindowResized`.
- Pointer moves older than one second update the position but do not cause a repaint.
- Worker ids follow declaration order and other kernels address them by number. New workers go last.
- The path can mislead: the file `window_manager.e` is the display dispatcher, and `window_manager_session.e` is this kernel.

## Where to start

- `elara-os/epa/io/frame/window/window_manager_session.e@kernel`: the kernel, its workers and many painters.
- `elara-os/epa/io/frame/window/window_manager_routines.em@window_manager_handle_request`: message handling, hit testing and the repaint.
- `elara-os/epa/io/frame/window/window_manager_state.em@window_manager_state`: the records and who may change them.
- `elara-os/epa/io/frame/widget/widget_protocol.em@WidgetNode`: widget kinds and frame messages.

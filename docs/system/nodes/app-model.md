---
title: How a windowed app is built
group: apps
status: working
summary: The shape every windowed Elara OS app shares: a checked front door, one state worker, and frames of widgets sent through the session shell.
summary_es: La estructura común de las aplicaciones con ventana: una entrada que comprueba, un worker de estado y fotogramas de widgets enviados por el shell de la sesión.
summary_de: Der gemeinsame Aufbau aller Fenster-Apps: ein prüfender Eingang, ein Zustands-Worker und Widget-Frames, die über die Session-Shell laufen.
related: command-model, os-shell, os-window-manager, os-process, lib-ui, lib-i18n, std-dev
commit: 40117c5d4
---
## What it does

A windowed app is an ordinary process that never draws pixels. It describes its window as a list of widgets, sends that to its session's [[os-shell]], and gets clicks and keys back as messages. [[os-window-manager]] owns position, decoration, theme and painting.

## How it works

**Workers.**

- The *dispatch* worker is the door other processes use. It checks who really sent each message and passes good ones to a *router*, a table from message type to worker. The check belongs here: after a dispatch, the receiver sees its own process as the sender.
- The *state* worker keeps everything the app remembers, so events are handled one at a time.

**Starting.** The kernel starts its workers, registers a fault handler and sends `ShellAppRouteRegistration`: app id, dispatch worker number, window rectangle, flags. The shell stores the route and answers with `ShellAppPaintRequest`.

**Painting.** A frame is `WidgetFrameBegin`, one `WidgetNode` per widget (kind, rectangle, style role, state, text) and `WidgetFrameCommit` with the node count. The window manager shows it once every node has arrived. Extra messages carry the title and window menu. Styles are roles, not colours, so themes apply by themselves.

Bulk content skips the widgets: terminals and editors send a grid of character cells, the browser sends rich text, 3D apps send a draw record.

**Input** comes back through the shell:

- `AppWidgetActivated`: a widget was clicked.
- `ShellInputEvent`: raw keys and pointer, only if the route asked for them.
- `WindowManagerCompactMenuItemActivated`: a window menu choice.
- `AppWindowResized` and `AppWindowAction`: a new size, or a title-bar button. The app decides what close means; the shared default ends the app when its main window closes.

## Talk to it

There are two ways to write the window:

- **Form.** Describe it in JSON. The build generates E code, and [[lib-ui]] on [[std-dev]] handles focus, typing, menus and painting. Your code reacts to event ids. Examples: [[app-calendar]], [[app-gallery]].
- **By hand.** Send the nodes yourself when the layout must follow the window size. Examples: [[app-text-editor]], [[app-file-manager]].

Most apps also include:

- **Session settings**: a small worker that keeps local copies of records the shell owns, such as the clipboard or theme.
- **Translations**: [[lib-i18n]] loads the language bundle from the app's own executable and announces it with `I18nReady`. Built-in English shows until then.
- **Fault handler**: the stock one logs and recovers, and ends the process when a worker keeps failing the same way.

## Good to know

- Worker numbers follow declaration order. Keep the dispatch worker where its number cannot move; add new workers last.
- A widget's text is at most 32 bytes.
- The app id is a hash of the launch key. If they do not match, the shell cannot find the running instance.
- A reply goes to the worker named in the request, which needs its own access entry.
- Form layouts are fixed at build time; hiding a widget does not move its neighbours.
- `APPLICATION_TYPES.md` still says to add branches to the shell for a new app. Registration is enough.

## Where to start

- `elara-os/epa/app/calendar/entry.e@kernel`: a complete form app.
- `elara-os/epa/app/text_editor/entry.e@kernel`: a hand-built one with files and clipboard.
- `elara-os/GUI_FORMS.md`: the form format.
- `elara-os/GUI_PROGRAMMING_GUARDRAILS.md`: mistakes others have made.

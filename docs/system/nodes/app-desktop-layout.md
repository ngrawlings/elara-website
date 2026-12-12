---
kernel: elara.app.desktop_layout
title: Desktop icons
title_es: Iconos del escritorio
title_de: Desktop-Symbole
group: session
status: partial
summary: Places the icon on the desktop, opens it and remembers where you dragged it.
summary_es: Coloca el icono en el escritorio, lo abre y recuerda adónde lo has arrastrado.
summary_de: Platziert das Symbol auf dem Desktop, öffnet es und merkt sich, wohin du es gezogen hast.
related: app-desktop-standard, os-window-manager, os-filesystem, app-file-manager
commit: 36742b3a8
---
## What it does

This program owns the things that lie on the desktop above the wallpaper. Today that is a single icon that opens [[app-file-manager]]. The session shell starts one copy per session, together with the [[app-taskbar]].

## How it works

At start it reads `~/.config/desktop.json`, which holds one x and one y position. Only when that read has ended, successfully or not, does it register with [[os-shell]] and send its frame. The icon therefore appears in its saved place at once.

The icon is an ordinary widget. The shell puts this app's frame into a reserved, screen-sized window just above the wallpaper, below every app window. [[os-window-manager]] moves the icon by itself during a drag and sends one `AppWidgetMoved` at the end. The app then writes the new position. Activating the icon sends `ShellAppKeyLaunchRequest`.

## Good to know

- The file format holds one icon only, and there is no grid, adding or removing.
- The path is one of two fixed ones, for root and for the installed user. It does not look up other home directories.
- A missing or unreadable file means the default position, 32,32.
- A drag that ends while a save is still running is not saved by itself; the next finished drag saves the position.

## Where to start

- `elara-os/epa/app/desktop_managers/desktop_layout/entry.e@kernel`: the whole program, with a long introduction at the top.
- `elara-os/epa/io/frame/window/window_manager_routines.em@window_manager_handle_mouse_move`: the drag, done by the window manager.

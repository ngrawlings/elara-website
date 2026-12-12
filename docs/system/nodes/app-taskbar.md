---
kernel: elara.app.taskbar
title: Taskbar
title_es: Barra de tareas
title_de: Taskleiste
group: session
status: working
app: taskbar
summary: Shows the Start button, running apps, tray icons and the clock at the bottom of the screen.
summary_es: Muestra el botón Start, las aplicaciones abiertas, los iconos de la bandeja y el reloj en la parte inferior de la pantalla.
summary_de: Zeigt Startknopf, laufende Apps, Infobereich und Uhr am unteren Bildschirmrand.
related: os-shell, app-desktop-standard, os-io-chipset-timer, service-network-manager
commit: 36742b3a8
---
## What it does

The taskbar is an ordinary app with a fixed window. The session shell starts it after the desktop has registered. Sessions on a single-app or handheld pair have no taskbar (see [[os-shell]]). It shows running apps, lets you switch, close and start new instances, holds tray icons from other programs and shows the time.

## How it works

It knows running apps only from [[os-shell]], which sends `ShellTaskbarAppListUpdate` whenever the list changes. Several windows of one app share a tile. Pointing at a tile opens a list of its windows; for that the taskbar makes its own window taller upwards, so the pointer still reaches it, and shrinks it again afterwards.

A click becomes a request to another part:

- the Start button is passed to [[app-desktop-standard]] as a toggle;
- a tile raises, starts or closes an app through the shell;
- the clock asks [[os-window-manager]] to open its calendar and world clock popup;
- a switch in the network popup goes to [[service-network-manager]].

The time comes from the wall clock record of [[os-io-chipset-timer]]. A timer tick only checks whether the minute has changed, so the bar is redrawn once a minute, not every second. A redraw caused by a tick waits until [[os-window-manager]] reports it has taken in the previous frame (`WindowManagerTaskbarFrameTaken`). Over remote desktop every redraw is network traffic that changes the network icon again, so without this wait the bar would never stop redrawing. After about a minute without that report it redraws anyway.

## Talk to it

A program can show a tray icon. Send `TaskbarTrayIconSet` to `taskbar_dispatch_ingress` with an icon kind, a state from 0 to 3 (neutral, ok, warning, error) and the worker that should receive clicks. Send it again to change the icon and `TaskbarTrayIconClear` to remove it. Each process has one icon. A click comes back as `TaskbarTrayIconClicked` at the worker you named. Use any icon kind except 1 and 2, which belong to the built-in network and Elara icons.

## Good to know

- The list from the shell carries at most eight entries.
- The tray has eight places, but only three fit beside the clock. The network icon and Elara's, which opens [[app-assistant]], always take two. No program in the current tree registers one.
- Window titles do not reach the taskbar, so windows of one app are told apart by launch order.
- The clock record is always UTC. The taskbar converts it to the chosen home or visiting city.
- A path that draws the bar as a bitmap is still in the file, but nothing uses it.

## Where to start

- `elara-os/epa/app/taskbar/entry.e@taskbar_state_ingress`: layout, popups and clicks.
- `elara-os/epa/app/taskbar/taskbar_protocol.em@TaskbarTrayIconSet`: the tray messages.

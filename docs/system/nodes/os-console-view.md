---
kernel: elara.os.console_view
title: Console view
title_es: Vista de consola
title_de: Konsolenansicht
group: devices
status: partial
summary: Asks Frame IO to show and repaint the early boot view.
summary_es: Pide a Frame IO que muestre y vuelva a dibujar la vista de arranque.
summary_de: Bittet Frame IO, die frühe Startansicht anzuzeigen und neu zu zeichnen.
related: os-frame-io, os-boot
commit: 40117c5d4
---
## What it does

A small relay for the time before a window manager runs. One `ConsoleViewRequest` becomes two messages to [[os-frame-io]]: make the boot view the active one, and paint it.

## Good to know

- It accepts requests only from boot, the filesystem, the HID kernel and the shell. No kernel in the current tree sends one.
- It draws no text, and it is not the terminal. For that see [[app-terminal]].

## Where to start

- `elara-os/epa/io/frame/console/console_view.e@kernel`: the whole kernel, 165 lines.

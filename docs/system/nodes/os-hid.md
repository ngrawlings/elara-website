---
kernel: elara.os.hid
title: Keyboard relay
title_es: Relé de teclado
title_de: Tastatur-Weiterleitung
group: devices
status: partial
summary: Turns key events into characters for the shell; the current input path does not go through it.
summary_es: Convierte eventos de teclado en caracteres para el shell; la ruta de entrada actual no pasa por él.
summary_de: Wandelt Tastenereignisse in Zeichen für die Shell um; der aktuelle Eingabeweg führt nicht über ihn.
related: os-io-chipset-hid, os-window-manager, os-shell
commit: 36742b3a8
---
## What it does

A small process started at boot with PID 2. It takes a key event, applies the keyboard layout, including dead keys and modifiers, and sends the resulting keys to the shell router ([[os-shell]]).

## Good to know

- Nothing sends to it today. [[os-io-chipset-hid]] passes keys to [[os-display-dispatcher]], and [[os-window-manager]] does the translation with the same library code.
- It would accept events only from [[os-io-chipset-hid]].

To follow a key through the system, read [[os-io-chipset-hid]] instead.

## Where to start

- `elara-os/epa/app/hid/entry.e@kernel`: the whole program.
- `elara-os/epa/lib/text/keyboard_raw.em@keyboard_process`: the key translation it shares with the window manager.

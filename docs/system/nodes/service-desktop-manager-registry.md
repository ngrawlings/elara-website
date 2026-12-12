---
kernel: elara.service.desktop_manager_registry
title: Desktop manager registry
title_es: Registro de gestores de escritorio
title_de: Desktop-Manager-Verzeichnis
group: session
status: partial
summary: Reads at boot which login/desktop pairs are installed and publishes them, with their screen sizes, for the shell and remote clients.
summary_es: Lee al arrancar qué parejas de pantalla de acceso y escritorio hay instaladas y las publica, con sus tamaños de pantalla, para el shell y los clientes remotos.
summary_de: Liest beim Start, welche Paare aus Anmeldebildschirm und Desktop installiert sind, und veröffentlicht sie mit ihren Bildschirmgrößen für die Shell und entfernte Clients.
related: os-shell, os-process, app-login-standard, app-desktop-standard, app-desktop-app, app-desktop-mobile, service-remote-desktop, os-filesystem
commit: 36742b3a8
---
## What it does

A login screen and a desktop belong together as a pair. This service reads which pairs are installed and publishes them by name, so that nobody else needs to know file names. Slot 0 is always the built-in `standard` pair; up to seven more can be listed by the installer, for example a single-app desktop such as [[app-desktop-app]] or the handheld home screen [[app-desktop-mobile]].

## How it works

It runs once at boot, when the root file system has been mounted, as a chain of file requests to [[os-filesystem]]:

1. List `/elara/system` and look for the two files of the standard pair.
2. Read `/etc/desktop_pairs.tab`, the installer's list: one pair per line with a name, a form (desktop or mobile), flags, the login and desktop executables and, optionally, one or two display modes.
3. Publish the table of pairs and, slot for slot beside it, the table of their display modes.

Each line is checked again here: the name, the flags, and paths that must lie under `/elara/apps/` or `/elara/system/`. A bad line is skipped and reported; it never stops the others or the boot.

The flags say where a pair may run: on the console, for remote clients, as a single app (no taskbar, no desktop layout), as the console's default, or as a handheld desktop. A display mode is a range of screen sizes and shapes; a pair that names none gets its form's default.

## Talk to it

There is no request to send. Read the records:

- `elara.os.desktop_manager_registry.pairs`: every pair with its name, form, flags and executable paths.
- `elara.os.desktop_manager_registry.pair_displays`: the display modes of each pair.
- `elara.os.desktop_manager_registry.active_pair`: the older record of the console's pair, still published.

A `ready` value of 0 means that the scan has not finished; [[os-shell]] then uses the standard pair. Shared functions in the protocol file find a pair by name and work out the largest screen area a pair's modes allow.

Who uses it:

- [[os-process]] launches a session's login or desktop by slot number, taking the path from this table. A caller can name a slot, never a path, so only listed images can run in those roles.
- The console session starts on the pair flagged default, and the pair button on the login screen lists the console pairs to choose from.
- [[service-remote-desktop]] takes the pair a remote client names in its hello, accepts it only if it is flagged for remote use, and fits its display modes to the client's screen.

## Good to know

- The table holds eight pairs, slot 0 included. Names are 1 to 16 bytes of lower-case letters, digits and `_`; paths at most 120 bytes.
- Only one pair carries the default flag: the first listed console pair that asks for it.
- A missing list does not stop the boot: only the standard pair is published.
- The records are made at boot and not refreshed later. A new pair appears after a restart.

## Where to start

- `elara-os/epa/app/service/desktop_manager_registry/desktop_manager_registry.e@desktop_manager_registry_ingress`: the scan and the publishing.
- `elara-os/epa/app/service/desktop_manager_registry/desktop_manager_pairs_table.em@desktop_manager_pairs_build_with_displays`: reading and checking the list.
- `elara-os/epa/app/service/desktop_manager_registry/desktop_manager_registry_protocol.em@DesktopManagerPairsState`: the tables and the lookups.
- `elara-os/epa/app/service/desktop_manager_registry/desktop_manager_registry_protocol.em@desktop_manager_pair_display_best`: fitting a pair to a screen.
- `elara-os/DESKTOP_MANAGER_PAIRS.md`: the design and its status.

---
kernel: elara.os.executable_icon
title: Executable icon catalog
title_es: Catálogo de iconos de programas
title_de: Symbolkatalog für Programme
group: session
status: partial
summary: Makes a lettered stand-in icon for a program and stores it in a shared catalog.
summary_es: Crea un icono provisional con letras para un programa y lo guarda en un catálogo compartido.
summary_de: Erzeugt ein Ersatzsymbol mit Buchstaben für ein Programm und legt es in einem gemeinsamen Katalog ab.
related: os-window-manager, os-shell, os-entry
commit: 40117c5d4
---
## What it does

For a program without a picture, this service records what a stand-in icon should look like: one to three letters and two colours. It stores no pixels. [[os-window-manager]] has the code that reads the catalog and draws the letters.

## How it works

A request names an app id or a path hash, a size and optionally a label. The service takes the first letter of up to three words of the label, or built-in letters for the app. The letters also pick the colours from the theme's icon palette, so a program always gets the same ones. The entry goes into the shared record `elara.os.executable_icon.catalog`, with a raised generation number so that readers notice the change.

## Talk to it

Send `ExecutableIconRequest`. Only kernels of the system image are served. There is no reply message: read the catalog.

## Good to know

- No kernel in the current tree sends the request, so the catalog stays empty in normal use. The real icons in the taskbar and Start menu are read from the programs by the window manager itself (`app_icon_cache.em`).
- The catalog has 64 entries, one per program and size. When it is full, the first entry is overwritten.

## Where to start

- `elara-os/epa/registry/process/executable_icon_service.e@executable_icon_request_ingress`: the service.
- `elara-os/epa/registry/process/executable_icon_protocol.em@ExecutableIconRequest`: the request and the catalog layout.
- `elara-os/epa/io/frame/window/app_icon_cache.em@app_icon_slot_for_paint`: where real icons come from.

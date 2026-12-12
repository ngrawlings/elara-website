---
kernel: modules.jpeg
title: JPEG header reader
title_es: Lector de cabeceras JPEG
title_de: JPEG-Header-Leser
group: devices
status: partial
summary: Reads size, precision and component count from the start of a JPEG file.
summary_es: Lee el tamaño, la precisión y el número de componentes al principio de un archivo JPEG.
summary_de: Liest Größe, Genauigkeit und Komponentenzahl aus dem Anfang einer JPEG-Datei.
related: lib-jpeg, os-graphics-probe, modules-png
commit: 36742b3a8
---
## What it does

It answers one question: what kind of JPEG is this? The caller sends the first 512 bytes of the file and gets width, height, precision and number of colour components back. It does not decode pixels.

## Good to know

- [[os-graphics-probe]] is the only kernel it serves.
- To show a JPEG, compile [[lib-jpeg]] into your program. It has the full decoder, which the browser's image code uses.
- A file whose frame header lies beyond the first 512 bytes is reported as having none. Long metadata at the start can cause this.

## Where to start

- `elara-os/epa/lib/jpeg/jpeg_lib.e@kernel`: the kernel.
- `elara-os/epa/lib/jpeg/jpeg_decode.em@jpgd_decode`: the decoder you probably want.

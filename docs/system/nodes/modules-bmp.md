---
kernel: modules.bmp
title: BMP header reader
title_es: Lector de cabeceras BMP
title_de: BMP-Header-Leser
group: devices
status: partial
summary: Checks a BMP file's header and reports its size and colour depth.
summary_es: Comprueba la cabecera de un archivo BMP e informa de su tamaño y profundidad de color.
summary_de: Prüft den Header einer BMP-Datei und meldet Größe und Farbtiefe.
related: lib-bmp, os-graphics-probe, modules-png
commit: 40117c5d4
---
## What it does

The caller sends the first 512 bytes of a BMP file. The kernel checks the two headers and returns the dimensions, the colour depth and where the pixels begin. It does not decode pixels.

## Good to know

- [[os-graphics-probe]] is the only kernel it serves. For the pixels, compile [[lib-bmp]] into your program.
- A negative height is valid and means that the rows run from top to bottom.
- It accepts 1, 4, 8, 16, 24 and 32 bits per pixel, and only uncompressed data.

## Where to start

- `elara-os/epa/lib/bmp/bmp_lib.e@kernel`: the kernel.
- `elara-os/epa/lib/bmp/bmp_decode.em@bmpd_decode`: the decoder for use in a program.

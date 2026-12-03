---
library: lib/bmp
title: lib/bmp
group: libraries
status: working
summary: Decodes Windows and OS/2 bitmap files into RGBA pixels.
summary_es: Decodifica archivos de mapa de bits de Windows y OS/2 a píxeles RGBA.
summary_de: Dekodiert Windows- und OS/2-Bitmaps zu RGBA-Pixeln.
related: lib-png, lib-jpeg, modules-bmp, lib-browser
commit: 40117c5d4
---
## What it does

Turns a complete `.bmp` file into a raster with 8 bits each of red, green, blue and alpha. [[app-browser]] and [[local-client]] use it for pictures.

## Talk to it

One call: `bmpd_decode`, with the buffer holding the file, its length, the most pixels you accept and a result block. The result has the width, the height and a newly allocated raster that the caller must free.

## Good to know

It reads palettes of 1, 4 and 8 bits, 16, 24 and 32 bits per pixel, and the two run-length compressions. Bitmaps that wrap a JPEG or PNG are refused. A 32-bit image whose alpha is zero everywhere is treated as opaque, as browsers do. `elara-os/epa/lib/bmp/bmp_protocol.em@BmpHeaderDecodeRequest` is something else: the messages of [[modules-bmp]], a separate service that reads only the header.

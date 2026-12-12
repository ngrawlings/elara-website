---
kernel: modules.font
title: Font decoder
title_es: Decodificador de fuentes
title_de: Schriftdecoder
group: devices
status: working
summary: Reads TrueType tables and turns one glyph at a time into a small grey-scale picture.
summary_es: Lee tablas TrueType y convierte los glifos, de uno en uno, en pequeñas imágenes en escala de grises.
summary_de: Liest TrueType-Tabellen und wandelt Glyphen einzeln in kleine Graustufenbilder um.
related: os-window-manager, lib-font, os-graphics-probe
commit: 36742b3a8
---
## What it does

This kernel decodes font data for [[os-window-manager]]. It keeps no files and no cache: the caller reads the font, sends the bytes that matter and keeps the result. Font data from a file is thus parsed in a separate kernel.

## How it works

There are three workers, one per kind of question:

1. **Directory**: where the tables are in the file.
2. **Table slice**: one fact from one table, such as the glyph for a character, its width, or its position in the file.
3. **Rasterize**: the outline of one glyph at a given pixel size, as one byte of coverage per pixel.

Drawing a new letter is therefore a chain of small requests, with file reads by the caller in between. The window manager runs one chain at a time, caches the glyph and shows a built-in bitmap letter until it is ready.

## Talk to it

Only the window manager and [[os-graphics-probe]] are admitted. An app does not use this kernel: it sends text to its window manager, or compiles in [[lib-font]] to have the same parsing in its own process.

Every request is answered, also a refused one. A negative result code is an error.

## Good to know

- A glyph bitmap is at most 64 × 64 pixels, from at most 196 points and 16 contours.
- Only fonts with TrueType outlines are accepted. Fonts with CFF outlines are refused here; [[lib-font]] has separate code for them.
- A composite glyph, such as a letter with an accent, is refused as a whole. The caller asks for its parts and combines them.
- Font instructions (hinting) are skipped.
- The tables for ligatures can be found but are not applied.

## Where to start

- `elara-os/epa/lib/font/font_protocol.em@FontRasterizeGlyphRequest`: requests, results and limits.
- `elara-os/epa/lib/font/font_lib.e@font_directory_decode_ingress`: the three workers.
- `elara-os/epa/io/frame/window/font_glyph_cache.em@font_send_cmap_lookup`: the client that runs the chain.

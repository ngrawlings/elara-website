---
library: lib/png
title: lib/png
group: libraries
status: working
summary: Decodes every standard kind of PNG file into RGBA pixels.
summary_es: Decodifica cualquier tipo estándar de archivo PNG a píxeles RGBA.
summary_de: Dekodiert alle üblichen Arten von PNG-Dateien zu RGBA-Pixeln.
related: lib-jpeg, lib-git, modules-png, local-client
commit: 40117c5d4
---
## What it does

Turns a whole PNG file into an RGBA raster: every colour type and bit depth, transparency, interlacing and all row filters. Checksums are verified.

## Talk to it

One call: `pngd_decode`, with the file in a shared buffer, its length, the largest number of pixels you accept and a result block. On success the result names the raster, which the caller owns and frees.

## Good to know

Always set the pixel limit: memory is allocated from the size in the header, before any data is unpacked. 16-bit samples keep their high byte, and colour profiles are ignored. Errors are negative numbers, a separate one for each kind of damage. Decompression comes from [[lib-git]]. The messages in `elara-os/epa/lib/png/png_protocol.em@PngHeaderDecodeRequest` belong to [[modules-png]], which the desktop uses to check a header without decoding.

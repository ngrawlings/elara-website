---
library: lib/gif
title: lib/gif
group: libraries
status: working
summary: Decodes the first picture of a GIF file into RGBA pixels.
summary_es: Decodifica la primera imagen de un archivo GIF a píxeles RGBA.
summary_de: Dekodiert das erste Bild einer GIF-Datei zu RGBA-Pixeln.
related: lib-png, app-browser
commit: 36742b3a8
---
## What it does

Turns a GIF into a raster the size of its canvas with the first frame drawn in place. [[app-browser]] is the only user.

## Talk to it

One call: `gifd_decode`, with the file in a shared buffer, its length, the largest number of pixels you accept and a result block that receives the size and the raster. The caller frees the raster.

## Good to know

There is no animation: only the first frame is decoded, which is what a browser shows before a GIF starts to move. Interlaced images, transparency and both global and local palettes work. A file that ends too early is not an error; the missing part stays transparent, as in other browsers. The pixel limit bounds the decoding work as well as the canvas: a first frame that starts outside the canvas is skipped, rows of a non-interlaced frame that fall below the canvas are not decoded, and a frame whose remaining size is over the limit is refused.

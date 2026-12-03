---
library: lib/jpeg
title: lib/jpeg
group: libraries
status: working
summary: Decodes baseline and progressive JPEG photos into RGBA pixels.
summary_es: Decodifica fotos JPEG de línea base y progresivas a píxeles RGBA.
summary_de: Dekodiert Baseline- und progressive JPEG-Fotos zu RGBA-Pixeln.
related: lib-png, modules-jpeg, app-browser
commit: 40117c5d4
---
## What it does

Turns a JPEG file into an RGBA raster, for [[app-browser]] and [[local-client]]. The arithmetic follows the widely used libjpeg, so the result matches other programs to within rounding.

## Talk to it

One call: `jpgd_decode`, with the file in a shared buffer, its length, the largest number of pixels you accept and a result block. The caller frees the raster.

## Good to know

Greyscale and colour images with 8 bits per sample and any usual subsampling work. CMYK images, 12-bit samples, arithmetic coding and lossless JPEG are refused. All coefficients are kept until the end of the image, 4 bytes each, so a large photo needs far more memory while decoding than its raster does. The messages in `elara-os/epa/lib/jpeg/jpeg_protocol.em@JpegHeaderDecodeRequest` are those of [[modules-jpeg]].

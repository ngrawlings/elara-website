---
kernel: elara.os.graphics_probe
title: Graphics probe
title_es: Sonda gráfica
title_de: Grafik-Test
group: devices
status: partial
app: graphics-probe
summary: Diagnostic that tries the image and font decoders on files from the disk.
summary_es: Diagnóstico que prueba los decodificadores de imágenes y fuentes con archivos del disco.
summary_de: Diagnose, die Bild- und Schriftdecoder mit Dateien vom Datenträger ausprobiert.
related: modules-png, modules-jpeg, modules-bmp, modules-font
commit: 40117c5d4
---
## What it does

It opens the system logo in three formats and the default font, sends their bytes to [[modules-png]], [[modules-jpeg]], [[modules-bmp]] and [[modules-font]], and reports each step to the [[host]]. It has no window. For the font it goes all the way to one rasterized glyph.

## Good to know

- It is a tool for people who work on the system and is not started at boot.
- For images it tests only the headers, not the pixels.
- It is a readable example of a chain of requests, where each reply starts the next step.

## Where to start

- `elara-os/epa/app/graphics_probe/entry.e@kernel`: the whole program.

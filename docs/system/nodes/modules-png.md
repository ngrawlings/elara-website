---
kernel: modules.png
title: PNG decoder
title_es: Decodificador PNG
title_de: PNG-Decoder
group: devices
status: working
summary: Decodes PNG files for any program and returns the pixels.
summary_es: Decodifica archivos PNG para cualquier programa y devuelve los píxeles.
summary_de: Decodiert PNG-Dateien für jedes Programm und liefert die Pixel zurück.
related: lib-png, os-window-manager, modules-jpeg, modules-bmp
commit: 40117c5d4
---
## What it does

A shared image decoder. The window manager uses it for wallpapers and app icons, and any other program may send it a PNG file. The work runs in this kernel, so a large image does not block the caller.

## How it works

The file is sent in pieces. Each sender has its own upload place, so two programs do not disturb each other. When the last piece has arrived, the decoder takes the fastest path that fits: uncompressed RGB images are nearly copied, everything else goes through the full decoder from [[lib-png]].

The result is RGB with 8 bits per colour. Where a memory block can be handed over, the whole picture arrives as one `PngRasterGhsResult`. Otherwise it comes as `PngRasterChunkResult` messages of 2 KB each.

A second worker reads only the header of a file and serves [[os-shell]] and [[os-graphics-probe]].

## Talk to it

Send `PngImageDecodeRequest` messages to `png_image_decode_ingress`: a begin with the file size, a request id and your reply and result workers, then the data in order, at most 64 KB each. The first data can travel with the begin. Expect `PngImageDecodeProgress` while it loads. A failed decode comes back as a chunk result with a negative code.

If you need transparency, do not use this kernel. Compile [[lib-png]] into your program, which returns RGBA.

## Good to know

- Transparent parts are laid over white, because the result has no alpha channel.
- A file may be at most 64 MB and an image about 16.8 million pixels.
- A sender has one upload at a time; a new begin replaces it.
- Each program has an allowance of decoded pixels that refills over time, so one program cannot keep the decoder busy.
- An upload that has been silent for 10 seconds may lose its place to another sender.

## Where to start

- `elara-os/epa/lib/png/png_protocol.em@PngImageDecodeRequest`: requests, results and codes.
- `elara-os/epa/lib/png/png_lib.e@kernel`: the kernel and its limits.
- `elara-os/epa/io/frame/window/wallpaper_loader.em@window_manager_wallpaper_ingress`: a real client.

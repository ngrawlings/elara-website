---
kernel: elara.os.frame_io
title: Frame IO
title_es: Frame IO (fotogramas y modos de vídeo)
title_de: Frame IO (Bilder und Videomodi)
group: devices
status: working
summary: Owns the screen's video frames and display modes, and draws the boot splash.
summary_es: Es dueña de los fotogramas de vídeo y los modos de pantalla, y dibuja la imagen de arranque.
summary_de: Besitzt die Videobilder und Anzeigemodi des Bildschirms und zeichnet das Startbild.
related: os-display-dispatcher, os-window-manager, app-control-panel, host
commit: 40117c5d4
---
## What it does

Frame IO is the authority for the screen itself: how large it is, which modes it offers and where its pixels are in memory. It does not compose windows. That is the job of [[os-window-manager]], with [[os-display-dispatcher]] putting the result on the screen.

## How it works

**At boot** it finds the screen's starting mode, allocates two video frames in shared memory, publishes a descriptor that names them, draws the splash and signals the [[host]]. One frame is what is shown. The other is a copy without the pointer, so the area under a moving pointer can be restored.

**Per frame** it is not involved. The dispatcher has been given write access to the shared frames and copies changed areas in directly. No pixel has to travel through a message here.

**For a mode change** it works like a transaction:

1. Check the request against the published list of modes and its generation numbers.
2. Prepare new frames beside the ones being shown.
3. Set the mode and verify what the display controller reports.
4. Publish the new descriptor. From here on the change counts.
5. Tell the dispatcher, reply, and delete the old frames.

If a step fails, the old mode and frames stay and the reply says why.

It publishes the mode list, the saved preference, the port directory, the current state and the port policy as shared records.

## Talk to it

[[app-control-panel]] is the normal client. It reads the mode list and sends `ElaraDisplayModeRequestV1` with the mode id and the generation numbers it has read. The reply goes to the process and worker named in the request. A "stale" status means that the list has changed: read it again and repeat.

`ElaraDisplayPortPolicyRequestV1` sets whether a port shows its own picture, mirrors another or is off.

A program that only needs the screen size should not read these records. It subscribes to its window manager's view instead.

## Good to know

- There is one display port, port 0. The messages already carry a port number.
- The pixel format is RGB with 24 bits, and a mode list holds at most 15 modes.
- The default is 1280 × 720.
- Generation numbers are compared only for equality and never become 0, which means "never published".
- `FramePresentFlip`, which swaps the two frames, is accepted, but no kernel sends it today.

## Where to start

- `elara-os/epa/io/frame/frame_io_authority.e@publish_boot_frame`: boot, mode changes and the sender checks.
- `elara-os/epa/io/frame/frame_io_protocol.em@ElaraDisplayModeRequestV1`: every record and status code.
- `elara-os/epa/io/frame/window/vram_paint.em@vram_paint_present_rect_v2`: how pixels reach the frames.

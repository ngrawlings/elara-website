---
kernel: elara.os.display_dispatcher
title: Display dispatcher
title_es: Distribuidor de pantalla
title_de: Display-Verteiler
group: session
status: working
summary: Gives the physical screen, keyboard and mouse to one session's window manager at a time.
summary_es: Entrega la pantalla, el teclado y el ratón físicos al gestor de ventanas de una sola sesión a la vez.
summary_de: Gibt Bildschirm, Tastatur und Maus immer genau einem Fenstermanager einer Sitzung.
related: os-window-manager, os-frame-io, os-io-chipset-hid, os-shell
commit: 36742b3a8
---
## What it does

A machine has one physical screen but can have several sessions, each with its own [[os-window-manager]]. The dispatcher stands between them and the hardware side. It knows which window manager holds the display, shows only that one's frames and sends it the physical input.

It draws nothing except the pointer.

## How it works

The right to use the screen is called the display lease. The shell router ([[os-shell]] at PID 3) sends `WindowManagerDisplayLease` with the chosen window manager's process id. The dispatcher tells the old holder to stop and the new one to start.

A frame then makes a round trip:

1. The window manager paints into a memory block and hands over the block itself, so no pixels are copied on the way.
2. The dispatcher checks that the sender holds the lease and that the frame has the current screen size.
3. It copies the changed rectangle into the shared video frames made by [[os-frame-io]], paints the pointer on top and signals the host.
4. The same block goes back to the window manager for a later frame.

Two blocks circulate. With both on their way, a repaint waits until one returns.

Input takes the shorter path: each `HidInputEvent` from [[os-io-chipset-hid]] is passed on unchanged to the lease holder.

When the screen mode changes, the dispatcher publishes the new size and forwards the event to the shell router and the lease holder.

## Talk to it

Ordinary programs do not. The senders are fixed: the shell router for the lease, window managers for frames and pointer changes, [[os-frame-io]] for mode changes and [[os-io-chipset-hid]] for input.

## Good to know

- The pointer is its own layer. Moving it repaints only a small area and does not make the session redraw.
- A frame from a window manager without the lease, or of the wrong size, is refused with `WindowManagerDisplayFrameDropped`. After a mode change this is normal for frames already under way.
- Without a lease holder, physical input is discarded.
- On a machine booted without a display (headless), the lease is still recorded so input reaches the right session, but the window manager is not told to start painting frames: nobody would see them. Remote clients still get its drawing commands.
- The source file is called `window_manager.e`, and older comments call this kernel the boot window manager.

## Where to start

- `elara-os/epa/io/frame/window/window_manager.e@kernel`: the kernel, short and readable.
- `elara-os/epa/io/frame/window/display_frame_loop.em@window_manager_display_frame_pipeline`: both ends of the frame round trip.
- `elara-os/epa/io/frame/window/display_frame_protocol.em@WindowManagerDisplayFrame`: the messages and the block layout.

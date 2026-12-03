---
kernel: elara.app.persona
title: Desktop mascot
title_es: Mascota del escritorio
title_de: Desktop-Maskottchen
group: session
status: working
app: desktop-mascot
summary: Draws Elara as a small animated figure above the windows; a click opens the chat.
summary_es: Dibuja a Elara como una pequeña figura animada sobre las ventanas; un clic abre el chat.
summary_de: Zeichnet Elara als kleine animierte Figur über den Fenstern; ein Klick öffnet den Chat.
related: app-assistant, os-window-manager, os-io-chipset-timer, os-shell
commit: 40117c5d4
---
## What it does

An optional figure made of glowing dots that floats above the app windows. Its speech bubble says what [[app-assistant]] is doing. It is off until you turn it on, and it is also the working example of a window that is not a rectangle.

## How it works

The window has no widgets, title bar or body. It has two parts sent to [[os-window-manager]]: an image with transparency for the figure, and rich text for the bubble. Everything else in the window is see-through and lets clicks pass.

The figure is computed in E from a table of dots. It has eight animation loops, such as idle, talk, think and goodbye, each with four 128-pixel pictures. The whole loop is sent once; moving to the next picture then only sends a small `WindowManagerShapedUpdate`. A repeating timer from [[os-io-chipset-timer]] drives this every 100 ms.

The assistant's mood is a session record that the chat window writes and the shell distributes. The mascot reads it and picks the loop and the bubble text.

A short click sends a launch request for the chat window to [[os-shell]]. A longer movement drags the figure, and a right click makes it say goodbye and end.

## Good to know

- Only the appear and idle loops are drawn at start. The others follow picture by picture, and idle plays until a loop is ready.
- A bubble shows at most three lines of 30 bytes, in English only.
- "Reduce motion" in Settings keeps it still.

## Where to start

- `elara-os/epa/app/persona/entry.e@kernel`: the app.
- `elara-os/SHAPED_WINDOWS.md`: how to make a shaped window of your own.
- `elara-os/epa/lib/ui/surface_client.em@sfc_publish`: the helper that sends the image.

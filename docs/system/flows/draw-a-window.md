---
title: Draw a window
title_es: Dibujar una ventana
title_de: Ein Fenster zeichnen
summary: An app describes its widgets and the result reaches the screen.
summary_es: Una aplicación describe sus widgets y el resultado llega a la pantalla.
summary_de: Eine App beschreibt ihre Widgets, und das Ergebnis erscheint auf dem Bildschirm.
order: 6
commit: 40117c5d4
---
An app does not draw its buttons. It sends a list of widgets, and the window manager paints them with the user's theme. [[app-text-editor]] is the example because it also uses the second way: its document is a grid of characters that it sends straight to the window manager.

The finished picture is never copied into a message. One memory block changes hands between window manager and dispatcher and comes back for reuse.

1. app-text-editor -> os-shell | ShellAppRouteRegistration | Once after its start, the app reports its worker and the window size it would like.
2. os-shell ~> app-text-editor | ShellAppPaintRequest | The shell has stored the registration and asks for the first frame.
3. app-text-editor -> os-shell | WidgetFrameBegin | A frame starts: its number, size and flags.
4. app-text-editor -> os-shell | WidgetNode | One message per widget, with kind, position, style and up to 32 bytes of text.
5. app-text-editor -> os-shell | WidgetFrameCommit | The end of the frame, with the number of widgets that were sent.
6. os-shell -> os-window-manager | WindowManagerWidgetFrameBegin | For each message the shell checks that it comes from the registered app, adds the window id and passes it on. For the first frame the window manager creates the window.
7. os-shell -> os-window-manager | WindowManagerWidgetNode | The widgets are collected beside the ones now on the screen.
8. os-shell -> os-window-manager | WindowManagerWidgetFrameCommit | When all have arrived, the new widgets replace the old ones in one step. If nothing has changed, the flow ends here.
9. app-text-editor -> os-window-manager | WindowManagerTerminalGridBlob | The document's characters take the direct way, as one block for the app's own window.
10. os-window-manager -> os-window-manager | | It paints the changed area from back to front into a free frame block: wallpaper, windows, widgets, text, then the system layers.
11. os-window-manager -> os-display-dispatcher | WindowManagerDisplayFrame | It hands over the block itself, with the changed rectangle noted at its end.
12. os-display-dispatcher -> host | | The dispatcher checks that this window manager has the screen, copies the rectangle into the shared video frames, paints the pointer on top and signals the host, which shows the frame.
13. os-display-dispatcher -> os-window-manager | WindowManagerDisplayFrame | The block returns and can be used for the next repaint.

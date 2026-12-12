---
title: Open an app
title_es: Abrir una aplicación
title_de: Eine App öffnen
summary: From a click on the Start button to the first picture of the app's window.
summary_es: Desde el clic en el botón de inicio hasta la primera imagen de la ventana de la aplicación.
summary_de: Vom Klick auf den Startknopf bis zum ersten Bild des App-Fensters.
order: 3
commit: 40117c5d4
---
Five parts share this job, and none of them knows the whole of it. The taskbar and the desktop understand clicks, the session shell knows who is running, the process authority starts programs, the app describes its window, and the window manager paints it. Calendar is the example here; every windowed app follows the same path (see [[app-model]]).

Choosing an entry in the Start menu always starts a new instance. Clicking the tile of a running app takes a shortcut: the taskbar sends the shell a `ShellAppLaunchRequest` with that process id, and the shell asks the app to repaint and the window manager to raise its window. Nothing is launched.

1. os-window-manager -> os-shell | ShellInputEvent | You click the Start button. The window manager finds the window under the pointer, the taskbar's, and gives the click to the session shell.
2. os-shell ~> app-taskbar | ShellInputEvent | The shell passes it to the worker the taskbar registered. The taskbar works out which button was hit.
3. app-taskbar -> os-shell | ShellInputEvent | The Start menu belongs to the desktop, so the taskbar sends a "toggle the Start menu" event instead of opening anything itself.
4. os-shell ~> app-desktop-standard | ShellInputEvent | The shell passes the toggle to the worker its desktop registered. The desktop marks the menu as open and picks the first category.
5. app-desktop-standard -> os-shell | ShellDesktopFrame | The desktop reports its new state, including which menu levels are open.
6. os-shell -> os-window-manager | WindowManagerDesktopRenderRequest | The window manager paints the menu from the session's menu table. Clicks on it travel back to the desktop the way they did in steps 1 to 4.
7. app-desktop-standard -> os-shell | ShellAppKeyLaunchRequest | You click Calendar. The desktop sends the entry's launch key, `calendar`, and closes the menu. The shell accepts this request only from its own desktop, taskbar and desktop icons (any app may open the assistant).
8. os-shell -> os-process | ProcessKeyLaunchRequest | The shell checks the key's characters and passes it on. It never turns a key into a file path.
9. os-process -> os-filesystem | FileIoOpenRequest | The process authority looks the key up in the launch index, verifies the app's manifest and its dependencies, and opens the executable with the user's own rights.
10. os-process -> os-filesystem | FileIoRequest | The image is read piece by piece, checked, and started as a new process that belongs to the user and the session.
11. os-process ~> os-shell | ProcessPathLaunchResult | The shell learns the outcome. If the launch was refused, it shows a "Corrupted installation" dialog that names the app.
12. app-calendar -> os-shell | ShellAppRouteRegistration | The new process starts its workers and registers its app id, input worker and window rectangle. The shell takes the process id from the sender, not from the message.
13. os-shell ~> app-calendar | ShellAppPaintRequest | The shell has stored the route and asks for a first frame. It also makes the new window the active one.
14. os-shell ~> app-taskbar | ShellTaskbarAppListUpdate | The taskbar gets the new list of running apps and draws a tile.
15. app-calendar -> os-shell | WidgetFrameBegin | The app opens a frame with its size and the widget that has the focus.
16. app-calendar -> os-shell | WidgetNode | One message per widget: kind, place, style role, state and text.
17. app-calendar -> os-shell | WidgetFrameCommit | The frame is complete. This message says how many widgets it has.
18. os-shell -> os-window-manager | WindowManagerWidgetFrameBegin | The shell checks that the frame comes from a registered app and forwards each part. The window manager creates the window, placing new ones slightly offset from each other.
19. os-shell -> os-window-manager | WindowManagerWidgetNode | Widgets are collected out of sight.
20. os-shell -> os-window-manager | WindowManagerWidgetFrameCommit | Once the promised number has arrived, the window manager swaps the new frame in and repaints. If the commit overtakes some widgets, it waits for them.
21. os-window-manager -> os-display-dispatcher | WindowManagerDisplayFrame | On the machine's own screen, the session's window manager hands the finished picture to the display dispatcher, which puts it on the display and returns the memory. The window is visible.

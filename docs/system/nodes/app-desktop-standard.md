---
kernel: elara.app.desktop_standard
title: Desktop and Start menu
title_es: Escritorio y menú Start
title_de: Desktop und Startmenü
group: session
status: working
app: start-menu
summary: Runs the Start menu and the power dialog, and marks the area that windows may use.
summary_es: Gestiona el menú Start y el diálogo de apagado, y marca la zona que pueden usar las ventanas.
summary_de: Steuert das Startmenü und den Ausschaltdialog und legt den Bereich fest, den Fenster nutzen dürfen.
related: os-shell, os-window-manager, app-taskbar, app-desktop-layout
commit: 36742b3a8
---
## What it does

This app is the base layer of a signed-in session. It decides what the Start menu shows and what a click on it does, runs the power dialog and asks for the desktop wallpaper. Icons on the desktop belong to [[app-desktop-layout]] and the bar at the bottom to [[app-taskbar]].

## How it works

The work is split: this app holds the state, and [[os-window-manager]] paints. The app keeps which category and submenus are open, the search text and the scroll position. After each change it sends them in a `ShellDesktopFrame` to its [[os-shell]], which passes them on. Both sides use the same table and the same layout rules, so a click lands on the row that was drawn.

The table of entries comes from the shell. It reads the user's `~/.config/start_menu.json`, merges in the entries of installed packages and serves the result as a session record.

A typical launch:

1. The taskbar's Start button arrives as a toggle event and the menu opens.
2. While it is open, the window manager sends keys and the mouse wheel here, for search and scrolling.
3. Choosing an entry sends `ShellAppKeyLaunchRequest` to the shell. Enter launches the first search result the same way.

The power dialog sends `ShellDesktopLogoutRequest` to its session shell. Shutdown and Restart send `ShellPowerRequest` to the default shell instead: it is the only shell allowed to shut down the machine, and it refuses the request from a remote session's desktop.

## Good to know

- The menu table holds at most 128 items and the search text is ASCII only.
- Both press and release of a click arrive; the app acts on the press.
- An entry without an app key or id is shown but cannot be launched.
- The file still contains a path that draws the menu into a bitmap in this process. Nothing uses it today.

## Where to start

- `elara-os/epa/app/desktop_managers/desktop_standard/entry.e@desktop_os_message_state_ingress`: menu state, hit testing and the power dialog.
- `elara-os/epa/app/shell/start_menu_protocol.em@StartMenuTable`: the table, the open path and the search.
- `elara-os/epa/app/shell/start_menu_loader.em@start_menu_flatten`: how the JSON file becomes the table.

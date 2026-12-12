---
kernel: elara.app.desktop_mobile
title: Phone home screen
title_es: Pantalla de inicio del teléfono
title_de: Startbildschirm für Telefone
group: session
status: partial
app: phone-home-screen
summary: The desktop of a handheld session: a home screen of app tiles, a status bar with the clock, and Back, Home and Recents, with apps one at a time.
summary_es: El escritorio de una sesión de mano: una pantalla de inicio con iconos de aplicaciones, una barra de estado con el reloj y Atrás, Inicio y Recientes, con una aplicación a la vez.
summary_de: Der Desktop einer Handheld-Sitzung: ein Startbildschirm mit App-Kacheln, eine Statusleiste mit Uhr sowie Zurück, Start und Zuletzt, eine App nach der anderen.
related: os-shell, os-window-manager, app-desktop-standard, app-login-standard, service-desktop-manager-registry, service-remote-desktop
commit: 36742b3a8
---
## What it does

A phone and a computer can sign in to the same machine and the same account. They get the same apps and files; only the desktop differs. This program is the desktop a phone gets: the desktop half of the login/desktop pair `handheld`, which [[service-desktop-manager-registry]] offers to a remote client whose screen the standard desktop does not fit. The login half is the ordinary [[app-login-standard]].

On screen there are three parts:

- **A status bar** at the top with the clock, in the user's home time zone like the taskbar's.
- **The home screen**: one tile for each app in the session's Start menu table, at most 20. A tap starts the app, or brings it forward when it is already running.
- **A navigation bar** at the bottom. *Home* puts every app away and shows the tiles; the apps keep running. *Back* puts away the app in front, so the one under it, or the home screen, shows. *Recents* lists the running apps (up to 8): a tap brings one forward, its X asks it to close. Sign out is there too.

## How it works

The program is one generated form, drawn in the session's reserved desktop window under every app window. It lays the form out itself from the screen size the window manager reports, and again whenever that changes: three to six columns of tiles depending on the width, and only the tiles and rows that are filled and fit.

It registers with its [[os-shell]] in the desktop role, the same role [[app-desktop-standard]] takes on a computer. It then reports the area between its two bars as the working area. In a handheld session the shell switches [[os-window-manager]] to handheld mode, which places every ordinary app window exactly on that area and does not let it be dragged or un-maximised. The bars stay visible, and a tap on them always reaches this program.

Everything it does goes through its session shell: launches as `ShellAppKeyLaunchRequest` (or `ShellAppLaunchRequest` for a running app), Home, Back and close as `AppWindowAction`, Sign out as `ShellDesktopLogoutRequest`. It never talks to the window manager itself. The shell takes Home, Back and the close of another app only from the desktop the session was started with, and only in a handheld session. It also sends this desktop the list of running apps, the list the taskbar gets on a computer.

The tiles come from the session's Start menu table, which the program keeps a copy of through the session settings, with the clock zone. Folders are not shown: every launchable entry becomes a tile, each app once.

## Good to know

- Input, paint requests and the running-apps list are taken only from the session's shell (or the shell router), and the clock tick only from the system timer. The sender is the one the VM stamped.
- A close request for the home screen itself is ignored: leaving is Sign out.
- Limits today: 20 tiles and 8 running apps; an app window keeps its desktop title bar; an app that does not lay itself out for the area it gets fills only part of it; turning the phone needs a reconnect.
- An app can ask whether it is opening on a handheld session and lay itself out for it (one column, touch-sized). An app that has no layout for the display ends its launch with an error the user sees.

## Where to start

- `elara-os/epa/app/desktop_managers/desktop_mobile/entry.e@mdesk_state_ingress`: navigation, tiles, the running-apps list, the clock and Sign out.
- `elara-os/epa/app/desktop_managers/desktop_mobile/entry.e@mdesk_layout`: the layout for any screen size.
- `elara-os/epa/app/desktop_managers/desktop_mobile/entry.e@mdesk_fill_apps`: tiles from the Start menu table.
- `elara-os/epa/app/desktop_managers/desktop_mobile/entry.e@mdesk_sender_ok`: who may send what.

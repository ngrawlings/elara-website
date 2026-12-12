---
kernel: elara.app.desktop_app
title: Single-app desktop skeleton
title_es: Esqueleto de escritorio de una sola aplicación
title_de: Gerüst für einen Ein-App-Desktop
group: session
status: working
summary: A starting point for a session whose whole desktop is one full-screen app: a form with a header, pages, a bottom navigation row and Sign out.
summary_es: Un punto de partida para una sesión cuyo escritorio entero es una sola aplicación a pantalla completa: un formulario con cabecera, páginas, una fila de navegación inferior y Cerrar sesión.
summary_de: Ein Ausgangspunkt für eine Sitzung, deren ganzer Desktop eine einzige Vollbild-App ist: ein Formular mit Kopfzeile, Seiten, unterer Navigationsleiste und Abmelden.
related: os-shell, app-desktop-standard, app-desktop-mobile, app-mvc-app, service-desktop-manager-registry, lib-ui
commit: 36742b3a8
---
## What it does

Some machines should give a user one app and nothing else: no taskbar, no Start menu, no desktop icons, no file manager. A login/desktop pair flagged single-app does that ([[service-desktop-manager-registry]]), and this program is the example of what its desktop half looks like. It is meant to be copied: change the kernel id and the form, replace the three example pages and their handlers, and name the new image as the desktop of a pair.

As shipped it shows a header with a title and Sign out, three pages (Home, Items, More) and a bottom row of navigation buttons that switches between them. The pages hold small examples: a counter, a list whose picked row is shown, and the screen size.

## How it works

The window is one generated form, flagged full screen, sent through [[lib-ui]] like any forms app. The form is designed at 360 by 640. Generated layouts are fixed, so the program moves the widgets itself to the screen size the window manager reports, and again whenever that changes: widths scale, the header stays on top, the navigation row stays on the bottom edge and the visible page takes the height between them.

At start it registers with its [[os-shell]] in the desktop role, the same role [[app-desktop-standard]] takes, and reports the whole screen as the working area, since there is no taskbar to leave room for. It also registers its window at the screen size, and again after every change, because the shell only delivers input inside the size an app registered with.

Sign out sends `ShellDesktopLogoutRequest`. The shell takes it only from its session's desktop, ends the session and shows the pair's login again. Nothing is painted after that request.

## Good to know

- Events are taken only from the session's shell or the shell router, checked against the sender the VM stamped.
- A close request is ignored: the form is the session's whole interface, and leaving is Sign out.
- A widget's text is drawn up to 16 bytes today.
- An app that is only records, lists and forms does not need this skeleton: it can be a definition file run by [[app-mvc-app]]. For phones there is the full home screen, [[app-desktop-mobile]].

## Where to start

- `elara-os/epa/app/desktop_managers/desktop_app/entry.e@kernel`: the desktop registration and the first frame.
- `elara-os/epa/app/desktop_managers/desktop_app/entry.e@deskapp_reflow`: laying a fixed form out for another screen.
- `elara-os/epa/app/desktop_managers/desktop_app/entry.e@deskapp_state_ingress`: pages, the example handlers and Sign out.

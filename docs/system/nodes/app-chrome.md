---
kernel: elara.app.chrome
title: Menus and More
group: apps
status: working
summary: A widget demo for window chrome: menus, toolbar, dialogs and date pickers. It has nothing to do with the Chrome browser.
summary_es: Una demostración de elementos de ventana: menús, barra de herramientas, diálogos y selectores de fecha. No tiene nada que ver con el navegador Chrome.
summary_de: Eine Widget-Demo für Fensterelemente: Menüs, Symbolleiste, Dialoge und Datumsauswahl. Mit dem Browser Chrome hat sie nichts zu tun.
related: app-model, app-gallery, app-lists, lib-ui, std-dev
app: menus-and-more
commit: 40117c5d4
---
## What it does

Proves that the form system can draw and drive window furniture: menu bar, toolbar, status bar, expanders, a calendar, date and time pickers, an alert, a tooltip and a dialog. "Chrome" here means the frame around content.

## How it works

A plain form app with no data of its own (see [[app-model]]). The window is a JSON form. The generated code and [[lib-ui]] handle the widgets; the code in `entry.e` only writes what you picked into the status bar.

The larger widgets are not special cases in [[os-window-manager]]. The form generator and runtime assemble menus, calendars and dialogs from a few simple shapes the window manager knows.

## Good to know

- All values are placeholders; nothing reads the system clock or any file except the app's own translations.
- Use it to look up how a widget is written in a form before adding it to your own.

## Where to start

- `elara-os/epa/app/chrome/chrome.form.json@menu_bar`: the form itself, the useful part.
- `elara-os/epa/app/chrome/entry.e@chrome_state_ingress`: how the events arrive.

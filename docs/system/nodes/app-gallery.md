---
kernel: elara.app.gallery
title: Widget Gallery
group: apps
status: working
summary: A widget demo for choices and values: checkboxes, switches, sliders, steppers, colour picker and progress bar.
summary_es: Una demostración de widgets de elección y valor: casillas, interruptores, deslizadores, contadores, selector de color y barra de progreso.
summary_de: Eine Widget-Demo für Auswahl und Werte: Kontrollkästchen, Schalter, Schieberegler, Zähler, Farbwähler und Fortschrittsbalken.
related: app-model, app-lists, app-chrome, app-uitest, lib-ui
app: widget-gallery
commit: 40117c5d4
---
## What it does

Shows the widgets for picking and setting things, and reports every change in a status line. The switches control nothing real.

## How it works

A form app in its smallest useful size (see [[app-model]]). `elara-os/epa/app/gallery/gallery.form.json@children` describes the window, [[lib-ui]] handles the widgets, and `entry.e` reacts to event ids: it counts the active switches, writes the volume text and moves the progress bar with the slider.

It is also a good first example of translated text. The form is built with English labels, and the app overwrites each one when [[lib-i18n]] delivers a language.

## Good to know

- When none of the user's languages is available, the app paints a language picker instead of the form until you choose. Every translated form app does this.

## Where to start

- `elara-os/epa/app/gallery/gallery.form.json@children`: copy widget definitions from here.
- `elara-os/epa/app/gallery/entry.e@gallery_state_ingress`: a short state worker to start from.

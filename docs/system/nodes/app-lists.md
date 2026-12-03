---
kernel: elara.app.lists
title: Lists and Nav
group: apps
status: working
summary: A widget demo for lists and navigation: tabs, tables, trees, dropdowns, breadcrumbs and page numbers, with sample data.
summary_es: Una demostración de listas y navegación: pestañas, tablas, árboles, desplegables, rutas y paginación, con datos de ejemplo.
summary_de: Eine Widget-Demo für Listen und Navigation: Tabs, Tabellen, Bäume, Auswahllisten, Brotkrumen und Seitenzahlen, mit Beispieldaten.
related: app-model, app-gallery, app-chrome, app-file-manager, lib-ui
app: lists-and-nav
commit: 40117c5d4
---
## What it does

Shows the widgets that contain other items, and writes every selection into a status label. All rows are sample data.

## How it works

A form app (see [[app-model]]). What it demonstrates is that a table or tab control is one entry in the form. The generator expands it into rows, headers, pages and pop-ups, and [[lib-ui]] keeps track of which one is selected. Your code asks the parent widget for its value and gets the row, tab or option number.

## Good to know

- The pages of a tab control all exist at once; the runtime shows only the chosen one.
- A closed dropdown shows the text of its current option, so a language change has to set that text too.
- The rows are fixed in the form. To show changing data, set the text of the existing rows, as [[app-calendar]] does.

## Where to start

- `elara-os/epa/app/lists/lists.form.json@breadcrumb`: how each composite widget is declared.
- `elara-os/epa/app/lists/entry.e@lists_state_ingress`: reading the selections.

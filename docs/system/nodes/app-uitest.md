---
kernel: elara.app.uitest
title: UI Forms Test
group: apps
status: working
summary: The proof app for JSON forms: text fields, buttons, a list, a multi-line box and a button that crashes it on purpose.
summary_es: La aplicación de prueba de los formularios JSON: campos de texto, botones, lista, cuadro multilínea y un botón que la hace fallar a propósito.
summary_de: Die Test-App für JSON-Formulare: Textfelder, Schaltflächen, Liste, mehrzeiliges Feld und ein Knopf, der sie absichtlich abstürzen lässt.
related: app-model, app-gallery, app-lists, lib-ui, std-dev
app: ui-forms-test
commit: 40117c5d4
---
## What it does

Exercises the form system from end to end: typing, password field, focus, default and cancel buttons, list selection, and the editable multi-line text box.

## How it works

The shortest complete form app in the tree (see [[app-model]]), and the only demo without translations. `elara-os/epa/app/uitest/uitest.form.json@root` is the window. The build generates `uitest.form.em` from it, and `entry.e` contains only the reactions.

The **Crash** button tests the system's crash reports. It makes a separate worker fail the same way several times. The stock fault handler recovers the first ones and then ends the process, and the session shell ([[os-shell]]) shows its crash dialog.

## Good to know

- It keeps no data and writes no files.
- Never edit `uitest.form.em`: the next build overwrites it. The same goes for every `*.form.em`.

## Where to start

- `elara-os/epa/app/uitest/entry.e@uitest_state_ingress` next to `elara-os/epa/app/uitest/uitest.form.json@root`: read them side by side to learn the pattern.
- `elara-os/CRASH_REPORTS.md`: what happens after the crash.

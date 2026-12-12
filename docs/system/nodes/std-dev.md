---
library: std/dev
title: std/dev
group: libraries
status: partial
summary: The form framework behind app windows, and the E toolchain written in E.
summary_es: El sistema de formularios de las ventanas y las herramientas de E escritas en E.
summary_de: Das Formular-Framework hinter den App-Fenstern und die in E geschriebene E-Toolchain.
related: lib-ui, native-compiler, app-ide, app-model
commit: 36742b3a8
---
## What it does

Two separate things share this folder.

`ui/` is the framework for windows: the catalogue of widgets, the state of a form, focus, text fields, menus and layout. It knows nothing about Elara OS; [[lib-ui]] connects it. `compiler/`, `assembler/`, `bundle/`, `builder/` and `cli/` are the E compiler written in E, described at [[native-compiler]].

## Talk to it

An app works with the widgets of its form: `ui_set_text`, `ui_copy_text`, `ui_value`, `ui_checked`, `ui_set_enabled`, `ui_set_visible`, `ui_set_error`. Events reach it as numbers that the form defines. The form itself is drawn in the designer of [[app-ide]] and turned into E code by the build.

## Good to know

All widgets live in one block, in the order in which Tab visits them. The Video widget only reserves its rectangle: a remote desktop decodes the stream into it, and on the machine's own screen it stays grey. A one-line field holds at most 64 bytes. The framework has no callbacks: your worker compares the event number. The UI half is in daily use by the apps; the toolchain half is a developer preview, which is why the status here is partial. Programs that list this library nearly always mean only `ui/`.

## Where to start

- `libElaraParallelAssembly/e/stdlib/dev/README.md`
- `elara-os/GUI_FORMS.md`

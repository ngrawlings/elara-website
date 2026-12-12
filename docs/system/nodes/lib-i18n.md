---
library: lib/i18n
title: lib/i18n
group: libraries
status: working
summary: Translations, plurals, and number, date and sorting rules for every language of the system.
summary_es: Traducciones, plurales y reglas de números, fechas y ordenación para todos los idiomas del sistema.
summary_de: Übersetzungen, Pluralformen sowie Zahlen-, Datums- und Sortierregeln für alle Systemsprachen.
related: os-shell, os-process, command-model, lib-text
commit: 36742b3a8
---
## What it does

Makes one program speak the user's language. The [[os-shell]] publishes the chosen locale in shared memory, and programs read it each time they draw or print, so a change of language needs no restart.

## Talk to it

- Apps keep their texts in `locales/*.json`, signed into the executable. A loader worker, `elara-os/epa/lib/i18n/i18n_loader.em@i18n_loader_ingress`, unpacks the right language; the app then calls `i18n_tr_copy_ghs`, `i18n_tr_format_ghs` or `i18n_tr_word` with a key such as `TR("status.empty")`.
- Commands and the system have their texts compiled in: the `catalogue/` files, with `i18n_substitute_ghs` filling in values.
- `locale_current_language` names the language, `i18n_format_int`, `i18n_format_date` and `i18n_format_size` format values, and `collate_compare_ghs` sorts.

## Good to know

A missing translation falls back to the English text compiled into the program, never to an empty one. Place values with `{1}` or `{{name}}` and never glue fragments together, because word order differs. Most of the library's size is generated text, so do not edit the catalogues by hand. When an app has none of the user's languages, `elara-os/epa/lib/i18n/i18n_picker.em@i18n_picker_send_frame` shows a choice.

## Where to start

- `docs/ELARA_I18N_GUIDE.md`: how to translate a program.

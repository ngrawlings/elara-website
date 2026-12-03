---
library: lib/fs
title: lib/fs
group: libraries
status: working
summary: Saves and loads whole files without handling each file message yourself.
summary_es: Guarda y carga archivos completos sin que tengas que gestionar cada mensaje de archivo.
summary_de: Speichert und lädt ganze Dateien, ohne dass du jede Dateinachricht selbst behandelst.
related: os-filesystem, os-file-io, lib-user
commit: 40117c5d4
---
## What it does

The filesystem speaks in small requests: open, create, write 512 bytes, close. This library runs that whole conversation for an app that just wants its bytes in a file. Word, Sheets, the browser, the assistant and several services use it.

## Talk to it

1. Allocate a state block and call `af_init` with your file session and a range of request ids.
2. Set the path with `af_set_path`.
3. Start with `af_load_begin`, `af_save_begin`, `af_append_begin` or `af_save_new_begin`.
4. Pass every file reply your worker receives to `af_on_response` or `af_on_data`, until they report done or failed.
5. After a load, `af_result_i`, `af_result_g` and `af_result_len` give you the buffer, which is then yours to free.

## Good to know

One operation at a time per block; `af_busy` tells. Paths are absolute, at most 120 bytes, and the directory must already exist (`af_mkdir_begin` makes one). A save writes over the old file in place, so a crash in the middle can leave it incomplete. Nothing here blocks: the worker keeps handling other messages.

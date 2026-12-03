---
library: lib/edit
title: lib/edit
group: libraries
status: working
summary: Text editing for hand-built editors, and the format of the session clipboard.
summary_es: Edición de texto para editores hechos a mano y el formato del portapapeles de la sesión.
summary_de: Textbearbeitung für selbst gebaute Editoren und das Format der Sitzungszwischenablage.
related: app-text-editor, app-ide, os-shell, std-dev
commit: 40117c5d4
---
## What it does

The core of [[app-text-editor]] and the editor tabs of [[app-ide]]: inserting, deleting, moving the caret and breaking a flat buffer of text into screen lines. `elara-os/epa/lib/edit/clipboard.em@ClipboardRecord` defines the clipboard that each login session has.

## Talk to it

Use `elara-os/epa/lib/edit/text_buffer_utf8.em@tbu_layout`: `tbu_insert_cp`, `tbu_delete_range`, `tbu_prev` and `tbu_next` edit and move, `tbu_layout` breaks the text into lines and `tbu_line_word` returns a line for drawing. The app owns the buffer and the cursor, so several documents can share the code.

## Good to know

Lines break at a fixed column, not between words, so it suits code rather than prose. The older `elara-os/epa/lib/edit/text_buffer.em@text_buffer_insert` counts bytes, not characters. Apps normally reach the clipboard through the session settings client of [[os-shell]]; `clipboard_capacity` is 512 bytes. Windows made with the form tools get their text fields from [[std-dev]] and do not need this library.

---
kernel: elara.app.text_editor
title: Text Editor
group: apps
status: working
summary: A tabbed plain-text editor. A good model for an app that opens and saves files and draws its text as a grid of cells.
summary_es: Un editor de texto sin formato con pestañas. Buen modelo para una aplicación que abre y guarda archivos y dibuja el texto como cuadrícula.
summary_de: Ein Texteditor mit Tabs. Ein gutes Vorbild für Apps, die Dateien öffnen und speichern und ihren Text als Zellenraster zeichnen.
related: app-model, app-ide, app-terminal, os-filesystem, lib-edit, lib-text
app: text-editor
commit: 40117c5d4
---
## What it does

Edits up to eight plain-text documents, with selection, clipboard and the usual shortcuts.

## How it works

A hand-built window (see [[app-model]]). The toolbar, tabs and status line are widgets. The document is a grid of character cells laid over the text area, sent straight to [[os-window-manager]]. Typing sends only the grid, and only changed rows are repainted. Resending every widget on each key press would flood the window manager.

The active document lives in the state worker's own variables. The others sit in a table and are swapped in when you change tabs. One layout pass per event from [[lib-edit]] works out line starts and the cursor position, which painting, arrow keys and clicks all share. Columns count characters, not bytes.

**Opening** is open, read in pieces, close, at [[os-filesystem]].

**Saving** is create if needed, open for writing, write in pieces, then cut the file if it became shorter. Request ids carry a counter, so answers to an earlier open or save are ignored. Tabs cannot change while a read or save is running.

The home folder for `~/` paths comes from a lookup at [[os-user]].

## Talk to it

There is no "open this file" message yet, so other apps cannot hand it a document.

## Good to know

- The buffer is 16 KiB per document. A larger file is shown up to that point and is read-only, so a save can never cut it.
- Paths are up to 120 bytes of plain ASCII.
- A combining mark takes no column and is not drawn.
- There is no undo and no search.
- Two comments in the source say menu choices are not routed. They are; the comments are old.

## Where to start

- `elara-os/epa/app/text_editor/entry.e@kernel`: start at the kernel, then the state worker.
- `elara-os/epa/app/text_editor/text_editor_tabs.em@te_tab_get`: the document table.
- `elara-os/epa/lib/edit/text_buffer_utf8.em@tbu_layout`: the line model, reusable in your own app.

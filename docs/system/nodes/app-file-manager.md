---
kernel: elara.app.file_manager
title: Files
group: apps
status: working
summary: The file manager: reads real directories through the filesystem authority and turns clicks into create, rename, move, copy and delete.
summary_es: El gestor de archivos: lee directorios reales mediante la autoridad del sistema de archivos y convierte los clics en crear, renombrar, mover, copiar y borrar.
summary_de: Der Dateimanager: Er liest echte Verzeichnisse über die Dateisystem-Befugnis und macht aus Klicks Anlegen, Umbenennen, Verschieben, Kopieren und Löschen.
related: app-model, os-filesystem, os-ext4-driver, app-text-editor, bin-ls
app: file-manager
commit: 40117c5d4
---
## What it does

Shows a folder tree and the current folder, and performs file operations as the logged-in user.

## How it works

A hand-built window (see [[app-model]]) that lays itself out again whenever the window or the splitter moves.

There is no "list this folder" message. The app opens the directory like a file at [[os-filesystem]], collects its raw ext4 bytes, and parses the entries itself. The same scan finds the entry behind a clicked row.

Each operation is a short chain of requests, one at a time:

- **Delete** works through the selection, sending the next request when the previous one answers.
- **Move** is a single rename with a different parent folder.
- **Copy** opens and reads the source, creates and opens the target, writes, then closes both.

Two counters keep things straight: one for the folder being shown, one for the running operation. Both are part of the request ids, so an answer that arrives after you moved on is ignored.

## Good to know

- Only the first 15 entries of a folder are shown.
- A name longer than 16 bytes can be listed but not acted on. Its first 16 bytes could be the name of a different file, so the app refuses.
- Copy carries only the first 4096 bytes of a file.
- Folders open on a click; files are selected. Opening a file in another app is not built.
- Home shortcuts follow the owner of the process, so they point at the right user after login.

## Where to start

- `elara-os/epa/app/file_manager/entry.e@file_manager_copy_start_current_entry`: all of it. Search for "copy chain" to see the longest operation.
- `elara-os/GUI_PROGRAMMING_GUARDRAILS.md`: lessons learned while building this app.

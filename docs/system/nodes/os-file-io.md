---
kernel: elara.os.file_io
title: Simple file IO
group: storage
status: partial
summary: An early, minimal file-handle kernel. It returns no data; real file access goes through the filesystem authority.
summary_es: Un núcleo antiguo y mínimo de descriptores de archivo. No devuelve datos; el acceso real pasa por la autoridad del sistema de archivos.
summary_de: Ein früher, minimaler Kernel für Datei-Handles. Er liefert keine Daten; echter Dateizugriff läuft über die Dateisystem-Befugnis.
related: os-filesystem, os-shell
commit: 40117c5d4
---
## What it does

A leftover from before [[os-filesystem]]. It can note that a handle is open, check that the process that opened it is
the one using it, and close it again. It never reads a disk: a permitted read ends in "not ready".

Use [[os-filesystem]].

## Good to know

- The file it shares with the filesystem authority, `file_io_protocol.em`, is very much alive. The messages called
  `FileIo…` belong to the filesystem; do not conclude from the name that they go here.
- Only the shell is on its access list, and the shell sends its file requests to the filesystem.
- It prepares a reply but sends none.
- It allows 128 open handles in all, 16 per process.

## Where to start

- `elara-os/epa/io/filesystem/file_io_authority.e@kernel`: short, and readable as an example of a kernel that owns a table.

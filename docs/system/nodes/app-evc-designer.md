---
kernel: elara.app.evc_designer
title: EVC Designer
group: apps
status: partial
summary: A small editor for Elara's vector graphics format, used in practice to edit the mouse cursor files of the theme.
summary_es: Un pequeño editor del formato de gráficos vectoriales de Elara; en la práctica sirve para editar los cursores del ratón del tema.
summary_de: Ein kleiner Editor für Elaras Vektorgrafikformat; in der Praxis bearbeitet man damit die Mauszeiger des Themes.
related: app-model, os-filesystem, app-viewport3d, app-ide
app: evc-designer
commit: 40117c5d4
---
## What it does

Opens one cursor file at a time, lets you add shapes and move their points on a grid, and writes it back.

## How it works

A hand-built window (see [[app-model]]). An `.evc` file is a short header plus fixed-size drawing instructions, so the editor works straight on the file's bytes in memory. Loading checks that the length is exactly the header plus the instructions it promises; anything else is refused as a bad file.

The canvas is 32 by 32 cells. Grid lines, shapes and point handles are ordinary widgets. Shapes are previewed as their bounding boxes, not drawn as they will look.

Files are read and written in 512-byte pieces through [[os-filesystem]]. A save writes the document and then cuts the file if it became shorter. Every load or save raises a generation number that is part of the request id, so an answer to an abandoned one is recognised and dropped.

## Good to know

- Documents are limited to 8 KiB, and only the first 14 instructions are listed and previewed.
- Choosing another cursor, or reloading, throws unsaved edits away. Closing the window warns first.
- The file list is fixed: the cursors in `/usr/share/elara/theme/cursors/`. There is no Open dialog.

## Where to start

- `elara-os/EVC_VECTOR_FORMAT.md`: the file format.
- `elara-os/epa/app/evc_designer/entry.e@kernel`: the editor.
- `elara-os/epa/app/evc_designer/evc_designer_protocol.em@evc_designer_window_x`: layout, cursor list and paths.

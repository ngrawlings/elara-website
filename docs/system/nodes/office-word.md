---
kernel: org.elara.office.word.v0.1.x
title: Elara Word
group: packages
status: partial
summary: The word processor: its own document model, page layout, DOCX reader and writer and PDF export, drawn through rich text.
summary_es: El procesador de textos: modelo de documento, maquetación de páginas, lectura y escritura de DOCX y exportación a PDF propios.
summary_de: Die Textverarbeitung: eigenes Dokumentmodell, Seitenlayout, DOCX lesen und schreiben sowie PDF-Export, gezeichnet als Rich Text.
related: app-model, office-sheets, lib-pdf, lib-xml, lib-archive, lib-font, app-software-centre
app: elara-word
commit: 36742b3a8
---
## What it does

Edits styled text on A4 pages, opens and saves DOCX, and exports PDF. It was the first app built outside the OS tree, and its build tools are a model for others.

## How it works

The window frame, menus and toolbar are a form (see [[app-model]]). The page is a separate rich-text surface.

The document engine does no input or output of its own, so it can be tested without a window:

- **Model**: UTF-8 text with one attribute byte and one size byte per character.
- **Layout**: breaks lines at spaces and fills A4 pages, in hundredths of a point. Widths come from [[lib-font]]'s built-in tables, the same ones the PDF uses, so line breaks match on screen and in the file.
- **View**: turns only the visible lines into positioned pieces of text for [[os-window-manager]].
- **Files**: DOCX through [[lib-archive]] and [[lib-xml]], PDF through [[lib-pdf]].

Menus, toolbar and keys all become one internal command code, so each command exists once.

**Keeping up with typing.** A key changes the document at once but does not draw. The app sends itself a tick that waits behind any other keys already in the queue, then lays out once. It also asks the window manager to measure a letter after each frame. That answer means the frame has been handled, and only then is the next one sent.

## Good to know

- File names are fixed: `Document.docx` and `Document.pdf` in your Documents folder. There is no file picker.
- The document holds 32 KiB of text. Anything beyond that in an opened file is dropped, so keep a copy of long files.
- Closing the window does not ask about unsaved changes.
- Tables, images, styles, lists and undo are not there yet.
- It is installed as a package and never comes with the OS image.

## Where to start

- `standalone-apps/elara-office/README.md`: building and packaging an app outside the OS tree.
- `standalone-apps/elara-office/word/word_layout.em@wl_layout`: the layout rules.
- `standalone-apps/elara-office/word/entry.e@kernel`: the app around the engine.
- `standalone-apps/elara-office/word/WORD_CHECKLIST.md`: what works and what is planned.

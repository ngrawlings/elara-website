---
library: lib/pdf
title: lib/pdf
group: libraries
status: working
summary: Writes PDF files with text, filled shapes and lines.
summary_es: Escribe archivos PDF con texto, formas rellenas y líneas.
summary_de: Schreibt PDF-Dateien mit Text, gefüllten Formen und Linien.
related: office-word, lib-chart, lib-font, lib-archive
commit: 40117c5d4
---
## What it does

Builds a PDF in memory, page by page. [[office-word]] exports documents with it, and [[lib-chart]] can draw its charts onto a page.

## Talk to it

1. `pdfw_begin`, and `pdfw_info` for a title.
2. For each page `pdfw_page_begin`, then `pdfw_text`, `pdfw_rect`, `pdfw_line` or a shape made with `pdfw_path_begin` and `pdfw_path_fill`, then `pdfw_page_end`.
3. `pdfw_end` returns the length; `pdfw_out_idx` and `pdfw_out_gen` name the buffer with the file.

Coordinates are hundredths of a point from the top left corner, with y going down.

## Good to know

It uses the standard PDF fonts (Times, Helvetica and Courier) and embeds none. Text is limited to the Windows-1252 characters; everything else becomes a question mark. Lay text out with the widths in [[lib-font]], which match these fonts. There are no images, links or forms, and it cannot read a PDF. The producer name written into every file is Elara Word.

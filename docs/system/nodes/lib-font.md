---
library: lib/font
title: lib/font
group: libraries
status: working
summary: Measures and draws text from TrueType and OpenType fonts.
summary_es: Mide y dibuja texto a partir de fuentes TrueType y OpenType.
summary_de: Misst und zeichnet Text aus TrueType- und OpenType-Schriften.
related: os-window-manager, office-word, modules-font, lib-pdf
commit: 40117c5d4
---
## What it does

Two things share this library. `elara-os/epa/lib/font/font_engine.em@fe_glyph` reads font files and turns characters into smooth bitmaps; [[os-window-manager]] draws rich text with it. `elara-os/epa/lib/font/core_metrics.em@cm_width` is a table of character widths for the Liberation fonts, for programs that only need to know how wide text will be.

## Talk to it

- Engine: `fe_init`, `fe_face_add` with a font file in memory, `fe_metrics` for line heights, `fe_measure` for widths, `fe_glyph` for a bitmap.
- Widths only: `cm_init`, then `cm_width` for each character.

## Good to know

Measuring and drawing use the same numbers, so a layout computed in an app matches the screen. Up to 48 faces, 256 pixels and 1024 cached glyphs. There is no hinting, and kerning comes from the classic `kern` table only. A missing bold or italic is imitated. The width table covers Windows-1252; anything else is measured as a question mark. `elara-os/epa/lib/font/font_protocol.em@FontRasterizeGlyphRequest` belongs to the older decoder service, [[modules-font]].

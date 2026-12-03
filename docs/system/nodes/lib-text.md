---
library: lib/text
title: lib/text
group: libraries
status: working
summary: Unicode text: UTF-8, upper and lower case, right-to-left text, patterns and keyboard layouts.
summary_es: Texto Unicode: UTF-8, mayúsculas y minúsculas, texto de derecha a izquierda, patrones y distribuciones de teclado.
summary_de: Unicode-Text: UTF-8, Groß- und Kleinschreibung, Rechts-nach-links-Text, Muster und Tastaturlayouts.
related: lib-i18n, os-hid, bin-grep, os-window-manager
commit: 40117c5d4
---
## What it does

The one place that knows how text works. Almost every app and command includes part of it, so that a letter with an accent is always one character and never two bytes.

## Talk to it

- `elara-os/epa/lib/text/utf8.em@utf8_encode_len`: decode, encode and step through text; `utf8_encode_len` and its neighbours.
- `unicode_upper_ghs`, `unicode_lower_ghs`, `unicode_fold_ghs`, `unicode_nfc_ghs`: case and normal forms.
- `rx_compile` and `rx_search`: regular expressions, with `rx_match_caps` for groups; `glob_match` for patterns such as `*.txt`.
- `bidi_prepare_line`: right-to-left text in drawing order, with joined Arabic letters.
- `text_input_insert_ghs`, `text_input_left_ghs`: a single-line text field.
- `keyboard_process`: key codes to characters, used by [[os-hid]].
- `idna_to_ascii_ghs`: host names with accents.

## Good to know

Invalid UTF-8 is never passed through silently. Searching takes time in proportion to the text, whatever the pattern, but back references and lookaround do not exist. Normal forms cover Latin letters only. A compiled pattern can run one search at a time. The `_tables.em` files are generated.

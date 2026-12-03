---
library: lib/xml
title: lib/xml
group: libraries
status: working
summary: Three XML tools: a forgiving parser for HTML, a strict reader and a writer.
summary_es: Tres herramientas XML: un analizador tolerante para HTML, un lector estricto y un escritor.
summary_de: Drei XML-Werkzeuge: ein toleranter Parser für HTML, ein strenger Leser und ein Schreiber.
related: lib-browser, office-word, lib-archive
commit: 40117c5d4
---
## What it does

Web pages are often wrong and must still be shown; documents must be read exactly. So there are two readers. `elara-os/epa/lib/xml/xml_parser.em@xml_parse_fragment` builds a tree from sloppy markup for [[lib-browser]]. `elara-os/epa/lib/xml/xml_reader.em@xr_next` reads Word and OpenDocument files for [[office-word]], and `elara-os/epa/lib/xml/xml_writer.em@xw_begin` writes them.

## Talk to it

- Tolerant: `xml_context_bind` with your buffers, `xml_context_set_html_mode`, then `xml_parse_fragment`. Walk the tree with `xml_node_first_child` and `xml_node_next_sibling`.
- Strict: `xr_begin`, then `xr_next` for one event at a time. `xr_name_is`, `xr_attr_find`, `xr_attr_value` and `xr_text` read what is there.
- Writing: `xw_begin`, `xw_start`, `xw_attr`, `xw_text`, `xw_end`, `xw_finish`.

## Good to know

The tolerant parser owns no memory: when a buffer is full it stops and sets an error. The strict reader takes UTF-8 only, compares names by namespace instead of prefix and expands no entities from a document type. It allows 256 levels and 256 attributes per tag. The writer escapes text for you and refuses a tag that was never opened.

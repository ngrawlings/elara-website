---
library: lib/json
title: lib/json
group: libraries
status: working
summary: Reads small JSON files, such as settings, into a tree you can look things up in.
summary_es: Lee archivos JSON pequeños, como los de configuración, en un árbol que puedes consultar.
summary_de: Liest kleine JSON-Dateien, etwa Einstellungen, in einen Baum, in dem du nachschlagen kannst.
related: lib-ljson, std-pjson, os-shell
commit: 40117c5d4
---
## What it does

The parser for configuration files. Services, the shell, themes, the start menu and [[bin-eos]] read their settings through it.

## Talk to it

`json_parse` takes the text in a shared buffer and returns a flat list of nodes and a pool of strings. Then `json_object_get` finds a member, `json_array_get` an element, and `json_node_kind`, `json_node_value_int` and `json_string_byte` read what is there. A lookup that finds nothing returns a missing node that reads as null, so lookups can be chained without checks between them.

## Good to know

By default a file may have 256 values, 4096 bytes of text and 32 levels; `json_parse_bounded` sets larger limits. Numbers become whole numbers: `1.9` reads as 1 and `1e3` as 1. Array access walks from the start each time. A parse that fails frees its buffers, so treat it like a missing file. It cannot write JSON. For very large files use [[lib-ljson]].

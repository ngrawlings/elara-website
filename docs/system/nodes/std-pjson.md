---
library: std/pjson
title: std/pjson
group: libraries
status: working
summary: A JSON reader that accepts and rejects exactly what Python does.
summary_es: Un lector de JSON que acepta y rechaza exactamente lo mismo que Python.
summary_de: Ein JSON-Leser, der genau das annimmt und ablehnt, was Python annimmt und ablehnt.
related: bin-epa-builder, native-compiler, lib-json
commit: 40117c5d4
---
## What it does

Made for E versions of tools that were written in Python. [[bin-epa-builder]] must read `epa_config.json` with the same result, and the same error text, as the Python builder on a development machine. It is the only program that uses the library.

## Talk to it

`pjson_load` reads a file's bytes the way Python opens a text file, `pjson_parse` does the parsing, and `pjson_obj_get` finds a member of an object. Values are records in one growing buffer (`libElaraParallelAssembly/e/stdlib/pjson/pjson_flat.em@pjson_fa_init`), linked to each other by offsets.

## Good to know

Compared with [[lib-json]] it keeps the text of every number, so no digits are lost, reports Python's own messages with the same character positions, and is stricter about the input. When a key appears twice, the last value wins, as in Python. Very deep nesting is refused as a limit of its own. For settings files in Elara OS use [[lib-json]], which is smaller and simpler.

## Where to start

- `libElaraParallelAssembly/e/stdlib/pjson/README.md`: the functions and the differences from the other readers.

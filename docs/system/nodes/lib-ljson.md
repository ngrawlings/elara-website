---
library: lib/ljson
title: lib/ljson
group: libraries
status: working
summary: Scans JSON files of any size in pieces, without loading them.
summary_es: Recorre archivos JSON de cualquier tamaño por partes, sin cargarlos.
summary_de: Durchsucht JSON-Dateien beliebiger Größe stückweise, ohne sie zu laden.
related: lib-json, bin-ljson-test, app-ide
commit: 40117c5d4
---
## What it does

For documents far too big for a tree. It follows a path to one array, walks that array's elements and can keep a sparse index, so that it can jump to element number N later. Memory use hardly depends on the size of the file. [[app-ide]] uses it for its project data.

## Talk to it

1. `ljson_create`, then `ljson_path_add` for each key on the way to the array, or `ljson_set_lines` for a file with one value per line.
2. `ljson_set_capture` and `ljson_set_return` say which elements you want copied and handed back.
3. `ljson_begin`, then `ljson_feed` for every piece of the file, and `ljson_finish`.
4. `ljson_member_find`, `ljson_value_int` and `ljson_string_decode` read fields of a captured element.

`ljson_seek` continues at the nearest index point.

## Good to know

You read the file; the library only looks at the bytes. Positions are 64-bit pairs, although the file service cannot yet address past 2 GiB. It does not change files. A path has at most three keys. [[bin-ljson-test]] runs its tests.

## Where to start

- `docs/ELARA_LJSON.md`: the guide with examples.

---
library: lib/archive
title: lib/archive
group: libraries
status: working
summary: Compresses data and reads and writes gzip, tar and ZIP files in memory.
summary_es: Comprime datos y lee y escribe archivos gzip, tar y ZIP en memoria.
summary_de: Komprimiert Daten und liest und schreibt gzip-, tar- und ZIP-Dateien im Speicher.
related: lib-git, bin-eos, office-word
commit: 40117c5d4
---
## What it does

Everything the system needs for archives. [[bin-eos]] opens `.eos` packages with it (a tar file inside gzip), and [[office-word]] reads and writes DOCX and ODT files, which are ZIP files.

## Talk to it

The caller reads the whole file into one shared buffer, calls a function and writes the result out itself.

- Compress: `deflate_raw`, or `zlib_deflate` with the header PNG and Git use. `deflate_bound` says how large the output can get.
- gzip: `gzip_isize`, then `gzip_decompress`.
- tar: `tar_entry_at` walks the entries; `tar_check_bundle` checks a whole package.
- ZIP: `zip_open`, `zip_find` and `zip_extract` to read, `zip_writer_begin`, `zip_writer_add` and `zip_writer_finish` to write.

## Good to know

The decompressor itself, `zlib_inflate`, lives in [[lib-git]]. Archives must stay under 2 GiB. Tar links and devices are refused, as are encrypted ZIP entries. Names that would leave the target directory are rejected by `tar_path_safe` and `zip_name_safe`: call them before writing a file.

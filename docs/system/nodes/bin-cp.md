---
kernel: elara.bin.cp
title: cp
group: commands
status: working
summary: Copies files and, with -r, whole directory trees.
summary_es: Copia archivos y, con -r, árboles de directorios completos.
summary_de: Kopiert Dateien und mit -r ganze Verzeichnisbäume.
related: command-model, bin-mv, bin-rm, os-filesystem
commit: 40117c5d4
---
## What it does

Copies each source to the destination, or into it when the destination is a directory. With several sources the destination must be a directory.

## Usage

```text
cp [-r|-R|-a] SOURCE... DEST
```

## Good to know

`-r`, `-R` and `-a` mean the same: recursive. Permission bits are copied, times and owners are not. Symbolic links inside a tree are reported and skipped. Paths are limited to 118 bytes.

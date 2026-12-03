---
kernel: elara.bin.rm
title: rm
group: commands
status: working
summary: Removes files and, with -r, whole directory trees.
summary_es: Elimina archivos y, con -r, árboles de directorios completos.
summary_de: Entfernt Dateien und mit -r ganze Verzeichnisbäume.
related: command-model, bin-rmdir, bin-mv, os-filesystem
commit: 40117c5d4
---
## What it does

Deletes files. With `-r` it first lists the whole tree and then removes it from the bottom up, without following symbolic links.

## Usage

```text
rm [-r] [-R] [-f] [-d] [-v] FILE...
```

## Good to know

There is no undo. A tree too large for its list is only partly removed and reported; run it again.

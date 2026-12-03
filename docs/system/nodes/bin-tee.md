---
kernel: elara.bin.tee
title: tee
group: commands
status: working
summary: Copies standard input to the screen and to files.
summary_es: Copia la entrada estándar a la pantalla y a archivos.
summary_de: Kopiert die Standardeingabe auf den Bildschirm und in Dateien.
related: command-model, bin-cat, bin-sh
commit: 40117c5d4
---
## What it does

Prints what it reads and writes the same bytes to every file named.

## Usage

```text
tee FILE...
```

## Good to know

It always replaces the files: `-a` is accepted but does not append. It reads all of its input, up to 1 MiB, before writing anything, so it does not suit a long-running pipe.

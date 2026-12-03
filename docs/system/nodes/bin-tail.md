---
kernel: elara.bin.tail
title: tail
group: commands
status: working
summary: Prints the last lines or bytes of files, or everything from a given line on.
summary_es: Muestra las últimas líneas o bytes de los archivos, o todo a partir de una línea dada.
summary_de: Gibt die letzten Zeilen oder Bytes von Dateien aus, oder alles ab einer bestimmten Zeile.
related: command-model, bin-head, bin-wc
commit: 40117c5d4
---
## What it does

Prints the end of each file. `-n +N` starts at line N instead, so `tail -n +1` prints the whole file.

## Usage

```text
tail [-n N | -n +N] [-c N] [FILE...]
```

## Good to know

There is no `-f`: it cannot follow a growing file. The whole file is loaded first.

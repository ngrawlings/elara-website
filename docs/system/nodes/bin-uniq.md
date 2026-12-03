---
kernel: elara.bin.uniq
title: uniq
group: commands
status: working
summary: Removes or counts repeated neighbouring lines.
summary_es: Elimina o cuenta líneas contiguas repetidas.
summary_de: Entfernt oder zählt aufeinanderfolgende gleiche Zeilen.
related: command-model, bin-sort
commit: 40117c5d4
---
## What it does

Prints the first line of each run of equal lines. `-c` adds the count, `-d` shows only repeated lines and `-u` only single ones.

## Usage

```text
uniq [-c] [-d] [-u] [-i] [-f N] [-s N] [FILE]
```

## Good to know

Only neighbouring lines are compared, so run [[bin-sort]] first. It reads one file or standard input and has no output file argument. `-i` ignores case for A to Z only.

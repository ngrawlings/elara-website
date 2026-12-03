---
kernel: elara.bin.wc
title: wc
group: commands
status: working
summary: Counts lines, words and bytes.
summary_es: Cuenta líneas, palabras y bytes.
summary_de: Zählt Zeilen, Wörter und Bytes.
related: command-model, bin-head, bin-sort
commit: 40117c5d4
---
## What it does

Prints the counts for each file or for standard input, and a total line when there is more than one file. Without options it shows lines, words and bytes.

## Usage

```text
wc [-l] [-w] [-c] [-m] [FILE...]
```

## Good to know

`-m` counts characters rather than bytes, but only when `-c` is not given as well, since the two share a column.

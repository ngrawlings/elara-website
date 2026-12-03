---
kernel: elara.bin.sort
title: sort
group: commands
status: working
summary: Sorts lines of text.
summary_es: Ordena líneas de texto.
summary_de: Sortiert Textzeilen.
related: command-model, bin-uniq, lib-i18n
commit: 40117c5d4
---
## What it does

Reads files or standard input and prints the lines in order. `-k` picks fields, `-t` the separator, `-n` compares numbers of any length. Plain text follows the sorting rules of the system language, from [[lib-i18n]].

## Usage

```text
sort [-r -n -u -f -b -s -c -k F[,F] -t C] [FILE...]
```

## Good to know

`-c` and `-o` are accepted but do nothing. Everything is held in memory.

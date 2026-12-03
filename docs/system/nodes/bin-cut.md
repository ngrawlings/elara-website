---
kernel: elara.bin.cut
title: cut
group: commands
status: working
summary: Prints selected fields or characters of every line.
summary_es: Muestra los campos o caracteres elegidos de cada línea.
summary_de: Gibt ausgewählte Felder oder Zeichen jeder Zeile aus.
related: command-model, bin-tr, bin-sort
commit: 40117c5d4
---
## What it does

Keeps the parts of each line that a list such as `1,3-5` names, from files or from standard input. Fields are separated by a tab unless `-d` names another character.

## Usage

```text
cut -f LIST [-d C] [-s] [FILE...]
cut -c LIST [FILE...]
cut -b LIST [FILE...]
```

## Good to know

Characters and bytes are the same here, so `-c` can split a UTF-8 character. A list holds at most 32 ranges. Very long output is cut off at the output buffer.

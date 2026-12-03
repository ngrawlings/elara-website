---
kernel: elara.bin.tr
title: tr
group: commands
status: working
summary: Replaces, deletes or squeezes characters.
summary_es: Sustituye, elimina o compacta caracteres.
summary_de: Ersetzt, löscht oder verdichtet Zeichen.
related: command-model, bin-cut, bin-sed
commit: 40117c5d4
---
## What it does

Translates characters of standard input from one set to another, deletes them with `-d` or reduces repeats to one with `-s`. Sets take ranges such as `a-z` and classes such as `[:upper:]`.

## Usage

```text
tr [-c] [-d] [-s] SET1 [SET2]
```

## Good to know

It works on bytes, so accented letters cannot be translated. `[:alnum:]` does not include digits and `[:print:]` means punctuation; spell those sets out instead.

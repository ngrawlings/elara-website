---
kernel: elara.bin.head
title: head
group: commands
status: working
summary: Prints the first lines or bytes of files or standard input.
summary_es: Muestra las primeras líneas o bytes de archivos o de la entrada estándar.
summary_de: Gibt die ersten Zeilen oder Bytes von Dateien oder der Standardeingabe aus.
related: command-model, bin-tail, bin-wc
commit: 40117c5d4
---
## What it does

Prints the beginning of each file. Without a file it reads standard input.

## Usage

```text
head [-n N] [-c N] [FILE...]
```

## Good to know

A file that cannot be opened is reported and the others are still printed. The whole file is read before the first line appears, so it saves no time on a very large file.

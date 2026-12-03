---
kernel: elara.bin.seq
title: seq
group: commands
status: working
summary: Prints a sequence of whole numbers.
summary_es: Muestra una secuencia de números enteros.
summary_de: Gibt eine Folge ganzer Zahlen aus.
related: command-model, bin-xargs, bin-sh
commit: 40117c5d4
---
## What it does

Counts from the first number, or 1, to the last, one per line or with a separator of your choice. `-w` pads with zeros to equal width.

## Usage

```text
seq [-s SEP] [-w] [FIRST [INCR]] LAST
```

## Good to know

Whole numbers only. It stops after a million numbers at most, and earlier when its output buffer is full. A negative step counts down.

---
kernel: elara.bin.xargs
title: xargs
group: commands
status: working
summary: Builds command lines from standard input and runs them.
summary_es: Construye líneas de órdenes a partir de la entrada estándar y las ejecuta.
summary_de: Baut aus der Standardeingabe Befehlszeilen und führt sie aus.
related: command-model, bin-find, bin-seq, os-process
commit: 40117c5d4
---
## What it does

Reads words and runs the command with as many of them as fit, over and over until none are left. `-n` limits the words per run, and `-0` reads names separated by zero bytes.

## Usage

```text
xargs [-0] [-n N] [-r] [COMMAND [ARG...]]
```

## Good to know

A run's arguments are at most 255 bytes, so expect many runs. Commands without a slash are taken from `/usr/bin`. `-I` is refused. Without input the command still runs once unless `-r` is given.

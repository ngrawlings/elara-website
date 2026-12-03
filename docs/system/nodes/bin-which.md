---
kernel: elara.bin.which
title: which
group: commands
status: working
summary: Shows where a command is installed.
summary_es: Muestra dónde está instalada una orden.
summary_de: Zeigt, wo ein Befehl installiert ist.
related: command-model, bin-bash
commit: 40117c5d4
---
## What it does

Prints the path of each command it finds, looking in `/usr/bin` and then `/bin`.

## Usage

```text
which NAME...
```

## Good to know

There is no PATH variable; those two directories are all it searches. Builtins of the shell such as `cd` are not found.

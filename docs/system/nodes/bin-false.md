---
kernel: elara.bin.false
title: false
group: commands
status: working
summary: Does nothing and exits with failure.
summary_es: No hace nada y termina con error.
summary_de: Tut nichts und endet mit einem Fehler.
related: command-model, bin-true, bin-sh
commit: 40117c5d4
---
## What it does

Ends at once with exit code 1. It is useful in shell scripts and for testing how a caller handles a failing command.

## Usage

```text
false
```

## Good to know

Arguments are ignored. It is the source of [[bin-true]] with one switch set.

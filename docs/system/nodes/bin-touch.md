---
kernel: elara.bin.touch
title: touch
group: commands
status: working
summary: Creates empty files that do not exist yet.
summary_es: Crea archivos vacíos que aún no existen.
summary_de: Legt leere Dateien an, die es noch nicht gibt.
related: command-model, bin-mkdir, os-filesystem
commit: 40117c5d4
---
## What it does

Creates each named file if it is missing. An existing file is left exactly as it is.

## Usage

```text
touch FILE...
```

## Good to know

Unlike elsewhere it does not change times, so it cannot be used to mark a file as new. There are no options.

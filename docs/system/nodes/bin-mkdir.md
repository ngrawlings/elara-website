---
kernel: elara.bin.mkdir
title: mkdir
group: commands
status: working
summary: Creates directories.
summary_es: Crea directorios.
summary_de: Legt Verzeichnisse an.
related: command-model, bin-rmdir, bin-touch, os-filesystem
commit: 40117c5d4
---
## What it does

Creates each directory. With `-p` it also creates the missing parents and accepts a directory that already exists.

## Usage

```text
mkdir [-p] [-v] [-m MODE] DIR...
```

## Good to know

`-m` takes an octal mode up to 0777; parents made by `-p` get 0755. `-v` is accepted but prints nothing.

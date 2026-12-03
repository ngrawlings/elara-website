---
kernel: elara.bin.rmdir
title: rmdir
group: commands
status: working
summary: Removes empty directories.
summary_es: Elimina directorios vacíos.
summary_de: Entfernt leere Verzeichnisse.
related: command-model, bin-rm, bin-mkdir, os-filesystem
commit: 40117c5d4
---
## What it does

Removes each directory that is empty and refuses anything that is not a directory.

## Usage

```text
rmdir DIR...
```

## Good to know

To delete a directory with its contents use `rm -r`. It shares its source with [[bin-rm]].

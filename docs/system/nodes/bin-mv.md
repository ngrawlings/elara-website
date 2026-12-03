---
kernel: elara.bin.mv
title: mv
group: commands
status: working
summary: Moves or renames files; a directory can be renamed within its parent.
summary_es: Mueve archivos o les cambia el nombre; un directorio puede renombrarse dentro de su directorio padre.
summary_de: Verschiebt Dateien oder benennt sie um; ein Verzeichnis lässt sich innerhalb seines Elternverzeichnisses umbenennen.
related: command-model, bin-cp, os-filesystem
commit: 40117c5d4
---
## What it does

Renames each source to the destination in one filesystem operation. An existing file at the destination is replaced in one step, so nobody sees half of it.

## Usage

```text
mv SOURCE... DEST
```

## Good to know

A directory can get a new name where it is, but moving it to a different parent directory is refused. `mv` shares its source with [[bin-cp]] (`elara-os/epa/app/cli/util/tools/cp.em@util_prepare`).

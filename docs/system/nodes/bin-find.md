---
kernel: elara.bin.find
title: find
group: commands
status: working
summary: Search a directory tree by name, path, regex, type, emptiness or size. No -exec, -delete or -mtime.
summary_es: Busca en un árbol de directorios por nombre, ruta, expresión regular, tipo, vacío o tamaño. Sin -exec, -delete ni -mtime.
summary_de: Einen Verzeichnisbaum nach Name, Pfad, regulärem Ausdruck, Typ, Leere oder Größe durchsuchen. Kein -exec, -delete oder -mtime.
related: command-model
commit: 40117c5d4
---
## What it does

Search a directory tree by name, path, regex, type, emptiness or size. No -exec, -delete or -mtime.

## Usage

```text
find [PATH...] [-name -iname -path -regex -type -empty -size] [-print -prune] [-maxdepth N]
```

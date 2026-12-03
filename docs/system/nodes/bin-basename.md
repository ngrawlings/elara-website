---
kernel: elara.bin.basename
title: basename
group: commands
status: working
summary: Prints the last part of a path, optionally without a suffix.
summary_es: Muestra la última parte de una ruta, opcionalmente sin un sufijo.
summary_de: Gibt den letzten Teil eines Pfads aus, auf Wunsch ohne Endung.
related: command-model, bin-dirname
commit: 40117c5d4
---
## What it does

Strips the directories from a path and, when given, a suffix. It only works on the text: the file need not exist.

## Usage

```text
basename NAME [SUFFIX]
```

## Good to know

Only the first path is handled. The suffix is removed only when something is left: `basename .c .c` prints `.c`. It shares one source file with [[bin-dirname]].

---
kernel: elara.bin.dirname
title: dirname
group: commands
status: working
summary: Prints a path without its last part.
summary_es: Muestra una ruta sin su última parte.
summary_de: Gibt einen Pfad ohne seinen letzten Teil aus.
related: command-model, bin-basename
commit: 40117c5d4
---
## What it does

Removes the last component of every path given and prints what remains, such as `/usr/bin` for `/usr/bin/ls`. It only works on the text: the file need not exist.

## Usage

```text
dirname NAME...
```

## Good to know

Trailing slashes are ignored; the result for `/a` is `/`.

---
kernel: elara.bin.echo
title: echo
group: commands
status: working
summary: Prints its arguments on one line.
summary_es: Muestra sus argumentos en una línea.
summary_de: Gibt seine Argumente in einer Zeile aus.
related: command-model, bin-bash
commit: 40117c5d4
---
## What it does

Writes everything after the command name, followed by a newline. Blanks inside quotes are kept, and the quotes themselves are removed.

## Usage

```text
echo [TEXT...]
```

## Good to know

It has no options such as `-n` or `-e`. The whole command line is limited to 256 bytes. One of the smallest commands that is written without the shared utility framework, so a good first one to read.

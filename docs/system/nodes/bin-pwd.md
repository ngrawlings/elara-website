---
kernel: elara.bin.pwd
title: pwd
group: commands
status: working
summary: Prints the current working directory.
summary_es: Muestra el directorio de trabajo actual.
summary_de: Gibt das aktuelle Arbeitsverzeichnis aus.
related: command-model, bin-bash
commit: 40117c5d4
---
## What it does

Prints the directory the command was started in. The shell puts it in the start message, so `pwd` needs no file access at all.

## Usage

```text
pwd
```

## Good to know

[[bin-bash]] changes directory itself with its builtin `cd`; a separate program could not do that for it.

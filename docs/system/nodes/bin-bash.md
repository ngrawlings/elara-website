---
kernel: elara.bin.bash
title: bash
group: commands
status: working
summary: The interactive shell. Runs simple lines itself and hands pipes, lists, loops and globs to sh. Not GNU bash.
summary_es: La shell interactiva. Ejecuta ella misma las líneas simples y pasa a sh las canalizaciones, listas, bucles y comodines. No es GNU bash.
summary_de: Die interaktive Shell. Führt einfache Zeilen selbst aus und übergibt Pipes, Listen, Schleifen und Globs an sh. Nicht GNU bash.
related: command-model
commit: 40117c5d4
---
## What it does

The interactive shell. Runs simple lines itself and hands pipes, lists, loops and globs to sh. Not GNU bash.

## Usage

```text
cd [dir]
runas <user> <cmd> [args]
debug <path>
```

## Good to know

Builtins: cd, runas and debug.

---
kernel: elara.bin.ps
title: ps
group: commands
status: working
summary: Lists the running processes with their number, owner and program.
summary_es: Lista los procesos en ejecución con su número, propietario y programa.
summary_de: Listet laufende Prozesse mit Nummer, Besitzer und Programm auf.
related: command-model, bin-kill, os-process
commit: 40117c5d4
---
## What it does

Prints one line per process: PID, owner's user id and the path of its executable. The records come from [[os-process]], one request each.

## Usage

```text
ps
```

## Good to know

There are no options, and no processor or memory figures. Processes without a file of their own show `(kernel)`. The list is not a snapshot: a process can end while it is being printed.

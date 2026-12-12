---
kernel: elara.bin.cli_bridge
title: cli_bridge
group: commands
status: working
summary: Runs commands that come from the host machine and returns their output to it.
summary_es: Ejecuta las órdenes que llegan de la máquina anfitriona y le devuelve la salida.
summary_de: Führt Befehle aus, die vom Hostrechner kommen, und schickt ihm die Ausgabe zurück.
related: command-model, host, bin-bash, os-cli-bridge, os-process
commit: 36742b3a8
---
## What it does

The link between the [[host]]'s development console and programs inside Elara OS. A run request from the host starts [[bin-bash]], or the program itself when the line begins with `/`. The bridge then passes input in, and output and the exit code back.

## Usage

```text
(started by the system, not typed)
```

## Good to know

It accepts runs only from the host, recognised by the sender the [[vm]] records. A command line is at most 256 bytes, a direct program path 120.

One run at a time: a run request that arrives while a command is still running is answered at once with exit code 75 (busy, try again later), and the running command keeps the bridge. If the running command's process has vanished without reporting its exit, its run is ended with exit 1 and the new run goes ahead.

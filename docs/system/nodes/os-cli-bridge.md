---
kernel: elara.os.cli_bridge
title: CLI bridge
group: core
status: working
summary: Development tool: lets the host run a command inside the system and read its output.
summary_es: Herramienta de desarrollo: permite al host ejecutar una orden dentro del sistema y leer su salida.
summary_de: Entwicklungswerkzeug: lässt den Host einen Befehl im System ausführen und dessen Ausgabe lesen.
related: host, bin-bash, os-process, command-model
commit: 40117c5d4
---
## What it does

A development tool. With a debug build of the [[host]], a developer can run a shell command in the guest from outside
and read what it prints. Nothing in the system depends on it.

## How it works

The host sends `CliBridgeRunRequest` with the command line. The bridge asks [[os-process]] to launch `/usr/bin/bash`,
starts it with that line, and acts as its terminal: input from the host goes in, output and exit code come back as
`CliBridgeHostEvent`. It is a small, complete example of the launching side of the [[command-model]].

## Good to know

- Each message type is accepted from one sender only.
- The command line is at most 256 bytes, one piece of output 512.

## Where to start

- `elara-os/epa/diagnostics/cli_bridge.e@kernel`: the whole kernel.

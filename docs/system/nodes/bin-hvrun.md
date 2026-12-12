---
kernel: elara.bin.hvrun
title: hvrun
group: commands
status: working
summary: Run a command under the hypervisor, or as the main kernel of an isolated group (root).
summary_es: Ejecuta un comando bajo el hipervisor, o como kernel principal de un grupo aislado (root).
summary_de: Einen Befehl unter dem Hypervisor ausführen oder als Hauptkernel einer isolierten Gruppe (root).
related: command-model
commit: 36742b3a8
---
## What it does

Run a command under the hypervisor, or as the main kernel of an isolated group (root).

## Usage

```text
hvrun <cmd>
hvrun -g N <cmd>
```

## Good to know

Developer tool.

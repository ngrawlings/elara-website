---
kernel: elara.bin.shutdown
title: shutdown
group: commands
status: working
summary: Powers the machine off.
summary_es: Apaga la máquina.
summary_de: Schaltet die Maschine aus.
related: command-model, bin-reboot, os-shell
commit: 40117c5d4
---
## What it does

Sends the [[os-shell]] the same request as the desktop power button, marked as coming from the command line.

## Usage

```text
shutdown
```

## Good to know

By default root is required, so use `sudo shutdown`. It happens at once: there is no delay, message or cancel option. The progress line only says that the request was sent.

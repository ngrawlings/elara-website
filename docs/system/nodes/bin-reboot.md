---
kernel: elara.bin.reboot
title: reboot
group: commands
status: working
summary: Restarts the machine.
summary_es: Reinicia la máquina.
summary_de: Startet die Maschine neu.
related: command-model, bin-shutdown, os-shell
commit: 40117c5d4
---
## What it does

Asks the [[os-shell]] to restart the system and exits at once. The shell makes the final decision and carries the restart out.

## Usage

```text
reboot
```

## Good to know

By default root is required, so use `sudo reboot`. The rule is a system policy that the shell publishes; when it cannot be read, root is assumed to be needed. The desktop power menu follows its own rule.

---
kernel: elara.bin.reboot
title: reboot
group: commands
status: working
summary: Restarts the machine.
summary_es: Reinicia la máquina.
summary_de: Startet die Maschine neu.
related: command-model, bin-shutdown, os-shell, service-privileged
commit: 36742b3a8
---
## What it does

Restarts the system. Root sends the request straight to the [[os-shell]], which makes the final decision and carries the restart out. Any other user asks the privileged operations service ([[service-privileged]]), whose policy decides; on its yes the service sends the same request to the shell.

## Usage

```text
reboot
```

## Good to know

The service's default policy lets anyone reboot, so plain `reboot` works without `sudo`; a machine can restrict this in `/etc/elara/privileged-ops`, and then the command prints that it is not allowed for this user. When the service is not running, or answers anything but yes or no (for example busy), the command falls back to the direct request, which by default needs root (a system policy the shell publishes; when it cannot be read, root is assumed to be needed). The desktop power menu follows its own rule.

---
kernel: elara.bin.shutdown
title: shutdown
group: commands
status: working
summary: Powers the machine off.
summary_es: Apaga la máquina.
summary_de: Schaltet die Maschine aus.
related: command-model, bin-reboot, os-shell, service-privileged
commit: 36742b3a8
---
## What it does

Powers the machine off. Root sends the [[os-shell]] the same request as the desktop power button, marked as coming from the command line. Any other user asks the privileged operations service ([[service-privileged]]), whose policy decides; on its yes the service sends that request to the shell.

## Usage

```text
shutdown
```

## Good to know

The service's default policy lets anyone shut down, so plain `shutdown` works without `sudo`; a machine can restrict this in `/etc/elara/privileged-ops`, and then the command prints that it is not allowed for this user. When the service is not running, or answers anything but yes or no (for example busy), the command falls back to the direct request, which by default needs root. It happens at once: there is no delay, message or cancel option. The progress line only says that the request was sent.

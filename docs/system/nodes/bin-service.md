---
kernel: elara.bin.service
title: service
group: commands
status: working
summary: Start, stop or query a system service defined in /etc/services.json.
summary_es: Inicia, detiene o consulta un servicio del sistema definido en /etc/services.json.
summary_de: Einen in /etc/services.json definierten Systemdienst starten, stoppen oder abfragen.
related: command-model
commit: 36742b3a8
---
## What it does

Start, stop or query a system service defined in /etc/services.json.

## Usage

```text
service start|stop|status <name>
```

## Good to know

`stop` ends a service's work but leaves its process running. `start` on such a service asks it to start again, so a stopped service can be restarted without a reboot; one that is already serving answers that it is running.

---
kernel: elara.bin.iptables
title: iptables
group: commands
status: working
summary: Control the packet filter (filter table only). Listing is open to anyone; changing needs root.
summary_es: Controla el filtro de paquetes (solo la tabla filter). Listar está abierto a cualquiera; cambiar requiere root.
summary_de: Den Paketfilter steuern (nur die filter-Tabelle). Auflisten darf jeder; Änderungen brauchen root.
related: command-model
commit: 40117c5d4
---
## What it does

Control the packet filter (filter table only). Listing is open to anyone; changing needs root.

## Usage

```text
iptables -A|-I|-D|-R|-C|-F|-P|-Z|-L|-S [chain] [rule]
iptables -A INPUT -p tcp --dport 22 -j ACCEPT
```

## Good to know

At most 64 rules; rules are lost on reboot.

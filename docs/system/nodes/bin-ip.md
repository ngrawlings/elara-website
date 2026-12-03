---
kernel: elara.bin.ip
title: ip
group: commands
status: working
summary: Shows the network interfaces with their addresses, gateway and state.
summary_es: Muestra las interfaces de red con sus direcciones, puerta de enlace y estado.
summary_de: Zeigt die Netzwerkschnittstellen mit Adressen, Gateway und Zustand.
related: command-model, bin-arp, bin-dhcp, os-network
commit: 40117c5d4
---
## What it does

Prints one block each for the loopback `lo` and for `eth0`, read straight from the interface catalog that [[os-network]] publishes in shared memory. It sends the network service no message.

## Usage

```text
ip
```

## Good to know

It takes no subcommands such as `addr` or `route`. Before the network has published anything it prints defaults, with `eth0` unconfigured, and still exits with 0.

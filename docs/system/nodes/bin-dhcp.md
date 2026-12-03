---
kernel: elara.bin.dhcp
title: dhcp
group: commands
status: working
summary: Asks for a new DHCP lease on eth0 and prints the result.
summary_es: Pide una nueva concesión DHCP en eth0 y muestra el resultado.
summary_de: Fordert eine neue DHCP-Lease für eth0 an und zeigt das Ergebnis.
related: command-model, bin-ip, os-network, service-network-manager
commit: 40117c5d4
---
## What it does

Sends [[os-network]] a refresh request, waits for the answer and prints the address, prefix length, gateway and MTU.

## Usage

```text
dhcp
```

## Good to know

A missing interface and a timeout each have their own message; every other failure is reported in general terms. It always works on `eth0`.

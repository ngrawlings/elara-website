---
kernel: elara.bin.arp
title: arp
group: commands
status: working
summary: Prints the table of known neighbours on the local network, or resolves one address.
summary_es: Muestra la tabla de vecinos conocidos de la red local, o resuelve una dirección.
summary_de: Zeigt die Tabelle bekannter Nachbarn im lokalen Netz oder löst eine einzelne Adresse auf.
related: command-model, bin-ip, bin-icmp, os-network
commit: 36742b3a8
---
## What it does

Without an argument it asks [[os-network]] for the ARP table and prints each IPv4 address, its MAC address and its state: resolved, pending or unresolved. With an address it asks for that one to be resolved.

## Usage

```text
arp [a.b.c.d]
```

## Good to know

Records are fetched one by one, so a table that changes during the walk may print slightly out of date. An address must have exactly four numbers of 0 to 255.

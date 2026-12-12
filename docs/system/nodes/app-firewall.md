---
kernel: elara.app.firewall
title: Firewall
group: apps
status: working
summary: The window for the packet filter in the network kernel: shows rules and counters, and sends changes when it runs as administrator.
summary_es: La ventana del filtro de paquetes del núcleo de red: muestra reglas y contadores, y envía cambios cuando se ejecuta como administrador.
summary_de: Das Fenster zum Paketfilter im Netzwerk-Kernel: Es zeigt Regeln und Zähler und schickt Änderungen, wenn es als Administrator läuft.
related: app-model, os-network, bin-iptables, app-gsudo, lib-ui
app: firewall
commit: 36742b3a8
---
## What it does

Displays the filter table and edits it. The filter itself is inside [[os-network]]; closing this window changes nothing.

## How it works

A form app (see [[app-model]]). The network kernel publishes the rule table and packet counters as read-only shared records. Once a second a timer from [[os-io-chipset-timer]] makes the app compare them with what it last drew, and redraw if they moved.

Every change is a `FirewallRequest` with one operation. The network kernel checks that the sender's process belongs to root, validates the rule again and answers with `FirewallResult`. The app waits for that answer and then shows the published table, never its own guess.

**Unlock** launches [[app-gsudo]] with this app's path. After the password is accepted, a second instance starts as root and the first closes. The buttons are only offered in the root instance, but the real decision stays with the kernel.

## Talk to it

Programs should send `FirewallRequest` to [[os-network]] directly, or run [[bin-iptables]], which uses the same messages and the same table.

## Good to know

- Counters are matched to rules by rule id, because positions shift when rules are added or removed.
- Moving a rule is a delete followed by an insert, so its counters start again from zero.
- INPUT counts come from two records, one for the network card and one for loopback, added together.
- The table holds 64 rules and is empty after a reboot.

## Where to start

- `elara-os/epa/app/firewall/entry.e@kernel`: the app.
- `elara-os/epa/io/stream/network/firewall_protocol.em@firewall_r_id`: the rule format and messages.
- `elara-os/FIREWALL.md`: how the filter decides.

---
kernel: elara.bin.tcpc
title: tcpc
group: commands
status: working
summary: Open a TCP connection, directly or through a named Elara Tunnels client tunnel, send a message and print the reply.
summary_es: Abre una conexión TCP, directamente o a través de un túnel de cliente de Elara Tunnels con nombre, envía un mensaje e imprime la respuesta.
summary_de: Eine TCP-Verbindung öffnen, direkt oder über einen benannten Client-Tunnel von Elara Tunnels, eine Nachricht senden und die Antwort ausgeben.
related: command-model
commit: 36742b3a8
---
## What it does

Open a TCP connection, directly or through a named Elara Tunnels client tunnel, send a message and print the reply.

## Usage

```text
tcpc [--tunnel NAME] HOST PORT [MESSAGE]
tcpc --tunnels
```

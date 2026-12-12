---
kernel: elara.bin.ssh
title: ssh
group: commands
status: working
summary: An Ed25519 SSH client that runs one remote command.
summary_es: Un cliente SSH con Ed25519 que ejecuta un comando remoto.
summary_de: Ein Ed25519-SSH-Client, der einen entfernten Befehl ausführt.
related: command-model
commit: 36742b3a8
---
## What it does

An Ed25519 SSH client that runs one remote command.

## Usage

```text
ssh [-i KEYFILE] [-p PORT] [-k] [user@]host COMMAND
```

## Good to know

A COMMAND is required; an interactive login from the client is not shown.

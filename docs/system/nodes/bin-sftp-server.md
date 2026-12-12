---
kernel: elara.bin.sftp_server
title: sftp_server
group: commands
status: working
summary: Serves file transfers for scp and sftp over an SSH connection.
summary_es: Atiende las transferencias de archivos de scp y sftp por una conexión SSH.
summary_de: Bedient Dateiübertragungen von scp und sftp über eine SSH-Verbindung.
related: command-model, service-sshd, lib-ssh, os-filesystem
commit: 36742b3a8
---
## What it does

The far end of `scp` and `sftp`. [[service-sshd]] starts it when a client asks for the file transfer subsystem. It speaks SFTP version 3 on standard input and output, with the rights of the signed-in user.

## Usage

```text
(started by the SSH server, not typed)
```

## Good to know

One open file at a time; a second open replaces the first. Files are limited to 4 GiB, names to 64 bytes and paths to 120. Changing modes or times is refused.

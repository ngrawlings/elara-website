---
kernel: elara.service.sshd
title: SSH server
group: services
status: working
summary: An SSH server with a login shell, single commands and SFTP, one connection at a time.
summary_es: Un servidor SSH con shell interactiva, órdenes sueltas y SFTP; una conexión a la vez.
summary_de: Ein SSH-Server mit Login-Shell, Einzelbefehlen und SFTP, für eine Verbindung zur selben Zeit.
related: lib-ssh, bin-ssh, bin-sftp-server, os-shell, tunnels-service
commit: 36742b3a8
---
## What it does

It lets a standard SSH client log in to Elara OS, open a shell, run one command or copy files. The protocol and its cryptography are written in E, in [[lib-ssh]] and [[lib-crypto]].

## How it works

**Start.** The service reads `/etc/ssh/sshd.json`, then the host key, then the authorized key, then asks [[os-tcp]] to listen. It reports "started" when the listen succeeds. A missing configuration means defaults; a missing or unreadable host key stops the start.

**A connection.** After the version lines come the P-256 key exchange and encrypted packets (AES-128-CTR with HMAC-SHA256). A password is checked by [[os-user]]; a key login needs a signature from the authorized Ed25519 key.

**A session.** For a shell or a command, sshd asks [[os-shell]] for a session running as that user, identified by an id and a token. For SFTP it launches [[bin-sftp-server]] as that user. From then on it only passes bytes: input to the child, output back into the encrypted channel. Error output stays separate unless the client asked for a terminal.

## Talk to it

From outside, use any OpenSSH client (`ssh`, `sftp`, `scp`). Inside the system there is nothing to call except start and stop, which are taken from its launcher or root: `sudo service start sshd`. Its state is in `elara.service.sshd.status`.

`/etc/ssh/sshd.json` has three settings: `port` (22), `password_authentication` and `public_key_authentication`.

## Good to know

- It listens on loopback only, like every service. To reach it from another machine, put a tunnel in front of it: see [[tunnels-service]].
- One connection at a time. Up to four more clients wait in line, oldest first, and are taken in turn when the slot frees; only a fifth is refused. A client that reconnects at once goes to the back of the line.
- A client has 30 seconds and three password attempts to log in.
- Key login works for the account `elara` only, with the first Ed25519 line in its `authorized_keys`. The file is read at start, so restart the service after changing it.
- User names and passwords may be 16 bytes long, and a command 256 bytes.
- Environment variables sent by the client are accepted and ignored.
- Stopping the service does not end a running shell session or SFTP child.

## Where to start

- `elara-os/epa/app/service/sshd/entry.e@sshd_service_ingress`: the whole service, in protocol order.
- `elara-os/epa/lib/ssh/`: packets, keys and key exchange, shared with the `ssh` command.
- `elara-os/epa/app/cli/sftp_server/`: the file-transfer half.

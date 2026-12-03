---
library: lib/ssh
title: lib/ssh
group: libraries
status: working
summary: SSH for both ends: the client of ssh and git, and the parts of the server.
summary_es: SSH para ambos extremos: el cliente de ssh y git, y las piezas del servidor.
summary_de: SSH für beide Seiten: der Client von ssh und git und die Bausteine des Servers.
related: bin-ssh, bin-git, service-sshd, lib-crypto
commit: 40117c5d4
---
## What it does

Speaks the SSH 2 protocol over a connection that the caller owns. `elara-os/epa/lib/ssh/ssh_client.em@sshc_begin` is a complete client that runs one command on another machine; [[bin-ssh]] and [[bin-git]] use it. `elara-os/epa/lib/ssh/ssh_server.em@ssh_server_build_kexinit` holds the key exchange, packets and sign-in checks of [[service-sshd]].

## Talk to it

`sshc_new`, then `sshc_set_user`, `sshc_set_command` and `sshc_add_known` for every host key you trust. `sshc_begin` starts. Pass received bytes to `sshc_feed` and send whatever waits in the out buffer (`sshc_out_i`, `sshc_out_len`, `sshc_out_clear`). Input goes in with `sshc_send`; `sshc_exit_status` gives the result.

## Good to know

An unknown host key stops the connection, and `sshc_hostkey_fingerprint` shows it to the user. The client signs in with an Ed25519 key only, not with a password. Each side offers one set of algorithms: P-256 key exchange with AES-128, so a server without them cannot be reached. In `known_hosts`, hashed names and wildcards are skipped. There is no port forwarding.

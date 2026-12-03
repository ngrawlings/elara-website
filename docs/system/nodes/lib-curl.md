---
library: lib/curl
title: lib/curl
group: libraries
status: working
summary: The TLS client: an encrypted connection to a server, driven from a worker’s events.
summary_es: El cliente TLS: una conexión cifrada con un servidor, dirigida desde los eventos de un worker.
summary_de: Der TLS-Client: eine verschlüsselte Verbindung zu einem Server, gesteuert aus den Ereignissen eines Workers.
related: lib-http, lib-crypto, lib-x509, bin-curl
commit: 40117c5d4
---
## What it does

The layer that makes HTTPS possible. Despite the name it is not the [[bin-curl]] command but the TLS client under it. It speaks TLS 1.2 and, when switched on, TLS 1.3, and is used by every program that opens an HTTPS connection.

## Talk to it

Most programs should use `elara-os/epa/lib/http/https_client.em@https_start` in [[lib-http]], which drives this library. Directly, the order is:

1. `curl_client_tls_reset`
2. `curl_client_tls_set_store`, which says which root certificates to accept
3. `curl_client_tls_build_client_hello_record`, sent over TCP
4. `curl_client_tls_receive` for all data that arrives
5. `curl_client_tls_encrypt_application_data` for what you send

## Good to know

Set the trust store after the reset and before the hello, since a reset clears it. The library opens no connection: the caller owns the TCP side through [[os-tcp]]. Only AES-128-GCM with P-256 or RSA is offered, so a server that insists on something else cannot be reached. Encrypted records must be sent in the order they were made.

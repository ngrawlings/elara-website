---
library: lib/x509
title: lib/x509
group: libraries
status: working
summary: Reads certificates and checks that a server’s certificate chain can be trusted.
summary_es: Lee certificados y comprueba que la cadena de certificados de un servidor es de confianza.
summary_de: Liest Zertifikate und prüft, ob der Zertifikatskette eines Servers zu trauen ist.
related: lib-curl, lib-crypto, bin-x509check
commit: 40117c5d4
---
## What it does

The certificate part of HTTPS. [[lib-curl]] hands over the certificates a server sent and gets back whether they lead to a trusted root.

## Talk to it

`x509t_verify_chain_store` checks a chain against the system's root store; `x509t_verify_chain` checks it against keys of your choice, which is how key pinning works. `x509_parse` reads a single certificate, and `base64_pem_decode_ghs` turns PEM text into its binary form.

## Good to know

A chain passes only when the host name matches, every certificate is within its dates, only real authorities signed others, every signature verifies and the end is trusted. Names may have one wildcard as their whole first part. The current time is passed in; see `curl_client_wall_clock_now`. Algorithms it does not know count as failures, never as success. [[bin-x509check]] runs the parser on a file.

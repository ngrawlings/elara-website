---
library: lib/pki
title: lib/pki
group: libraries
status: partial
summary: Certificate requests and the mock developer authority behind elara-cert.
summary_es: Solicitudes de certificado y la autoridad de desarrolladores simulada que usa elara-cert.
summary_de: Zertifikatsanträge und die simulierte Entwickler-Zertifizierungsstelle hinter elara-cert.
related: bin-elara-cert, lib-store, lib-crypto
commit: 40117c5d4
---
## What it does

The formats with which a developer asks for a signing certificate, receives one and has it revoked. [[bin-elara-cert]] is the only program that uses them. Every file is plain `key=value` text with the signature on its last line.

## Talk to it

`dpki_make_request` creates a signing request and `dpki_request_check` verifies one. `dpki_ca_issue` makes a certificate from a request, `dpki_cert_check` reads and checks it, and `dpki_fingerprint_hex` gives its fingerprint. Revocation uses `dpki_make_revreq`, `dpki_revreq_check` and `dpki_crl_line`.

## Good to know

The certificate authority is a mock for development: a certificate issued this way proves nothing about who somebody is, and the command says so on every run. Fields must appear in the documented order. Programs in Elara OS sign these files with Ed25519 only. The verification of signed packages and programs is not here but in [[lib-store]].

## Where to start

- `docs/ELARA_CERTIFICATE_REQUESTS.md`: the file formats.

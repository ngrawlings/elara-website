---
library: lib/crypto
title: lib/crypto
group: libraries
status: working
summary: Hashes, ciphers, signatures and the TLS handshake pieces, written entirely in E.
summary_es: Hashes, cifrados, firmas y las piezas del protocolo de enlace TLS, escritos por completo en E.
summary_de: Hashes, Verschlüsselung, Signaturen und die Bausteine des TLS-Handshakes, komplett in E geschrieben.
related: os-entropy, lib-curl, lib-ssh, lib-x509, lib-store
commit: 36742b3a8
---
## What it does

The cryptographic base of the system. It sits under TLS in [[lib-curl]], SSH in [[lib-ssh]], certificates in [[lib-x509]] and package signatures in [[lib-store]].

## Talk to it

- Hashes: `sha256_hash` for one buffer, `sha256_ctx_init`, `sha256_ctx_update` and `sha256_ctx_finish` for a stream; `hmac_sha256`.
- Encryption: `aes128_gcm_encrypt`, `aes128_gcm_decrypt` and the faster `elara-os/epa/lib/crypto/gcm_fast.em@gcmf_crypt_ghs`.
- Signatures: `ed25519_sign`, `ed25519_verify`, `p256_ecdsa_sign`, `p256f_ecdsa_verify`, `p384_ecdsa_verify`.
- Post-quantum checks: `mld65_verify` and `slh128s_verify`.
- Large data: `th_digest_ghs`, the tree hash that OS signatures are made over.
- Big numbers: `bignum_modexp` and `bignum_modmul`, modular arithmetic on numbers up to 4096 bits (RSA-4096); odd moduli take a fast path, any other modulus a slower one that always works.

## Good to know

Random bytes are not made here: ask [[os-entropy]]. The post-quantum schemes can only verify. SHA-1 exists for Git object names and messages to SHA-256 are limited to 512 MB. There are no hash instructions in the [[vm]], so large amounts of data take noticeable time; `th_digest_ghs_parallel` spreads the work. A server side of TLS 1.3, `elara-os/epa/lib/crypto/tls13_server.em@tls13_srv_client_hello`, is used by [[tunnels-service]].

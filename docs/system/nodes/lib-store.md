---
library: lib/store
title: lib/store
group: libraries
status: working
summary: Signature checks for packages and programs, and the storage formats of the provisioning server.
summary_es: Comprobación de firmas de paquetes y programas, y los formatos de almacenamiento del servidor de aprovisionamiento.
summary_de: Signaturprüfung für Pakete und Programme sowie die Speicherformate des Provisionierungsservers.
related: bin-eos, os-process, service-provisioning, lib-crypto
commit: 40117c5d4
---
## What it does

Two related jobs. The first is trust: is this package or program signed, by whom, and is the certificate valid? [[bin-eos]], [[os-process]], [[service-update]] and the boot code ask that. The second is storage: files named after their own content, and append-only record files, for [[service-provisioning]].

## Talk to it

- `bsig_verify_tar` checks a package, `xsig_check` an executable after `xsig_prepare`, and `bsig_cert_check` a certificate.
- `bi_inspect` lists what a package declares: its id, version, requirements and kernels.
- `bs_begin`, `bs_feed`, `bs_step` and `bs_resume` stream a file into the content store.
- `rf_encode`, `rf_scan` and `rf_find_latest` handle record files.

## Good to know

Like most Elara libraries it performs no input or output: the storage calls return the next step, and the host does it and reports back. A record is at most 488 bytes and is written in one piece, so a torn write is recognised and skipped. The root keys that are accepted are compiled in through `elara-os/epa/lib/store/trust_anchors.em@bsig_real_system_root_public`. Only public keys are involved: signing is done with [[bin-elara-cert]] or on a development machine.

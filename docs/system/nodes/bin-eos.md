---
kernel: elara.bin.eos
title: eos
group: commands
status: working
summary: Install, remove, list, verify and inspect .eos packages; run Elara Script; apply system releases.
summary_es: Instala, elimina, lista, verifica e inspecciona paquetes .eos; ejecuta Elara Script; aplica versiones del sistema.
summary_de: .eos-Pakete installieren, entfernen, auflisten, verifizieren und untersuchen; Elara Script ausführen; System-Releases einspielen.
related: command-model
commit: 40117c5d4
---
## What it does

Install, remove, list, verify and inspect .eos packages; run Elara Script; apply system releases.

## Usage

```text
eos install <file.eos> [--require-signed]
eos uninstall <id>
eos list
eos info <id>
eos verify <id>
eos check <file.eos>
eos run <file.es>
eos system-update <release.eos>
```

## Good to know

Install and uninstall need root. The online repository and developer certificate scheme are partial.

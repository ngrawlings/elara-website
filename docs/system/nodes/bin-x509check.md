---
kernel: elara.bin.x509check
title: x509check
group: commands
status: partial
summary: Developer test that parses one certificate file and prints what it found.
summary_es: Prueba para desarrolladores que analiza un archivo de certificado y muestra lo que ha encontrado.
summary_de: Entwicklertest, der eine Zertifikatsdatei auswertet und das Ergebnis ausgibt.
related: command-model, lib-x509, bin-curl
commit: 36742b3a8
---
## What it does

Reads a PEM certificate, decodes it with [[lib-x509]] and prints a one-line summary. It exists to run the parser on real files in the real system.

## Usage

```text
x509check FILE
```

## Good to know

It only parses: it does not check signatures, dates or trust. Give an absolute path. The file and the decoded certificate are limited to 4096 bytes each.

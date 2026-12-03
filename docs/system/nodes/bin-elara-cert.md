---
kernel: elara.cli.elara_cert
title: elara-cert
group: commands
status: partial
summary: Developer identity and certificate tool for signing apps. Every run states that the PKI is a MOCK.
summary_es: Herramienta de identidad y certificados de desarrollador para firmar apps. En cada ejecución indica que la PKI es un MOCK (simulada).
summary_de: Werkzeug für Entwickleridentität und Zertifikate zum Signieren von Apps. Jeder Aufruf weist darauf hin, dass die PKI ein MOCK ist.
related: command-model
commit: 40117c5d4
---
## What it does

Developer identity and certificate tool for signing apps. Every run states that the PKI is a MOCK.

## Usage

```text
elara-cert status
elara-cert create --name NAME
elara-cert request --name NAME
elara-cert install CERT
```

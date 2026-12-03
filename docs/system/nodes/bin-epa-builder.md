---
kernel: elara.bin.epa-builder
title: epa-builder
group: commands
status: partial
summary: Builds a whole E project inside Elara OS from its epa_config.json.
summary_es: Compila un proyecto completo de E dentro de Elara OS a partir de su epa_config.json.
summary_de: Baut innerhalb von Elara OS ein ganzes E-Projekt aus seiner epa_config.json.
related: command-model, native-compiler, bin-e2epabin, app-ide
commit: 40117c5d4
---
## What it does

Reads `epa_config.json`, works out the order of the targets and builds each one. It runs the [[bin-e2epabin]] code inside its own process, because the real command lines are longer than a program can be given.

## Usage

```text
epa-builder --project DIR --e2epabin /usr/bin/e2epabin [--target NAME...]
```

## Good to know

A developer preview. It rebuilds everything each time: it cannot yet tell which targets are up to date.

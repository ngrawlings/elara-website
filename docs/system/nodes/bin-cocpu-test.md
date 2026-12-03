---
kernel: elara.bin.cocpu-test
title: cocpu-test
group: commands
status: partial
summary: Developer test that sends small calculations to a chain of two co-processors.
summary_es: Prueba para desarrolladores que envía pequeños cálculos a una cadena de dos coprocesadores.
summary_de: Entwicklertest, der kleine Rechnungen an eine Kette aus zwei Koprozessoren schickt.
related: command-model, vm
commit: 40117c5d4
---
## What it does

Waits for a co-processor link, installs a small calculator kernel on both nodes of the chain, sends each one a sum and checks the answers.

## Usage

```text
cocpu-test
```

## Good to know

Today it fails when started as a command: the [[vm]] allows the co-processor instructions only to kernels of the system image. It also needs a co-processor to be connected.

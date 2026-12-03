---
kernel: elara.bin.ljson_test
title: ljson_test
group: commands
status: partial
summary: Developer test of the large-JSON library, run inside the real system.
summary_es: Prueba para desarrolladores de la biblioteca de JSON grande, ejecutada en el sistema real.
summary_de: Entwicklertest der Bibliothek für sehr große JSON-Dateien, ausgeführt im echten System.
related: command-model, lib-ljson
commit: 40117c5d4
---
## What it does

Runs the checks of [[lib-ljson]] as an ordinary program, with generated input instead of files, and prints the result on standard output.

## Usage

```text
ljson-test
ljson-test COUNT
```

## Good to know

With a number it makes a document of that many elements and scans it, as a speed test. The command is spelled with a dash, the kernel id with an underscore.

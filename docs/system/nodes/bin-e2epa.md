---
kernel: elara.bin.e2epa
title: e2epa
group: commands
status: partial
summary: The E compiler inside Elara OS: turns one E source file into EPA assembly.
summary_es: El compilador de E dentro de Elara OS: convierte un archivo fuente de E en ensamblador EPA.
summary_de: Der E-Compiler innerhalb von Elara OS: übersetzt eine E-Quelldatei in EPA-Assembler.
related: command-model, native-compiler, e-compiler, bin-e2epabin
commit: 40117c5d4
---
## What it does

Compiles one `.e` file, with the files it includes, to EPA assembly text. All the compiling is done by [[native-compiler]]; this program only serves its file requests.

## Usage

```text
e2epa [-O0|-O1|-O2] INPUT.e OUTPUT.epaasm
```

## Good to know

A developer preview. Ctrl-C takes effect between compile stages, not inside one. Writing over an output file from an earlier run can fail.

## Where to start

- `elara-os/epa/app/cli/e2epa/README.md`: the events of a run and the known gaps.

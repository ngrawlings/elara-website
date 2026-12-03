---
kernel: elara.bin.e2epabin
title: e2epabin
group: commands
status: partial
summary: Compiles E kernels inside Elara OS and packs them into a signed executable.
summary_es: Compila núcleos de E dentro de Elara OS y los empaqueta en un ejecutable firmado.
summary_de: Übersetzt E-Kernel innerhalb von Elara OS und packt sie in eine signierte ausführbare Datei.
related: command-model, native-compiler, bin-e2epa, bin-epa-builder
commit: 40117c5d4
---
## What it does

Compiles one or more kernels, assembles them and writes an `.epa.bin` executable. Given a project's `entry.e`, it also picks up the other `.e` files in that directory.

## Usage

```text
e2epabin [-O0|-O1|-O2] [--out FILE] [--ref FILE...] ROOT.e CHILD.e...
```

## Good to know

A developer preview. It needs the developer files: the include tree, the signing keys and the reference image of the common kernels. A command line is limited to 256 bytes, so larger builds go through [[bin-epa-builder]].

---
kernel: elara.bin.elara-nn
title: elara-nn
group: commands
status: partial
summary: Checks the files of an installed neural-network model; it does not run the model.
summary_es: Comprueba los archivos de un modelo de red neuronal instalado; no ejecuta el modelo.
summary_de: Prüft die Dateien eines installierten neuronalen Netzes; das Modell selbst wird nicht ausgeführt.
related: command-model, std-nn
commit: 36742b3a8
---
## What it does

`status` opens the model's files and prints their sizes. `smoke` reads one page of the weights through the checkpoint reader of [[std-nn]] and compares its checksum with a known value.

## Usage

```text
elara-nn [status | smoke | infer-smoke | help]
```

## Good to know

`infer-smoke` says itself that no model is run. The command looks for one fixed Phi-3 checkpoint, whose weights are not part of the system, so it fails without them.

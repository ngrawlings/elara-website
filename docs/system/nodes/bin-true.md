---
kernel: elara.bin.true
title: true
group: commands
status: working
summary: Does nothing and exits with success.
summary_es: No hace nada y termina con éxito.
summary_de: Tut nichts und endet erfolgreich.
related: command-model, bin-false, bin-sh
commit: 40117c5d4
---
## What it does

Ends at once with exit code 0, for shell conditions and loops in [[bin-sh]].

## Usage

```text
true
```

## Good to know

Arguments are ignored. [[bin-false]] is built from the same source file, `elara-os/epa/app/cli/util/tools/true.em@util_prepare`, which makes it the shortest example of the utility framework.

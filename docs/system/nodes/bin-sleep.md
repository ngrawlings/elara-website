---
kernel: elara.bin.sleep
title: sleep
group: commands
status: working
summary: Waits for a given time.
summary_es: Espera el tiempo indicado.
summary_de: Wartet eine angegebene Zeit.
related: command-model, bin-date, os-io-chipset-timer
commit: 40117c5d4
---
## What it does

Waits for the sum of its arguments, in seconds unless a unit follows: `s`, `m`, `h` or `d`. The wait is one timer request to [[os-io-chipset-timer]], so it uses no processor time.

## Usage

```text
sleep NUMBER[smhd]...
```

## Good to know

Fractions work to the millisecond: `sleep 0.5`. An argument that is not a number is an error.

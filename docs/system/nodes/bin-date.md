---
kernel: elara.bin.date
title: date
group: commands
status: working
summary: Prints the current time in UTC, in the default form or one you give.
summary_es: Muestra la hora actual en UTC, en el formato habitual o en el que indiques.
summary_de: Gibt die aktuelle UTC-Zeit aus, im Standardformat oder in einem eigenen.
related: command-model, bin-sleep, os-io-chipset-timer
commit: 40117c5d4
---
## What it does

Reads the system clock and prints it. A format starts with `+` and uses the familiar codes, for example `date +%Y-%m-%d`.

## Usage

```text
date [+FORMAT]
```

## Good to know

The system has no time zones: the time is always UTC, and names of days and months are English. It cannot set the clock. Unknown codes are printed as written.

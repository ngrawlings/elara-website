---
kernel: elara.bin.clear
title: clear
group: commands
status: working
summary: Clears the terminal screen.
summary_es: Limpia la pantalla del terminal.
summary_de: Leert den Terminalbildschirm.
related: command-model, app-terminal
commit: 40117c5d4
---
## What it does

Writes the two control sequences that clear the screen and move the cursor home. The terminal at the other end, for example [[app-terminal]] or an SSH client, does the clearing.

## Usage

```text
clear
```

## Good to know

Arguments are ignored. Redirected to a file, it writes the control sequences into the file.

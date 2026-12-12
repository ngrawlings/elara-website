---
kernel: elara.bin.kill
title: kill
group: commands
status: working
summary: Ends a process, or asks a desktop app to close.
summary_es: Termina un proceso o pide a una aplicación de escritorio que se cierre.
summary_de: Beendet einen Prozess oder bittet eine Desktop-App, sich zu schließen.
related: command-model, bin-ps, os-process, os-shell
commit: 36742b3a8
---
## What it does

`kill PID` has [[os-process]] end the process at once. `kill -TERM PID` asks the [[os-shell]] to close the app's window, so the app can still offer to save.

## Usage

```text
kill <pid>
kill -TERM [--update-notice] <pid>
```

## Good to know

With `-TERM` the answer only means that the app was asked. Watch [[bin-ps]] to see it go. Services and commands have no window and can only be ended. The permission check is made by the authority.

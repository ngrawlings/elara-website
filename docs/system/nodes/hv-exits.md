---
kernel: elara.hv.exits
title: EPA debugger: exit router
group: packages
status: partial
summary: The stop table of the EPA debugger as a kernel of its own, used to test it without the control server.
summary_es: La tabla de paradas del depurador de EPA como núcleo independiente, para probarla sin el servidor de control.
summary_de: Die Haltetabelle des EPA-Debuggers als eigener Kernel, um sie ohne den Kontrollserver zu testen.
related: hv-control, hv-agent, ide-shim, vm
commit: 36742b3a8
---
## What it does

Receives every stop from the process being debugged, numbers it, and later matches the decision to it. In normal use this worker runs inside [[hv-control]]; this kernel wraps the same code for the VM tests.

## How it works

An `HvExit` from an agent becomes a table entry: process, worker, fault number and who reported it. The control server gets an `HvEvent` with the new stop number. An `HvDecideRequest` with that number is turned into `HvDecide` and sent to the agent that reported the stop.

## Good to know

- One process may hold 32 live stops, half of the table.
- Inside the control server, the worker takes stops only from processes the server has admitted.

## Where to start

- `standalone-apps/epadbg/hv/app/exits_worker.em@rx`: the shared worker.
- `standalone-apps/epadbg/tests/h1`: the tests that use this kernel.

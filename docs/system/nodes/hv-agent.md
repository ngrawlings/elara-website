---
kernel: elara.hv.agent
title: EPA debugger: agent
group: packages
status: partial
summary: The small kernel loaded into a program under test. It acts as its fault handler and passes stops to the debugger.
summary_es: El pequeño núcleo que se carga en el programa que se prueba. Hace de manejador de fallos y pasa las paradas al depurador.
summary_de: Der kleine Kernel, der in das untersuchte Programm geladen wird. Er ist dessen Fault-Handler und meldet Haltepunkte an den Debugger.
related: hv-control, ide-shim, hv-exits, os-entry
commit: 36742b3a8
---
## What it does

Gives the debugger a foothold inside a process. It needs no special privilege, because it is simply that process's own fault handler. [[hv-control]] explains how the parts work together.

## How it works

At start it registers with [[os-entry]] as fault handler. With no debugger attached, it recovers every stopped worker at once.

`HvAttach` binds a debugger: the process that launched this one, or another process of the same user. From then on each stop goes out as `HvExit`, and only the bound debugger's `HvDecide` can recover the worker or end the process. The binding ends when the debugger's process does.

## Good to know

- It is the process's only fault handler, so it also receives the stops of every other kernel in the process.
- The agent can extend the time the VM waits for a decision. `HvAttach` says by how much.

## Where to start

- `standalone-apps/epadbg/hv/shim/shim_handler.em@handler`: the worker shared with [[ide-shim]].
- `standalone-apps/epadbg/hv/agent/agent.e@kernel`: the wrapper.

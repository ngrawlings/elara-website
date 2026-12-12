---
kernel: elara.hv.control
title: EPA debugger: control server
group: packages
status: partial
summary: The main program of the EPA debugger: an IDE connects to it, and it launches, stops, resumes and emulates the program under test.
summary_es: El programa principal del depurador de EPA: un IDE se conecta a él, y él lanza, detiene, reanuda y emula el programa que se prueba.
summary_de: Das Hauptprogramm des EPA-Debuggers: Eine IDE verbindet sich damit, und es startet, hält, setzt fort und emuliert das untersuchte Programm.
related: hv-exits, hv-agent, ide-shim, bin-hvrun, os-hypervisor, os-entry, vm
commit: 36742b3a8
---
## What it does

Debugs an Elara program while it runs at full speed as an ordinary process. Control comes back to the debugger only when a worker stops. In the source the project is called `epadbg`.

## How it works

**How the four parts fit together**

| Part | Where it runs | Job |
| --- | --- | --- |
| [[hv-agent]] | inside the program being debugged | its fault handler: reports stops, carries out decisions |
| [[ide-shim]] | inside the program, instead of the agent | the same, and it can also reroute single workers to the debugger |
| `hv-control` | its own process | talks to the IDE, launches the program, keeps track of stops, runs the emulator |
| [[hv-exits]] | a test kernel | the stop-tracking worker of `hv-control` on its own |

The system lets only a process's own fault handler decide what happens to a stopped worker, which is why a part of the debugger has to live inside the program.

**A breakpoint, step by step**

1. The debug build raises a fault at the chosen line. The VM parks that worker and tells the agent.
2. The agent sends `HvExit` to the control server's stop worker, which gives the stop a number and stores it.
3. The control server tells the IDE.
4. The IDE answers "recover" or "terminate". The decision goes back to the same agent as `HvDecide`, and the worker continues.

**Emulation.** For stepping through single instructions, a worker can run inside an EPA interpreter in the control server. Instructions that need the real system are handed to a helper in a copy of the program, and the result is fed back.

**The group.** The server runs as the main process of a hypervisor group, started with [[bin-hvrun]]. Programs under test run in the same group and cannot send to anything outside it. Only the main process can, so it is also the one that talks to the IDE.

## Talk to it

An IDE connects over TCP and exchanges fixed frames of twelve 32-bit words. The first frame must authenticate. The header of `standalone-apps/epadbg/hv/app/control.e@Wire` describes that and lists every command and event.

## Good to know

- One IDE connection at a time; a newly authenticated one replaces the old.
- If a worker that is not being debugged fails, the server adds it to the debug list and starts the program again, so the IDE only sees stops it can explain.
- Stops are for debug builds. Nothing can pause an unmodified program at an arbitrary instruction.
- It is a separate project, not part of the OS image. `PLAN.md` still says there is no code; there is.

## Where to start

- `standalone-apps/epadbg/hv/app/control.e@Wire`: read the header comment first.
- `standalone-apps/epadbg/hv/protocol/hv_protocol.em@HvAttach`: the messages between the parts.
- `standalone-apps/epadbg/tools/epadbg_client.py@Client`: a client to copy from.
- `standalone-apps/epadbg/PLAN.md`: why it is built this way.

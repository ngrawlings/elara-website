---
kernel: elara.ide.shim
title: EPA debugger: IDE shim
group: packages
status: partial
summary: The agent plus a routing table: it lets the debugger decide, worker by worker, what runs natively and what it takes over.
summary_es: El agente más una tabla de rutas: permite al depurador decidir, worker a worker, qué se ejecuta de forma nativa y qué asume él.
summary_de: Der Agent plus eine Routingtabelle: Der Debugger entscheidet damit für jeden Worker, was nativ läuft und was er übernimmt.
related: hv-control, hv-agent, hv-exits, app-ide
commit: 36742b3a8
---
## What it does

Everything [[hv-agent]] does, plus `IdeSetRoute`, which changes how one worker of the program is run. [[hv-control]] explains the whole picture.

## How it works

The first time a worker of a kernel is to be taken over, a tool generates stand-in workers with the same numbers and loads them next to the original. A stand-in looks in the routing table for every message:

- **native**: pass it on to the real worker.
- **emulate**: stop, so the debugger sees the message before the real worker does. Resuming passes it on.
- **vm**: hand it to the emulator in the control server.

The table is a shared record inside the process. Only the bound debugger can change it, through the shim.

## Good to know

- The shim is compiled once. Only the stand-ins are generated for each program.
- Despite the name, it serves the external debugger client. [[app-ide]] has no debug command yet.

## Where to start

- `standalone-apps/epadbg/hv/shim/shim.e@kernel` and `standalone-apps/epadbg/hv/shim/shim_handler.em@handler`: the kernel and its worker.
- `standalone-apps/epadbg/tools/ide_shim.py@gen_asm`: the stand-in generator.

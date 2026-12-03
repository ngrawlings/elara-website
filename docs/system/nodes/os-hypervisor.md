---
kernel: elara.os.hypervisor
title: Hypervisor
group: core
status: partial
summary: Runs a program in an isolated group and answers, on its behalf, the calls the VM will not let it make.
summary_es: Ejecuta un programa en un grupo aislado y responde por él a las llamadas que la VM no le permite hacer.
summary_de: Führt ein Programm in einer isolierten Gruppe aus und beantwortet stellvertretend die Aufrufe, die ihm die VM nicht erlaubt.
related: bin-hvrun, os-process, vm, command-model
commit: 40117c5d4
---
## What it does

A program can be started as the main kernel of a group, a small machine of its own. Inside, it may talk to its own
group and to the system; other groups are out of reach. The hypervisor starts such a guest and decides about everything
it tries that needs more rights than it has. [[bin-hvrun]] is the command for it.

This is a first version: one guest at a time.

## How it works

At start-up the hypervisor tells the [[vm]] that it is the one to ask. From then on, when a guest uses a privileged
instruction or sends a message, the VM stops that worker and delivers an `HvExitRecord` here. The hypervisor answers with
one of four decisions:

- **complete**: do it for the guest. Counting processes and getting their PIDs is answered with the guest's own group
  only. A guest may also handle its own faults.
- **refuse**: any other privileged instruction.
- **deliver**: a message inside the group, or from the group's main process to a system kernel.
- **drop**: any other message. The guest does not fault; the message just goes nowhere.

When the guest asks to end, whoever launched it gets an `HvGuestReport` with the number of calls of each kind.

## Talk to it

Send `HvLaunchRequest` as root, with a group from 1 to 1000 and a path. `HvLaunchResult` says whether it was accepted;
`ProcessPathLaunchResult` follows from [[os-process]]. Then send `HvStartRequest` to give the guest its start message.
`hvrun -g N <command>` does all of this.

## Good to know

- The guest's normal output goes to a process outside its group, so it is dropped. You see the report, not the text.
- Group N always runs as PID 1998 + 2 × N. A second launch while a guest is alive is answered "busy".
- Watch timers free the place if the guest never appears or dies without saying so.
- The `HvFuzz…` messages belong to the system's own test tools.

## Where to start

- `elara-os/epa/registry/hypervisor/hypervisor.e@hv_ingress`: one worker, all the decisions.
- `elara-os/epa/registry/hypervisor/hypervisor_protocol.em@HvLaunchRequest`: the records it exchanges with `hvrun` and the VM.
- `elara-os/PROCESS_MANAGEMENT.md`: the `hvrun` section.

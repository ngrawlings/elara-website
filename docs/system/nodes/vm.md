---
title: EPA virtual machine
title_es: Máquina virtual EPA
title_de: Virtuelle Maschine EPA
group: foundation
status: working
summary: Runs every kernel: private workers, checked memory, messages with a verified sender, access lists and processes.
summary_es: Ejecuta todos los núcleos: workers privados, memoria comprobada, mensajes con remitente verificado, listas de acceso y procesos.
summary_de: Führt jeden Kernel aus: private Worker, geprüfter Speicher, Nachrichten mit gesichertem Absender, Zugriffslisten und Prozesse.
related: host, e-compiler, std-common, os-process, os-entry
commit: 36742b3a8
source: libElaraParallelAssembly/src
---
## What it does

EPA (Elara Parallel Assembly) is the instruction set that all Elara software is compiled to. The virtual machine executes it. It is a C library inside the [[host]] process, an interpreter that runs on an ordinary processor.

It also enforces the rules. A program cannot name another program's memory and has no system calls. It can only send messages, and the machine decides whether they arrive.

## How it works

**Workers, kernels, processes.** A worker handles one message at a time and owns its state. A kernel is one loaded program of up to 256 workers. A process is one or more kernels with an owner and a number. The system kernels are process 0, shared libraries process 1, and ordinary programs get numbers from 4000.

**Scheduling.** All workers share a fixed pool of threads. A runnable worker gets a limited turn, bounded both in instructions and in time (about 10 ms), and goes back in line; one kernel can occupy at most about half the pool. Video comes first, then disk work. A parallel task launched by a kernel has a work limit of its own, and while it runs, the kernel's other workers that want to change its buffers wait their turn instead of holding a thread.

**Memory.**

- Local memory belongs to one worker, and its scratch contents do not outlive a message. `static` variables do.
- GHS holds a kernel's larger buffers. A buffer is named by an index and a generation, has exactly one owning worker, and can be handed over without copying.
- GSM holds named records for the whole machine, such as the current locale. Each record says who may read and write it.

**Messages.** A message is copied into the receiving worker's mailbox. The machine stamps it with the sender's process, kernel, worker and owner, which the sender cannot alter, and the stamp stays right even when the sender's process has ended before the message arrives. The receiving kernel's access list says who may reach which worker. A send that is not allowed is a fault in the sender.

**Addressing.** A send names the target kernel and also the process it must run in: a system kernel, the sender's own process, or a given process number. The machine delivers only when the kernel it finds really runs there; otherwise the send is refused as a fault in the sender and logged as suspicious. A send that names no process reaches only system kernels and shared libraries, and a program can never take over the identity of a system kernel, even while that kernel is restarting.

**Faults.** An illegal operation or a message with invalid fields stops only the worker concerned. The process's fault handler then chooses to recover or to end the process. Without a handler, most faults end it.

## Talk to it

You meet the machine through the E language: `far_signal` sends (`far_signal_by_uid_pid` when you hold a kernel's live identity and its process), `acl` blocks declare who may call, and [[std-common]] wraps the rest. `ingress_source_process_id()` says who really sent a message. Never trust a process number inside a message.

## Good to know

- Mailboxes are bounded. Sending to a full one waits briefly and then faults, unless the sender chose to try or to drop.
- A kernel name alone is not an identity: any program can declare any name inside its own process. Sends to system kernels cannot be caught that way, but services still check the stamped process of whoever calls them.
- There are no processor or memory quotas.

## Where to start

- The Architecture section of this site: execution, memory and messaging.
- `docs/ELARA_OS_PROCESS_MODEL.md`: process numbers, owners and start-up.
- `docs/ELARA_OS_APP_FAULT_HANDLING.md`: what happens after a fault.

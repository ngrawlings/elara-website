# Document 1: EPA Security Architecture Analysis

Status: **DRAFT for review.** Prepared 2026-11-21. Companion to Document 2 (claim-by-claim evidence); claim IDs such as **[C4]** point there.

**Terms.** EPA is the *Elara Parallel Assembly*, the instruction set that Elara's language, E, compiles to. The *EPA VM* is the software virtual machine that executes it today. Paths are relative to `/home/nyhl/workspace/elara.cpp`; `LEPA` is `libElaraParallelAssembly`, `OS` is `elara-os`. Line numbers are from commit `cc18443eb` (2026-11-20).

**Scope and method.** Four independent investigations read the VM's C source, its tests and its design documents, and one of them ran the test suites. Where a document and the code disagree, this analysis follows the code, and Document 2 lists the disagreements. Nothing here assumes planned silicon features exist in the VM.

---

## 1. The thesis

Conventional security starts from a shared machine and adds protection. Programs live in one system, and walls (address spaces, privilege levels, permissions) are built to keep them apart. The walls are necessary, and mature, and also the place where decades of vulnerabilities have lived: a wall is a thing that can have a hole.

EPA starts from the opposite premise. **Nothing is shared by default.** An executing program has its own registers, its own local memory and its own call stack, and the instruction set contains no operation that can name any of those belonging to anyone else. Cooperation is something a program must be given, through a small number of mediated channels, rather than something it has to be prevented from abusing.

So the isolation argument is not "we check every access well". It is "there is no access to check, until a channel is deliberately opened, and each channel is narrow". That is the sense in which security is meant to be part of the foundation.

The honest qualifier belongs in the first section, not the last: *today these guarantees are enforced by the VM's own C code, which is trusted. They are designed so that a program cannot reach another; they are tested heavily; they are not proven; and they are not yet in silicon.*

## 2. The execution model

The VM has four nested ideas.

- **Worker.** One execution context, a compiled entry point of a program. It owns four registers, a 32,768-word locals array, a byte arena and a **hidden call stack** of 1,024 frames that no instruction can address. Up to 256 workers exist per kernel. [C1, C16]
- **Kernel.** One loaded program image: a set of workers, a handle table and an optional access list.
- **Process.** A process id grouping kernels. The trusted boot image is PID 0; launched applications get PID 4000 and up. A kernel's runtime identity is a hash of its process id and its compiled name, so two processes can run the same program with different identities. [C18]
- **Scheduler.** A fixed global thread pool runs runnable workers in bounded slices of at most 262,144 instructions. This is fairness, not a quota. [C15]

There are no threads, locks, shared-memory mutation or system calls in the instruction set. The program counter is a (block, offset) pair rather than an address, checked against the block length before every fetch, and no store instruction targets code. (`LEPA/src/epa_instruct_common.c:1733-1763`.)

## 3. Memory isolation

Three layers, each reinforcing the others.

**Private state.** Operands refer to the executing worker's own record by small index. A search of the instruction handlers for host-pointer dereferences of guest values found none. [C1]

**Handles, not addresses.** Shared memory is a heap of byte objects called the *global handle space* (GHS). A program holds a 64-bit **handle**: a slot index plus a generation. Every kernel has its own 65,536-slot table, so a handle minted in one kernel is meaningless in another. Each access checks that the slot exists, is in use, and that its generation matches. Freeing an object clears the slot and **bumps the generation**, so every retained copy of the handle dies. Ranges are checked as `offset <= size` and `len <= size - offset`, so the sum is never computed and cannot wrap. [C2, C3] (`LEPA/src/memory/epa_ghs.c:182-219, 285-317, 513-562`.)

**One owner at a time.** Each object records an owning worker. Raw loads, stores and block moves call `vm_ghs_require_raw_owner` and return `NOT_OWNER` for anyone else, because, in the code's own words, "a valid (idx,gen) handle is not a capability to another worker's object". Free, transfer, resize and pointer-get are checked too. To pass an object on, the program **hands it over**: within a kernel the owner field changes; across kernels the sender's entry is detached (its handle dies) and the receiver adopts the same memory under a new handle. There is no moment at which two parties can both write. [C4] (`LEPA/src/epa_instruct_common.c:1008-1033`, which the author of this document read directly.)

**Zero on allocate.** New objects are `calloc`ed, growth zeroes the new tail, and pool cells are cleared on allocate and release, so a fresh allocation cannot expose a previous tenant's data. Freed memory returns to the host heap un-scrubbed, so the accurate statement is *zero-on-allocate, not scrub-on-free*. [C5]

**What remains inside one program.** The byte arena is bounded by its high-water mark, not per array, so a bug inside a program can corrupt that program's own neighbouring data. Dynamic-pool ordinals carry no generation. Atomic-task dispatch is exempt from the owner check and `G_META` is unchecked. These are listed as limits, not hidden. [C3, C4]

**Deliberate sharing.** For data that must be shared (clocks, status records, video frames), the *global shared memory* (GSM) offers named records with an owner and per-name read, write and create rights, checked on every access. Updates publish by a single pointer swap, so readers see one complete version, and handles are bound to the name, so a deleted record's slot cannot leak into the next. A name with no declared owner or access list is open to its first publisher. (`LEPA/src/epa_kernel_so.c:2964-3050`; `src/memory/epa_gms.c:2636-2658`.)

## 4. Interprocess communication

Programs in different kernels cooperate by **messages**.

- `far_signal` bounds-checks the sender's bytes, copies them, and allocates a *new object in the destination kernel's own table*, owned by the receiving worker. A message is bytes plus a 32-bit tag, with no pointers or handles, so the receiver never holds a reference into the sender. [C6]
- Each worker's queue holds at most 1,024 messages. When it is full, the **sender** waits briefly and then faults; the receiver is not faulted. [C14]
- **Sender identity is written by the VM.** When a message is queued, the VM stores the sender's kernel id, worker, process id and owner id in a separate metadata ring that guest code can read but not write. The OS process authority takes the requester's owner from this stamp "never from the request". [C7] (`LEPA/src/epa_kernel_so.c:3354-3355, 4821-4826`; `vm/epa_worker_state.c:447-479`.)
- **Replies are bound to the question.** A blocking call records the exact (kernel, worker) it asked; only that target can reply, only while the caller waits, and only once. [C10]
- `far_next` forwards an object by *moving* it, as in section 3.

Silicon note: the VHDL model carries per-worker rings and queue-full policy as parity fixtures; the project lists the VM-equivalent copy and reply-target validation as something the silicon service body "must still perform". [C21]

## 5. Security boundaries: privilege and authorization

**Access lists.** A kernel may declare `acl { "sender.kernel" -> worker; }`. On every cross-kernel send, the VM looks up the target and checks the list. A denial records a fault on the **sender**, queues nothing, and the target never learns a message was attempted. Changing a list at run time needs privilege 100. [C8, C9]

Three deliberate or known openings matter for honest description. A kernel with **no** access list accepts every sender. A wildcard entry admits any sender; the investigators counted 161 wildcard route lines in 104 OS source files out of 798 route lines. And static entries match the sender's *self-declared compiled name*, with names unique only per process. The strength of "who is on the list" therefore depends on controls over which programs may launch, which is where code signing sits, and signing is not yet mandatory. [C8, C20]

**Privilege.** Every worker starts at privilege 0. An image can *request* privilege, but the effective value is `min(requested, ceiling)`, and the ceiling is non-zero only for the trusted boot image's kernels. Anything launched through process spawn or library import never lands at PID 0, so it runs at 0 whatever it asks for. Spawn, kill, enumeration, access-list administration, boot staging and video mode require 100, and the check runs before the operand is touched. A process's owner identity is inherited from its spawner; a non-root actor can only raise the numeric owner id (lower its rank), never promote. [C11] (`LEPA/src/epa_kernel_so.c:3930-3975, 4286-4340, 8141-8209`.)

This guarantee is young. Until 2026-10-18, an image could declare its own privilege; the project found it, fixed it and recorded it in the VM changelog (`src/opcodes/VM_FEATURE_CHANGELOG.md:475-500`). Privilege is also one numeric threshold rather than per-operation capabilities, and the VM does not scope kill or access-list grants to owned targets; that lives in OS code.

## 6. Fault containment

Every guard failure records a **classified fault**: a code plus a policy (recoverable, resettable, or system-halt). The worker is parked and its message is copied into its own memory, so no host addresses leak. If no handler is registered, a resettable fault **terminates only the faulting process**, and a recoverable one clears itself. If a handler is registered, it must be the registered handler, the decision must carry the current fault's sequence token (so a slow reply cannot clear a newer fault), and a decision deadline of five seconds applies the default, so a worker is never parked indefinitely. Programs blocked on a worker that is rewound are released with a failed reply rather than left hanging. [C12, C13, C14]

What this does **not** establish: the effect of the strictest policy on other processes is untested (the code marks only the faulting kernel faulted, while documents say it "could halt the whole VM"); there are no CPU, memory or disk quotas and no runaway watchdog; and handler recovery on a booted OS is documented as pending live verification.

## 7. Attack surface

Cross-process effects pass through a short, enumerable list of gates: messages, object hand-over, GSM records, process control, the program loader, fault-handler registration, trusted-host ingress (input, network frames, block I/O), video and device control at privilege 100, and the hypervisor-group boundary. The instruction set has 184 opcodes and no system calls. [C18, C22]

The VM is the narrowest gate and the one tested most heavily. Above it, the OS adds its own: authorities for the filesystem, process, user, network and window manager are separate programs, trusted code that any flaw in would be a flaw in the system. The project's own survey (dated 2026-11-02) lists 25 defects across these gates, mostly classes such as reply-type messages trusted by type rather than sender, wildcard routes that depend on per-worker validation, and signing not yet mandatory. Five are marked fixed; the rest were not re-verified in this review. The project's stated discipline, fewer than twelve crossover points probed continuously, is a plan with no running registry or counters found. [C23]

## 8. What the tests demonstrate

| Evidence | Result |
|---|---|
| Sanity fault suite | 391 probe files, 11,098 generated instances, each checked against an exact-fault oracle: 11,083 pass, 15 fail (seed 1) |
| Sanity normal controls | 146 files, 143 pass, 3 fail |
| C unit tests | 228 defined; prebuilt runner 218 pass, 0 fail, including a dynamic-pool differential fuzz against a reference model |
| Security Test Centre | 76 permanent probes, each in a fresh disposable process; host harness 14 of 14 pass, executing 70 denial subtests |
| What the suite found | privilege self-declaration, a handle-table crash, unzeroed shared memory, silent allocation overflow: all fixed |

Reading it honestly: these are *designed-to-fail* tests, so a pass means the specific guard fired on that input. It is operand-boundary fuzzing, not adversarial whole-program fuzzing. The tests run the C interpreter on a host CPU. Live-OS execution of all 76 probes is pending. There is no formal proof, model checking or independent audit. The 18 failures are undiagnosed or stale probes, and the binaries were three days older than the source. [C17]

## 9. How ordinary desktops run on top

An Elara application is an isolated kernel in its own process. It has no system calls and no raw addresses; it reaches the screen, the files and the network only by sending typed messages to the services that own them: the window manager draws a window from widget descriptions the application sends, the filesystem authority checks permissions against the VM-stamped caller, and the network authority sits where every packet already passes, with the firewall inside it. The same structure runs the terminal, file manager, text editor, IDE and browser. The browser's HTML, CSS and JavaScript engines are themselves EPA code, so a web page's script executes inside the browser application's isolation rather than beside it. [C18, C19]

Two honest notes. The browser runs all pages in one process, so a separate-process-per-site model is not claimed. And launch-time code admission is not yet strict: signed images are checked, but unsigned images still run by default and the developer certificate authority is a mock. [C20]

## 10. VM today, silicon tomorrow

| Mechanism | In the VM | Hardware-model evidence | Silicon intent |
|---|---|---|---|
| No syscalls, no raw addresses | Implemented | opcodes executed by the VHDL model (144 of 146 per a generation-21 table) | same |
| Handle generations, per-kernel tables | Implemented | parity fixtures matched in simulation | same |
| Owner check, zero-on-allocate | Implemented | `parity_gown`, `parity_ghslw` closed against the VM | same |
| VM-stamped sender identity | Implemented | strict register comparison; no identity-forgery test found | same |
| Route access lists | Implemented | the hardware's ACL step is an external handshake; **not shown** | unclear |
| Privilege ceiling | Implemented | listed as carried open | pending |
| Secure boot | hash comparison against a TPM-held value, with host-file secrets | VHDL component tests | production secrets and manufacturing flow |
| Resource quotas, watchdog | not defined | n/a | not stated |

The project's status file (2026-11-20) reports that all 18 VM-versus-hardware-model image pairs match in simulation, with one known exception. Only 66 of 305 modules carry a parity grade, and no fabricated chip is documented. So *hardware independence* is a design goal with partial simulation evidence, not a deployed fact. [C21]

## 11. How this differs from conventional isolation

| | Conventional | Elara | What Elara does not claim |
|---|---|---|---|
| Separation | MMU page tables; the CPU enforces; decades of hardening | No address space is shared in the first place; semantic isolation by handles, ownership and private state | It is not claimed to be harder to break than an MMU; the enforcing code is C, not silicon |
| Privilege | CPU mode bit; system calls cross it | A per-worker number, clamped by the loader; authorities are ordinary programs | No hardware mode switch; root-equivalent authorities remain trusted |
| System interface | Hundreds of syscalls | No syscalls; typed messages to services | Messages still have parsing and logic bugs |
| Drivers | In the kernel | Separate programs (filesystem, network, block, USB) | Real device I/O still passes through a trusted C++ host in the VM build |
| Capabilities | Unforgeable tokens (seL4, Capsicum) | Capability-flavoured handles plus identity-based access lists | Not a pure capability system; identity is name-derived |
| Microkernels | A small, ideally verified core | The closest relative: VM as kernel, authorities as servers | The VM core is large (about 9,000 lines for the kernel module alone) and not formally verified |

Fairly stated, the difference is *where the guarantee comes from*. A conventional system tries to constrain a shared space. EPA tries not to create one, and constrains the few channels that are opened.

## 12. Limitations, plainly

1. **Software enforcement.** Everything shares one host process and heap; a memory-safety flaw in the VM's C would bypass the guest-visible isolation. No audit or proof exists.
2. **Open defaults.** No-ACL targets and ownerless shared names are open to everyone; wildcard routes are common in the OS; static lists match on a self-declared name.
3. **Admission is not strict.** Unsigned code runs by default; certificates come from a mock authority.
4. **No quotas.** No CPU, memory or disk limits; no runaway watchdog; slice fairness only.
5. **Untested blast radius** of the strictest fault policy on other processes.
6. **Evidence limits.** Tested, not proven; live-OS runs pending; a handful of tests failing or stale; documents lag the code in both directions.
7. **Silicon.** Parity covers part of the design in simulation; route-ACL enforcement and the privilege ceiling in hardware are not shown.

None of these invalidates the architecture. They define how far the claims can responsibly go, and Document 3's narration is written to stay inside them.

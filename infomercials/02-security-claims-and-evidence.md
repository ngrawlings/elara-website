# Document 2: Security Claims and Evidence

Status: **DRAFT for review.** Prepared 2026-11-21 from four independent code investigations (raw notes in `research/`), plus spot checks by the author.

## How to read this document

- Every claim has an ID (**C1 to C23**). The narration (Document 3) cites these IDs, so a spoken sentence can always be traced to its evidence.
- **Status** uses four levels, and nothing is promoted above what the evidence supports:
  - **Verified in code**: the enforcing source was read, and a named test exercises it.
  - **Verified in code (untested)**: the enforcing source was read; no test pins it.
  - **Documented only**: a design or status document says so; enforcement was not found or not run.
  - **Design intent**: planned, or described for future silicon; not demonstrated.
- **Where** paths are relative to `/home/nyhl/workspace/elara.cpp`. `LEPA` = `libElaraParallelAssembly`, `OS` = `elara-os`, `VH` = `vhdl`. Line numbers are from commit `cc18443eb` (2026-11-20) and will drift.
- **"VM" means the EPA software virtual machine** (a C interpreter). Isolation today is enforced by VM code, not by silicon.
- The investigators read the code and test descriptions. One of them also **ran** the sanity suite, the C unit tests and the Security Test Centre host harness (results in claim C17). Counts are quoted only where measured.

## Summary of the argument

The security argument has one idea and six mechanisms.

**The idea:** nothing is shared by default. A program has no instruction that can name another program's memory, so isolation is a property of the machine's shape, not a wall added around a shared space.

**The mechanisms:** private worker state (C1), handle-based memory with generations (C2, C3), single ownership with zero-filled allocation (C4, C5), copied messages with VM-stamped identity (C6, C7), access lists and privilege that programs cannot grant themselves (C8 to C11), and fault containment with bounded queues (C12 to C16).

**The limit:** this is enforced in software today. The strongest honest summary is: *designed so that programs cannot reach one another, enforced by the VM's guard code, tested extensively by the project, not proven, and not yet in silicon.*

---

## The claims

### C1. Each running worker has private state and the instruction set has no way to name anyone else's.
- **Mechanism:** each worker has its own registers, locals, byte arena and a hidden call stack. Instructions address these only by small indexes into the worker's own record. The program counter is a (block, offset) pair with a bounds check on every fetch; there are no raw pointers.
- **Where:** `LEPA/src/vm/epa_vm.h:62-160`; `epa_worker_state.c:229`; `epa_instruct_common.c:327-340, 1733-1763`.
- **Property:** one worker cannot read or write another's registers, locals or scratch bytes through the instruction set.
- **Demonstrated:** `unittests/sanity/` (391 fault probes, 146 controls); Security Test Centre probes 64, 65.
- **Limits:** VM interpreter; a bug in the interpreter is a bug in the boundary. Workers inside one kernel share that kernel's handle table and are separated there by C4.
- **Status:** Verified in code. **Narration:** sections 2, 3.

### C2. Shared memory is reached only through generation-stamped handles, in a per-kernel table, and stale or forged handles are refused.
- **Mechanism:** a handle is 64 bits (32-bit slot, 32-bit generation). Every access checks slot validity, in-use state and generation; freeing bumps the generation. Each kernel has its own 65,536-slot table, so a handle from one program means nothing in another's.
- **Where:** `LEPA/src/memory/epa_ghs.c:182-219, 285-317`; `epa_kernel_so.c:2652`.
- **Property:** no use-after-free through a retained handle; no cross-kernel handle use.
- **Demonstrated:** probes `gm_g_free_stale_gen`, `gm_g_free_double`, `gm_g_tag_stale_gen`; Centre probes 9-11, 16, 61, 62; `ctests/test_ghs.c`.
- **Limits:** handles are not secrets (ownership, C4, is the gate). The 32-bit generation wraps after about four billion reuses of one slot (not analysed). Dynamic-pool ordinals carry **no** generation.
- **Status:** Verified in code. **Narration:** section 3.

### C3. Every shared-memory read or write is range-checked, including offsets chosen to overflow.
- **Mechanism:** access requires `offset <= size` and `len <= size - offset` as two unsigned comparisons, so `offset + len` is never computed and cannot wrap.
- **Where:** `LEPA/src/memory/epa_ghs.c:513-562`; `epa_instruct_common.c:980-1005`.
- **Demonstrated:** boundary-fuzz templates `gm_gr_mov4_off_fuzz`, `gm_gw_mov4_off_fuzz`, `gm_gb_mov1_off_fuzz`, `gm_ghs_lw_off_fuzz`; Centre probes 1, 2, 6, 7, 13-15.
- **Limits:** a few graphics span cases are listed as not probed. A worker's byte arena is bounded by a high-water mark, not per array, so a bug inside one program can still corrupt that program's own neighbouring data.
- **Status:** Verified in code. **Narration:** section 3.

### C4. A shared object has one owning worker; non-owners are refused, and ownership can be handed over so the giver loses it.
- **Mechanism:** raw reads, writes and block moves call `vm_ghs_require_raw_owner`, returning `NOT_OWNER` unless the owner is the executing worker. Free, transfer, resize and pointer-get are also owner-checked. Between kernels, `far_next` detaches the object from the sender (its handle dies) and the receiver adopts it under a new handle.
- **Where:** `LEPA/src/epa_instruct_common.c:1008-1033` (spot-checked by the author in source), `6589-6780, 7008-7066`; `epa_kernel_hooks.c:1998-2020`; `epa_kernel_so.c:3559-3640`.
- **Demonstrated:** ten `*_not_owner` probes (e.g. `gm_gr_mov4_not_owner`, `gm_ghs_write_block_l_not_owner`), `gm_g_handover_then_touch`, Centre probe 76.
- **Limits:** "owner" is a worker id inside one kernel. Atomic-task dispatch is exempt from the owner check, and `G_META` is unchecked. No Security Test Centre probe covers raw load/store ownership.
- **Status:** Verified in code. **Narration:** section 4.
- **Doc/code note:** several project documents (`ELARA_MEMORY_INTEGRITY.md`, `ELARA_VM_SECURITY_TEST_INVENTORY.md`, Centre probe 12 text) still say this check is absent. The code has it. See the disagreements list below.

### C5. New allocations arrive zero-filled.
- **Mechanism:** the default allocator is `calloc`; custom allocator output is cleared; growing an object zeroes the new tail; dynamic-pool cells are zeroed on allocate and release; scratch arenas are `calloc`ed.
- **Where:** `LEPA/src/memory/epa_ghs.c:38-62, 233-236, 451-469`; `epa_dynamic_pool.c:309-358`; `vm/epa_vm.c:67-92`.
- **Demonstrated:** `normal/gm_g_alloc_reads_zero.epaasm` (it failed on the earlier code), `gm_ghs_resize_zero_tail.e`, `ctests/test_vm_lbytes_zeroed.c`.
- **Limits:** this is **zero-on-allocate, not scrub-on-free**. Freed memory returns to the host heap with its contents. Do not say memory is "wiped between programs". One signal mailbox is `malloc`ed unzeroed; whether stale bytes can reach a recipient was not resolved.
- **Status:** Verified in code. **Narration:** section 4 ("new memory always arrives empty").

### C6. Programs communicate by sending bounded copies, never pointers.
- **Mechanism:** `far_signal` bounds-checks the bytes, copies them, and at delivery allocates a **new object in the destination kernel's own table**, owned by the receiving worker. A message carries only bytes plus a 32-bit tag; no handles or pointers. Each worker's queue holds at most 1,024 messages.
- **Where:** `LEPA/src/epa_kernel_hooks.c:1672-1858`; `epa_kernel_so.c:4774-4843, 5207-5365`; `epa_kernel.h:21`.
- **Demonstrated:** `cs_far_signal_payload_wrap_fuzz`, `cs_blocking_signal_payload_wrap_fuzz`, `cs_far_signal_sized_payload_wrap_fuzz`; positive path `normal/cs_xkernel_far_signal_roundtrip.e`.
- **Limits:** typed-message validation is opt-in per program, so receivers must validate. Signals between workers of the *same* kernel are not ACL-checked (a kernel is one messaging trust domain).
- **Status:** Verified in code. **Narration:** section 5.

### C7. The VM, not the message, records who sent it.
- **Mechanism:** the sender's kernel id, worker, process id and owner id are written by the VM into a separate metadata ring when the message is queued; guest code can only read them.
- **Where:** `LEPA/src/epa_kernel_so.c:3354-3355, 4821-4826, 5355`; `vm/epa_worker_state.c:410-479`; `epa_instruct_common.c:2802-2827`. OS use: `OS/epa/registry/process/process_authority.e:200-250`.
- **Demonstrated:** Centre probe 54 (stamp survives) and 55 (a false identity in the payload cannot replace the real one). Probe text: "This tests transport stamps, not every service's credential validation."
- **Limits:** a service that decides on a message *type* instead of the stamped sender is still exposed; the project's own survey lists such cases. The stamped kernel id is a hash of a program-declared name (see C8). The trusted host can inject messages under its own identity.
- **Status:** Verified in code. **Narration:** section 5.

### C8. A kernel can publish an access list of who may call which of its workers; the VM refuses everyone else at the moment of sending.
- **Mechanism:** `acl { "sender.kernel" -> worker; }`. On a cross-kernel send, the VM looks up the target and checks the list. A denial records a fault on the **sender**, queues nothing, and the target never sees the message.
- **Where:** `LEPA/src/epa_kernel_so.c:1743-1773, 2092-2105, 3108-3275` (enforcement and fault codes at 3186-3228).
- **Demonstrated:** `sanity/fault/cs_xkernel_far_signal_acl_denied.e` (sender must fault, no host address in the message); Centre probes 51 (denied delivery, after a permitted one succeeds) and 63 (grant, use, revoke, then denied).
- **Limits (important):** (1) a kernel with **no** ACL block accepts every sender; (2) a wildcard entry (`"*"`) admits any sender; the investigators measured 161 wildcard route lines in 104 OS source files out of 798 route lines in 127 files; (3) static entries also match the sender's **self-declared compiled name**, and names are unique only per process, so the strength of "who is on the list" depends on controls over which programs may launch (see C20); (4) build flags `EPA_DISABLE_KERNEL_ACL` and `EPA_DISABLE_GSM_ACL` disable enforcement for benchmarks and must never ship.
- **Status:** Verified in code (mechanism). Identity strength is an **open design item**. **Narration:** section 6, worded as "a service *can* publish a guest list".

### C9. Changing the access lists at run time is a privileged act.
- **Mechanism:** the ACL opcode requires worker privilege of at least 100, otherwise records `ACL_PRIVILEGE_DENIED`.
- **Where:** `LEPA/src/epa_instruct_common.c:2704-2725`; `epa_kernel_so.c:3930-3949`; OS: `elara.os.entry` holds the single admin worker.
- **Demonstrated:** Centre probes 26-28; `sys_acl_kind{1,2,3}_unprivileged.epaasm`; positive control `sys_acl_grant_revoke_privileged.epaasm`.
- **Limits:** the VM checks only "privilege 100", not *which* kernels an actor may modify; the ancestor/descendant rule in the authority tree is OS code.
- **Status:** Verified in code. **Narration:** section 6.

### C10. Only the worker actually asked can reply to a blocking call, and each call can be answered once.
- **Mechanism:** the caller records the exact (kernel, worker) it expects; a reply is accepted only from that target and only while the caller is waiting.
- **Where:** `LEPA/src/epa_kernel_so.c:3632-3860`; `epa_kernel_hooks.c:2039-2223`.
- **Demonstrated:** Centre probes 56-58, 74, 75; positive path `cs_xkernel_blocking_call.e`.
- **Limits:** no timeout on a blocked caller in the code read (an availability issue, not a confidentiality one).
- **Status:** Verified in code. **Narration:** not used directly; supports section 5.

### C11. Privilege starts at zero and a program cannot give itself more.
- **Mechanism:** privilege defaults to 0. An image's declared privilege is only a request: effective privilege is `min(declared, ceiling)` and only for a trusted boot-image kernel (PID 0, not hypervised). Anything launched through spawn or library import never lands at PID 0, so it runs at 0. Privileged operations (spawn, kill, enumerate, ACL administration, boot staging, video) need 100. A non-root actor can only *raise* a process's owner number (lower its rank), never promote.
- **Where:** `LEPA/src/epa_kernel_so.c:3930-3975, 4286-4340, 7845-7937, 8141-8209`; `epa_instruct_common.c:710-728`; changelog `src/opcodes/VM_FEATURE_CHANGELOG.md:475-500`.
- **Demonstrated:** 35 sanity probes named `*_unprivileged`, `ctl_entry_privilege_*`; Centre probes 17-36, 59, 60, 73; 16 privileged controls prove the gate admits privilege 100.
- **Limits:** privilege is one threshold (100), not per-operation. **History:** until 2026-10-18 an image could declare itself privileged; that was found, fixed and recorded. The probe runner loads at PID 0 with privilege 0, so it tests the check rather than the PID-0 rule end to end. The trusted boot image and host are assumed correct.
- **Status:** Verified in code. **Narration:** section 7.

### C12. An illegal operation raises a classified fault; the fault is contained to the failing worker or process.
- **Mechanism:** every guard failure records a fault (code and policy) and parks the worker. With no registered handler, a RESETTABLE fault terminates only the faulting process; a RECOVERABLE fault is cleared automatically. Unknown policies escalate to the strictest (fail-closed).
- **Where:** `LEPA/src/vm/epa_worker_state.c:110-205`; `epa_kernel_so.c:628-884`.
- **Demonstrated:** the whole sanity fault suite (each probe requires a specific fault text); Centre probe 65 (a sibling worker survives a resettable fault), host-executed.
- **Limits:** the effect of the strictest policy (HALT_SYSTEM) on **other** processes is **untested**; the code marks only the faulting kernel faulted, while docs say it "could halt the whole VM". Live-OS behaviour (all 76 probes, handler recovery probes 3-5) is documented as pending.
- **Status:** Verified in code; live end-to-end documented only. **Narration:** section 8, worded "by design, the failure stays with the program".

### C13. A fault handler cannot be hijacked, and a silent handler cannot leave a worker parked forever.
- **Mechanism:** the handler must be the registered one, the decision must carry the current fault's sequence token, and a decision deadline (default 5,000 ms) applies the default.
- **Where:** `LEPA/src/epa_kernel_so.c:6054-6180, 6678`.
- **Demonstrated:** probes 29-31, 59-60 (unprivileged registration/takeover denied). The stale-token refusal is verified by reading only.
- **Status:** Verified in code (untested for stale tokens). **Narration:** not used directly.

### C14. A program that floods another's queue harms only itself.
- **Mechanism:** a full queue makes the **sender** wait briefly and then fault; the receiver is not faulted (only trusted-host overflow faults the destination). Programs that were waiting on a rewound worker are released with a failed reply.
- **Where:** `LEPA/src/epa_kernel_so.c:3339-3384, 4803-4816, 5649-5703`.
- **Demonstrated:** Centre probes 66, 76; `signal_full_policy.e`; host harness test for host ingress overflow.
- **Limits:** the bound is a message count, not bytes. There are **no CPU, byte-memory or disk quotas** and no runaway-worker watchdog (the timeout fault code is defined but never raised).
- **Status:** Verified in code. **Narration:** section 8.

### C15. The scheduler gives every worker bounded time slices.
- **Mechanism:** one fixed thread pool; a worker runs at most 262,144 instructions per claim, then is re-queued.
- **Where:** `LEPA/src/epa_sched_global_pool.c:1395-1479`.
- **Limits:** this is **fairness, not a quota**. A looping worker keeps its share indefinitely. Do not claim one app can never slow another.
- **Status:** Verified in code. **Narration:** not claimed.

### C16. Call-stack control data is invisible to the program, and recursion is bounded.
- **Mechanism:** a VM-private stack of 1,024 frames with per-frame canaries; overflow, underflow and corruption fault.
- **Where:** `LEPA/src/vm/epa_vm.h:18-48`; `vm/epa_vm.c:29-380`.
- **Limits:** the canary is a non-cryptographic integrity check against VM bugs, not a secret. Over-deep recursion is a system-halt-class fault for that kernel.
- **Status:** Verified in code. **Narration:** not claimed.

### C17. The VM is tested by a large body of designed-to-fail probes. The tests are evidence, not proof.
- **What was measured** (investigator ran these on 2026-11-21 with prebuilt binaries dated 2026-11-17; see the commands in `research/03-faults-tests-and-limitations.md`):
  - `unittests/sanity/fault`: **391 probe files**, 11,098 generated instances, **11,083 passed, 15 failed** (seed 1).
  - `unittests/sanity/normal`: 146 positive controls, **143 passed, 3 failed**.
  - C unit tests: 228 defined, prebuilt runner **218 PASS, 0 FAIL**, including a dynamic-pool differential fuzz against a reference model.
  - Security Test Centre host harness: **14 of 14 tests passed**, executing 70 denial subtests of the 76 probes (the catalogue has 78 entries including 2 scans; 3 archived).
- **Evidence the method works:** the suite found and fixed real defects (privilege self-declaration, a handle-table out-of-bounds crash, unzeroed shared memory, silent allocation overflow).
- **What it does not establish:** the 18 failures are undiagnosed or stale probes; tests run the VM, not silicon; operand fuzzing is not adversarial whole-program fuzzing; live-OS execution of all 76 probes is pending; there is no formal proof or independent audit.
- **Not to be quoted as "1,270 security tests":** `unittests/tests/` has 1,274 files, but 1,014 are compiler and toolchain tests. The security-relevant set is the figures above.
- **Status:** Verified (counts are measured). **Narration:** section 9 uses "hundreds of probes" only.

### C18. An Elara application is an isolated program with no system calls; it reaches the OS only by messaging services.
- **Mechanism:** each application is a packed image loaded as its own process. Kernel names resolve per process. The instruction set has no syscalls. Services (filesystem, process, network, window manager, user) are separate programs ("authorities") that see the VM-stamped identity of every caller.
- **Where:** `OS/APPLICATION_TYPES.md` lines 15-35; `OS/AUTHORITY_MAP.md`; `LEPA/docs/ELARA_STACK_OVERVIEW.md` section 2; `LEPA/src/epa_kernel_so.c:3108-3215`.
- **Demonstrated:** structure visible in the source tree; Centre probes 69-72 (filesystem permission predicates).
- **Limits:** the authorities are trusted code and part of the trusted base. The project's own survey lists unresolved or unverified defects in several of them (see C23).
- **Status:** Verified in code (structure). **Narration:** section 10.

### C19. The browser, terminal, editor and IDE are ordinary applications; a web page's script runs inside the browser's isolation.
- **Mechanism:** the browser, its HTML/CSS engine and its JavaScript engine (EJS) are written in E and run as an EPA application and library.
- **Where:** `OS/epa/app/browser/entry.e`; `OS/epa/lib/js/`; `OS/BROWSER_JS.md`.
- **Limits:** no per-tab or per-site process separation was found; one browser process hosts all pages. The security *of the browser* is not established; only that it has no native escape hatch outside the VM.
- **Status:** Verified in code (structure only). **Narration:** section 10, worded narrowly.

### C20. Code admission has a signature gate, but it does not yet enforce signing by default.
- **Mechanism:** the process authority verifies developer signatures before launch. Default policy `0` means signed images are checked and **unsigned images still run**. The developer certificate authority is a mock; `eos install` accepts unsigned bundles unless asked not to.
- **Where:** `OS/epa/registry/process/process_exe_sign.em:17-20`; `OS/ELARA_PRIORITY_TASKS.md` item 3.
- **Status:** Implemented, weak defaults. **Narration: not claimed.** Do not say "only signed code runs".

### C21. The same rules are intended to be enforced in Elara silicon.
- **Evidence:** a VHDL hardware model matches the VM on all 18 image pairs in simulation (one known exception, `spawnkill` 2 of 3), per the project's own status file dated 2026-11-20 (not re-run). Only 66 of 305 modules carry a parity grade. Boot-time trust is a hash comparison against a TPM-held value, mirrored in VHDL component tests.
- **Not shown:** route-ACL enforcement in the hardware model; the privilege ceiling in silicon (listed as carried open); any fabricated chip. The kernel lookup router header describes an "ACL-disabled" fast path whose production intent is unclear.
- **Where:** `VH/CURRENT_SILICON_STATUS.md`; `LEPA/docs/PARITY_COMPLETION_PLAN.md`; `LEPA/docs/TPM_NVRAM_BOOT_TRUST.md`.
- **Status:** Documented only / Design intent. **Narration:** section 11, worded as "being designed".

### C22. Hypervised machine groups cannot send across group boundaries.
- **Mechanism:** sends between different groups fault `HV_ISOLATION`.
- **Where:** `LEPA/src/epa_kernel_so.c:3157-3173, 6370-6383`.
- **Limits:** no direct isolation probe was found; only privilege-denial probes. Peripheral; not a headline.
- **Status:** Verified in code (untested). **Narration:** not used.

### C23. A budget of fewer than twelve crossover points, probed continuously, is the intended attack-surface discipline.
- **Evidence:** a plan in `OS/SECURITY_FUZZING.md` lists ten crossover points and a planned 24/7 fuzzing programme and gate registry. No registry, counters or running campaign were found. The plan's own survey (dated 2026-11-02) lists 25 defects, five marked fixed, the rest unverified in this review.
- **Status:** Design intent. **Narration: not claimed.** Do not say "continuously fuzzed", "fewer than twelve entry points" as a measured fact, or "audited".

---

## Claims the narration must not make

1. "Unhackable", "impossible to breach", "provably secure", "immune", or any absolute. The project itself claims statistical confidence, not proof.
2. "Hardware-enforced isolation" as a present fact. The evidence is for the software VM.
3. "One app can never crash or slow another." No quotas or watchdog exist, and the effect of the strictest fault policy on other processes is untested.
4. "Memory is wiped between programs." Allocations are zero-filled; freed memory is not scrubbed.
5. "A caller cannot be impersonated." The VM stamps the sender, but service logic and name-based access lists still matter (C7, C8).
6. "Only signed code runs", "all apps are signed" (C20).
7. "1,270 security tests", "continuously fuzzed", "independently audited or certified" (C17, C23).
8. "All 76 security probes pass on a live system." They pass on the host harness; live runs are pending.
9. "Bug-free." The suite records many fixed bugs, including privilege escapes.
10. Anything about the planned pipeline opcodes (`WAIT_NEXT`, `OUT_GHS`) or tiered event system in `ELARA_WORKER_PIPELINE.md` and `KERNEL_EVENT_SYSTEM.md`: they are design text with no implementation in the VM.

## Where project documents disagree with the code

The code is newer in each case below, and these documents need updating (they are not part of this deliverable).

| Document | Says | Code shows |
|---|---|---|
| `ELARA_MEMORY_INTEGRITY.md`, `ELARA_VM_SECURITY_TEST_INVENTORY.md`, Centre probe 12 | shared-memory loads and stores have no owner check | owner check present (`epa_instruct_common.c:1008-1033`), 10 probes |
| same | allocations not zeroed | zeroed on allocate (`epa_ghs.c:38-62`) |
| same | `L_ALLOC` overflow is silent | faults (`epa_instruct_common.c:7339-7399`); `L_SCOPE_ALLOC` is still silent |
| same | wrapping four-byte local move bypasses bounds | widened to 64-bit; other local opcodes not re-audited |
| `ELARA_OS_PROCESS_MODEL.md` | the process authority checks sudoers | the check is in the `sudo` command; the process authority gates its root-launch worker by a name ACL |
| `ELARA_WORKER_PIPELINE.md`, `KERNEL_EVENT_SYSTEM.md` | `WAIT_NEXT`/`OUT_GHS` pipeline; tiered events | not present in the VM |
| `epadbg/PLAN.md` | worker privilege is self-declared | replaced on 2026-10-18 |
| `SECURITY_FUZZING.md` D20 | the Centre host harness fails | it passed (14 of 14) |
| Centre README | 73 expected-fault cases, 13 checks | 70 executed denial subtests, 14 tests (archived probes skipped) |

## Open questions that need the owner's answer before any related claim is made

1. **HALT_SYSTEM blast radius.** If an application triggers the strictest fault, does anything beyond that kernel stop? (Decides whether "an app cannot take down the system" can ever be said.)
2. **Identity strength of kernel names.** What stops a launched application from declaring a name that a sensitive access list trusts, given signing is not mandatory? (Decides how strongly "only listed programs can call" can be said.)
3. **Default-open access lists.** Is a deny-unless-declared production mode planned? Is every wildcard worker's input validated?
4. **ACL-disabled builds.** Confirm no shipping or demo build sets `EPA_DISABLE_KERNEL_ACL` or `EPA_DISABLE_GSM_ACL`.
5. **Silicon route ACLs.** Does silicon enforce them on the fast far-call path?
6. **Live probe run.** A recorded run of all 76 Security Test Centre probes on a booted Elara OS would let section 9 say more.
7. **The 18 failing sanity instances.** Ten `hv_decide_span_fuzz`, five stale scope probes and three normal-directory probes. Build skew (binaries three days older than the source) may explain some.

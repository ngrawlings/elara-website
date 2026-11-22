# 03 - Fault containment, attack surface, what was tested, and limitations

Scope: the EPA Virtual Machine (the C interpreter, "VM") and Elara OS test tooling. Read-only research on `/home/nyhl/workspace/elara.cpp` (HEAD dated 2026-11-20). Everything here describes the VM today, not silicon; no silicon, FPGA or VHDL result was evaluated. Paths are relative to `libElaraParallelAssembly/` (`LEPA`) unless prefixed `OS/` (= `elara-os/`) or `DOCS/` (= `docs/`).

Terms: a "kernel" is one process's loaded program, with its own handle table and workers. A "worker" is one concurrent routine inside it. GHS is the handle-addressed heap (one table per kernel). GSM is named shared memory between programs. A fault has a policy: RECOVERABLE (continue), RESETTABLE (rewind the worker), HALT_SYSTEM (stop the kernel).

---

## Part A - Fault containment and resource limits

### Claim: When a program does something illegal, the machine raises a classified fault instead of carrying on silently.
- **Mechanism:** Every guard failure records a fault (code plus policy) on the offending worker, which is stopped and marked faulted. The message is copied into the worker's own memory, so no host addresses are exposed. An unrecognised policy value is escalated to HALT_SYSTEM (fail-closed).
- **Where in source:** `LEPA/src/vm/epa_worker_state.c:110-205` (`epa_worker_record_fault`, policy normalisation ~141-145); policy enum `src/vm/epa_worker_state.h:317-321`; codes `:327-356`; privilege denial `src/epa_kernel_so.c:3930-3951`.
- **Property provided:** Fail-stop on violation; no silent continuation after a denied operation.
- **Demonstrated:** `unittests/sanity/fault/` (391 probes, each requires a specific fault text); `OS/tests/security_centre_check.py` (14 tests, all passed on my run). See Part C.
- **Limits / assumptions:** Fault-descriptor placement can fall back to the arena head when the arena is full (`epa_worker_state.c:152-153`), known and unfixed. Divide-by-zero returns 0 and arithmetic wraps silently (`DOCS/ELARA_MEMORY_INTEGRITY.md`, not re-verified). Typed-input `validation{}` is opt-in per worker. VM interpreter only; VHDL parity for the denial behaviour is stated as pending.
- **Status:** verified-in-code

### Claim: A faulting program normally harms only itself; its neighbours keep running.
- **Mechanism:** Faults are per worker. The faulted worker is parked (never scheduled) while everything else continues. With no registered handler, a RESETTABLE fault terminates only the faulting process, and a RECOVERABLE fault is auto-cleared. Termination is deferred to the end of the fault routine so it cannot race the report. A fault from a kernel whose process has already ended is reported and ignored.
- **Where in source:** `LEPA/src/epa_kernel_so.c:628-884` (`epa_kernel_publish_recorded_fault`; no-handler default ~770-800; deferred terminate ~872-883; after-exit guard ~652-668); `DOCS/ELARA_OS_APP_FAULT_HANDLING.md` section 1.
- **Property provided:** Process-level fault containment; one app's crash is not a VM crash.
- **Demonstrated:** Security Test Centre probe 65 (a sibling worker's private state and call count survive a resettable fault in the probe; host-executed). OS live tests `OS/epa/app/system/tests/fault_park_cascade/entry.e` and `fault_park_far_sender/entry.e` need a booted OS; I did not run them. Sanity instances run in child processes so a VM crash is detected.
- **Limits / assumptions:** Probe 65 checks one sibling in one disposable process, host side only. The README says live execution of all 76 probes is pending. HALT_SYSTEM marks the whole faulting kernel faulted permanently; the effect on other processes was not tested (Open questions, item 8). A fixture teardown crash (SIGSEGV) with registered multi-kernel default termination is logged as open (`DOCS/ELARA_VM_SECURITY_TEST_INVENTORY.md`).
- **Status:** verified-in-code (mechanism); documented-only (live OS-wide behaviour)

### Claim: A faulted program can be recovered by its own handler, but the handler cannot be hijacked or left waiting forever.
- **Mechanism:** A process registers one handler for itself; the subject PID comes from the VM-stamped sender, never from the message. A decision is accepted only from the registered handler and only if its `fault_seq` token matches the current fault, so a slow reply cannot clear a newer fault. If the handler is unreachable (mailbox full, retired, or is the faulting worker) the default applies at once. If it is silent past a deadline (default 5000 ms, per-process override), RECOVERABLE clears and RESETTABLE is rewound, not terminated.
- **Where in source:** `LEPA/src/epa_kernel_so.c:6054` (register), `:6109` (`fault_decision_validate_caller_is_handler`), `:6139-6180` (recover decision; stale-token refusal ~6180), `:6678` (deadline sweep), `:728-775` (unreachable and deadline paths); `DOCS/ELARA_OS_APP_FAULT_HANDLING.md` sections 2-4.
- **Property provided:** Controlled recovery, no indefinite parking, resistance to forged or stale decisions.
- **Demonstrated:** Probes 29-31 and 59-60 (unprivileged registration, recovery, termination, listener takeover denied). Probes 3-5 (recover, rewind, deadline) are skipped by the host test and need a live OS run (`security_centre_check.py::test_executed_production_denials`).
- **Limits / assumptions:** The inventory lists "forged mediator requests, stale decisions and handler-unreachable fallback" as pending. The stale-token logic is verified by reading only; no named test pins it. History keeps the last 32 faults (`epa_worker_state.h:212`).
- **Status:** verified-in-code; documented-only for end-to-end recovery

### Claim: Programs blocked on a crashed program are released with an error rather than hanging.
- **Mechanism:** When a worker is rewound after a RESETTABLE fault, every caller blocked in a blocking call on it is woken with a failed reply, and the abandoned message's handle is released.
- **Where in source:** `LEPA/src/epa_kernel_so.c:5649-5703` (`epa_kernel_soft_recover_faulted_worker`; `kernel_fail_waiters_of_worker` at 5686).
- **Property provided:** Availability; no deadlock of callers.
- **Demonstrated:** Probe 4's description (blocked caller released); `fault_park_cascade` live test (not run by me).
- **Limits / assumptions:** Callers must treat a zero reply as "no answer". The OS rule "nothing is silently dropped" (`DOCS/ELARA_OS_NO_SILENT_DROPS.md`) is a coding convention applied branch by branch in OS workers, checked by `OS/tools/os_drop_check.sh`, which needs a booted OS. It is not a VM guarantee.
- **Status:** verified-in-code (VM); documented-only (OS-wide rule)

### Claim: Memory accesses outside an allocation are refused, including offset tricks that wrap around.
- **Mechanism:** GHS objects use a 64-bit handle (32-bit index plus 32-bit generation). Reads and writes check validity, in-use state, generation and span with overflow-safe comparisons. Local byte-arena four-byte moves widen to 64-bit before comparing. Allocating past the local arena now faults instead of returning a silent zero (fixed 2026-10-29).
- **Where in source:** `LEPA/src/memory/epa_ghs.c:130-190` (handle validation); `src/epa_instruct_common.c:1002-1006` (span check), `:3691-3735` (`RLB_MOV4`/`LBR_MOV4`, `(uint64_t)off + 3u`), `:7353, 7378` (`L_ALLOC` fault); `src/opcodes/VM_FEATURE_CHANGELOG.md:244`.
- **Property provided:** Spatial safety within VM heap and arena; temporal safety (use-after-free) via generations.
- **Demonstrated:** Centre probes 1, 2, 6-10, 13-16, 45-50 (write/read past end, wrapping span, stale generation, bad slot, ingress payload end, bulk local spans; each checks a canary). Sanity `lb_*` (138 files) and `gm_*` (48), including boundary templates such as `lb_l_alloc_size_fuzz.epaasm` (edges near 2^31 and 2^32, oracle `FUZZ-FAULT-IF: sz > 64`).
- **Limits / assumptions:** The byte arena is bounded by a high-water mark, not per array, so a bug inside one program can still corrupt its own neighbouring locals (inventory, Known Gaps). Probes 2 and 49-50 explicitly do not exercise unsafe wrapping local word accesses; I did not audit every local-access opcode. GSM stale handles refresh silently; dynamic-pool ordinals carry no generation.
- **Status:** verified-in-code

### Claim: One program cannot read or write another program's memory objects.
- **Mechanism:** Each kernel owns a separate 65,536-entry GHS table. Within a kernel, raw GHS loads and stores check that the object's owner is the calling worker (Atomic-Task views acting for their parent are exempt). Free, transfer, resize and pointer-get also check ownership. A nonzero worker may touch only its own dynamic pool (worker 0 is exempt). New allocations are zero-filled (`calloc`).
- **Where in source:** `LEPA/src/epa_kernel_so.c:2652` (per-kernel `epa_ghs_create(65536...)`); `src/epa_instruct_common.c:1012-1032` (`vm_ghs_require_raw_owner`, `_read_owned`, `_write_owned`; used from `:7068`), `:848-870` (`dyn_target_worker`); `src/memory/epa_ghs.c:53-58, 236`.
- **Property provided:** Cross-process isolation by table separation; worker-level object ownership; no leftover data in fresh allocations.
- **Demonstrated:** Sanity `gm_gr_mov4_not_owner`, `gm_gw_mov4_not_owner`, `gm_gb_mov1_read/write_not_owner`, `gm_ghs_lw_not_owner`, `gm_ghs_read_block_l_not_owner`, `gm_g_xfer_not_owner`, `gm_g_ptr_not_owner` (10 files match `not_owner`); Centre probes 12, 37-44, 64. No Centre probe covers raw load/store ownership (probe 12's text says it does not).
- **Limits / assumptions:** Freed memory returns to the host allocator and is not scrubbed. The table cap is a handle count, not a byte quota. These are properties of software data structures; hardware would have to reproduce them.
- **Status:** verified-in-code (docs call this absent; see Open questions, item 1)

### Claim: Programs launched by a user get no special privileges, whatever they ask for.
- **Mechanism:** A privilege record in an image is only a request. Effective privilege is `min(declared, kernel ceiling)` only for a PID-0, non-hypervised kernel, otherwise 0; guest-issued loads never land at PID 0. Privileged operations (spawn, kill, enumerate, boot staging, library import, ACL admin, fault observation, video, eUCI) require 100 and are checked before resource lookup, so existence cannot mask a denial.
- **Where in source:** `LEPA/src/epa_kernel_so.c:4303-4316`, `:3930`, `:3955` (`epa_kernel_actor_is_real_kernel`); changelog `src/opcodes/VM_FEATURE_CHANGELOG.md:475-500` (2026-10-18, "privilege was self-declared", closed) and `:1268`.
- **Property provided:** Privilege separation; no self-granted privilege.
- **Demonstrated:** 35 sanity probes named `*_unprivileged` (e.g. `sys_process_spawn_unprivileged`, `sys_process_kill_unprivileged`), `ctl_entry_privilege_after_lock`; Centre probes 17-36, 59-60, 73; 16 privileged positive controls proving the gate admits privilege 100.
- **Limits / assumptions:** The runner loads probes at PID 0 with privilege 0, so it tests the check, not the PID-0-versus-guest rule end to end; three Centre probes that needed a guest-granted privilege were archived (`loader_garbage`, `loader_truncated`, `route_revoked`). The history records privilege escapes found and fixed in Oct 2026 (`unittests/sanity/coverage/sys.md`): evidence the tests work, not that none remain.
- **Status:** verified-in-code

### Claim: A program that floods another program's queue hurts only itself.
- **Mechanism:** Each worker's queue holds at most 1,024 messages. On a guest-to-guest send the sender waits up to ~200 ms, then the fault lands on the sender, not the receiver. Senders can opt into non-faulting `try`/`drop` policies. Sends to parked or ended targets are soft-dropped to prevent cascade termination.
- **Where in source:** `LEPA/src/epa_kernel.h:21`; `src/epa_kernel_so.c:3340-3380` (sender wait and fault), `:4803-4815`, `:4884-4894` (receiver faulted only when the source is the trusted host); `DOCS/ELARA_SIGNAL_QUEUE_FULL_AUDIT.md`.
- **Property provided:** Bounded queues; messaging denial-of-service does not propagate to an innocent receiver.
- **Demonstrated:** Probes 66 and 76 (encoded and zero-copy overflow fault only the sender); `unittests/tests/signal_full_policy.e`; `security_centre_check.py::test_direct_host_ingress_still_faults_destination`.
- **Limits / assumptions:** The bound is a message count, not bytes. No per-process memory, CPU, disk or allocation quota exists ("not currently defined"). A full queue to a parked worker silently drops by design. Trusted host ingress overflow faults its destination.
- **Status:** verified-in-code; documented-only for system-wide starvation resistance

### Claim: A runaway loop cannot monopolise the processor pool, and runaway recursion stops at 1,024 frames.
- **Mechanism:** The scheduler runs a claimed worker for at most 262,144 instructions, re-queues it, and caps how many workers of one kernel run at once (4 to 16). Atomic-Task items have an instruction guard of 2^28. A hidden call stack, not addressable by program code, holds 1,024 frames with per-frame canaries; overflow raises `CALL_STACK_CORRUPT` under HALT_SYSTEM.
- **Where in source:** `LEPA/src/epa_sched_global_pool.c:1395-1424, 1449-1460`, `:60-61`; `src/epa_at_cpu_dispatch.c:158-166`; `src/vm/epa_vm.h:18-35`; `src/vm/epa_vm.c:32-52`; `src/epa_instruct_common.c:33-56`.
- **Property provided:** Time-slice fairness (not a quota); bounded stack depth.
- **Demonstrated:** Sanity `cs_call_depth_overflow.epaasm`, `cs_call_locals_stack_overflow.epaasm`, `cs_ret_underflow.epaasm`. No starvation-resistance test found. No Centre probe for call depth (the README declines a desktop test that "could halt the whole VM").
- **Limits / assumptions:** No runaway-worker watchdog: `EPA_FAULT_CODE_TIMEOUT` is defined but I found no raise site. A looping worker keeps its share indefinitely. Over-deep recursion is HALT_SYSTEM, the same class as true corruption, so a hostile app can stop its own kernel permanently. The canary is a non-cryptographic hash of VM state, an integrity check against VM bugs, not a defence against an attacker who can read VM memory.
- **Status:** verified-in-code; design-intent for any watchdog or quota

---

## Part B - Attack surface

### Claim: Guest programs reach each other and the system only through a short, enumerable list of VM interfaces, each with an access check.
- **Mechanism:** Cross-process effects pass through: (1) messages (`far_signal`, `far_next`, blocking call/reply) with per-kernel ACL routes and a VM-stamped sender identity; (2) GHS hand-over (`G_XFER`, `RETURN_GHS`); (3) GSM named memory with owner/read/write/create ACLs; (4) process control (spawn, kill, query, context; privilege 100); (5) the program loader and bundle reader; (6) fault-handler registration and decisions, mediated by `elara.os.entry`; (7) trusted-host ingress (HID, network frames, block I/O); (8) video and eUCI controls (privilege 100); (9) the hypervisor-group boundary (cross-group sends fault `HV_ISOLATION`). The ISA has 184 opcodes (`grep -c '^X(' src/opcodes/epa_opcodes.x`).
- **Where in source:** `LEPA/src/epa_kernel_so.c:2092-2105` (`kernel_acl_allows`), `:3157-3215` (hvgroup then route-ACL check), `:2964` (GSM ACL check); `src/epa_program_loader.c`; coverage map in `DOCS/ELARA_VM_SECURITY_TEST_INVENTORY.md`.
- **Property provided:** Mediation of cross-process effects through named gates.
- **Demonstrated:** Centre probes 51-63 (denied delivery, private GSM read, read-only update, sender identity, reply integrity, route revoke); sanity `cs_far_signal_acl_denied.e`, `cs_xkernel_far_signal_acl_denied.e`, `sys_xkernel_gsm_acl_denied_owner.e`; 16 `*acl*` fault probes.
- **Limits / assumptions:** A kernel with no `acl {}` block accepts every sender, and an ownerless GSM name is open to its first publisher. `LOCAL_BLOCKING_CALL` bypasses the route ACL by design. Build switches `EPA_DISABLE_KERNEL_ACL` and `EPA_DISABLE_GSM_ACL` (`epa_kernel_so.c:3190-3201, 2971`) disable enforcement for benchmarks and must never count as secure builds. Host APIs and debug/RPC tooling are trusted code outside guest ACLs. Correctness of every gate depends on C implementation quality.
- **Status:** verified-in-code

### Claim: Elara OS aims to keep its inter-app crossover points below twelve and to probe each one continuously.
- **Mechanism:** The plan lists 10 "app crossover points" against a budget of 11 (AI agent gate, identity and elevation, message routing, code admission, input delivery, file I/O, network, UI publish, shared state, process lifecycle), each scored 80-100 for impact. Planned: a machine-readable gate registry, build checks rejecting unregistered wildcard routes, 24/7 fuzzing with published coverage numbers.
- **Where in source:** `OS/SECURITY_FUZZING.md` sections 2, 5, 7. Context I measured: 161 wildcard (`"*" ->`) route lines in 104 files, of 798 route lines in 127 files with `acl` blocks (command below).
- **Property provided:** An intended attack-surface budget with continuous testing.
- **Demonstrated:** None found for the budget check or registry (no gate-registry tool in `OS/tools`). Fuzz-shaped tooling exists (`OS/tests/descriptor_fuzz_integration_check.py`, the in-OS descriptor fuzzer as probe 78, `tcp_fuzz`, `isa_fuzz`). The 24/7 programme and published execution counts: not found.
- **Limits / assumptions:** The plan says "continuous fuzzing gives statistical confidence, not proof" and lists 25 survey defects (D1-D25). D21-D25 are marked fixed; the rest are "confirmed" or "suspected" without closing evidence I could verify. Design-level classes: reply-type messages trusted by type rather than sender, wildcard routes depending on per-worker checks, code signing not yet mandatory, local-network and storage-parser hardening incomplete. `isa_fuzz` is conformance, not adversarial (section 6).
- **Status:** design-intent (budget, registry, 24/7); documented-only (defect list)

---

## Part C - What has actually been tested

### Claim: The VM has a large library of designed-to-fail probes with exact expected faults, including boundary-value fuzz templates.
- **Mechanism:** `unittests/sanity/fault` has 391 probes (assembly and E); each declares `// EXPECT: fault <text>`. Value probes are templates: named variables, an edge list, and a `FUZZ-FAULT-IF` oracle in 128-bit arithmetic. The runner generates instances (defaults, each edge, near-edge, random) and checks both sides: fault when the oracle says so, clean completion when not. Each instance runs in its own child process with a timeout.
- **Where in source:** `unittests/sanity/README.md`, `unittests/epa_unit_runner.c`, per-opcode check lists with explicit GAP entries in `unittests/sanity/coverage/*.md`; example `sanity/fault/cs_call_argc_fuzz.epaasm`.
- **Property provided:** Evidence that listed guards fire on boundary inputs and do not fire on valid ones.
- **Demonstrated:** My run (seed 1): 11,098 instances from the fault directory, 11,083 passed, 15 failed. Normal directory: 143 of 146 passed (failed: `cs_signal_full_try_drop.e`, `gm_ghs_lend_chain.e`, `sys_process_spawn_lifecycle.epaasm`). Five failures are in `ctl_loader_gsm_acl_*scope_fuzz`, where the probe says scope 2 is invalid but the 2026-11-13 changelog made 2 the session scope (likely stale expectation); ten are in `sys_vm_state_hv_decide_span_fuzz` (cause unknown). Not diagnosed further.
- **Limits / assumptions:** This is per-instruction operand fuzzing, not coverage-guided mutation of whole programs, and it does not model an adversary chaining operations. Probes run at PID 0 with privilege 0. The coverage notes record that the suite found and fixed real defects (handle-table out-of-bounds crash, unzeroed GHS memory, privilege escapes), which shows the method works and that such bugs existed. I ran prebuilt binaries dated 2026-11-17 against newer sources, so build skew may explain some failures.
- **Status:** verified-in-code; the pass counts are my own measurement

### Claim: The dynamic memory pool allocator was fuzzed against an independent reference model.
- **Mechanism:** `dynamic_fuzz_runner.c` drives a reference model and the real `EpaDynamicPool` through identical random alloc, free, burst and round sequences across many seeds and six configurations, comparing every list head, slot and segment after each operation (differential testing). Defaults: 128 seeds x 200 rounds x up to 80 operations; a ctest variant uses 24 x 80 x 40.
- **Where in source:** `unittests/dynamic_fuzz_runner.c:80-241`, `dynamic_pool_fuzz_model.c`, `ctests/test_dynamic_pool_fuzz.c`.
- **Property provided:** Allocator data-structure correctness (live/free lists, segment growth and shrink).
- **Demonstrated:** `test_dynamic_pool_fuzz_reference_model` passed in my prebuilt `ctest_runner` run. I did not run the standalone runner (not built).
- **Limits / assumptions:** Single-threaded, one pool, valid operations only (releases pick live ids). It does not test ownership, cross-worker access, stale ordinals or any security property; those belong to Centre probes 37-44 and `lb_dyn_*` sanity probes. The model is written by the same team, so it catches divergence, not a shared misunderstanding.
- **Status:** verified-in-code

### Claim: A native Security Test Centre ships 76 permanent probes that attack the VM from inside, each tied to an exact fault.
- **Mechanism:** Each probe runs in a fresh disposable process. PASS requires exactly one retained fault with the expected code, policy, outcome and decision path, an intact canary, a continuation marker and a second ingress that preserves static state. The GUI authenticates the child's PID and request ID. Positive controls prove the privilege gate admits privilege 100 and that valid operations still work, so a denial is not just a broken probe. A deliberate sentinel corruption must fail with its own code (negative control).
- **Where in source:** `OS/epa/app/security_centre/` (`security_tests.json`, `security_probe_actions.em`, `security_boundary_workers.em`, `TEST_DESCRIPTIONS.md`); host harness `OS/tests/security_centre_check.py`; fixtures `OS/tests/fixtures`.
- **Property provided:** Regression evidence for specific guards in 19 probe categories (memory overflow, bounds, GHS lifetime, privilege, fault authority, device control, dynamic pools, ingress, cross-kernel ACL, identity, reply integrity, privilege growth, revocation, memory privacy, fault isolation, resource limits, loader, filesystem ACL) plus 2 scans (validation gaps, descriptor fuzzing).
- **Demonstrated:** `python3 -m unittest elara-os/tests/security_centre_check.py`: 14 tests, all OK in 136 s on my run. The catalog has 78 entries (76 probes, 2 scans), 3 archived; the test executes 70 denial subtests (README says 73; archived ones are skipped).
- **Limits / assumptions:** The host harness uses the single-threaded debug scheduler and host-assembled probes. Live execution of all 76 on a booted OS is "pending" per the README; probes 3-5 are not run by the host test. Nine probes (54-58, 64, 74-75 and similar) are assertion probes with terminal evidence codes, not denial faults. Each description says what it does not prove.
- **Status:** verified-in-code (host-executed); documented-only (live OS)

### Claim: The OS can scan installed apps for input-validation gaps and recall a version when a gap is confirmed.
- **Mechanism:** Types carry an audit range and a validation body; the compiler infers what validation enforces and classes each field `wider`, `narrower` or `unverified`. Production builds refuse any gap. `eos gaps` reports gaps; only the provisioning server's own reproduction confirms one and triggers a signed recall. The descriptor fuzzer injects boundary values into guests.
- **Where in source:** `OS/SECURITY_RECALL.md` sections 1-5; `OS/epa/app/security_centre/security_gap_scan.em`, `security_descriptor_fuzz.em`; `LEPA/e/e_audit.c`.
- **Property provided:** Detects declared-versus-enforced input ranges; supply-chain response path.
- **Demonstrated:** `OS/tests/audit_gap_tooling_check.py`, `descriptor_fuzz_cases_compile_check.py`, `descriptor_fuzz_integration_check.py` exist; I did not run them. No deployed recall found.
- **Limits / assumptions:** It checks consistency between two author-written descriptions; both can be wrong together. Inference reads only literal guards. Needs a provisioning server.
- **Status:** documented-only (recall path); verified-in-code (tooling exists)

---

## Measured test counts (with commands)

My own read-only commands, 2026-11-21. Prebuilt binaries are dated 2026-11-17 (runner, kernel library) and 2026-11-01 (`ctest_runner`); outputs went to a scratch directory.

| What | Result | Command |
|---|---|---|
| Files in `unittests/` | 1,877 (1,306 `.e`, 516 `.epaasm`, 41 `.c`) | `find unittests -type f \| wc -l`, then by extension |
| `unittests/tests/` | 1,274 files; 1,014 start `dev_` (self-hosted compiler, builder, CLI, bundle), 73 `nn_`. Mostly compiler and library conformance, not security | `ls tests \| sed 's/_.*//' \| sort \| uniq -c \| sort -rn` |
| `sanity/fault` | 391 probes (+3 co-kernel helpers); 198 fuzz templates | `ls -p sanity/fault \| grep -v / \| wc -l`; `grep -rl FUZZ-VAR sanity \| wc -l` |
| By prefix | `lb_` 138, `ctl_` 103, `sys_` 62, `gm_` 48, `cs_` 35 | `ls sanity/fault \| sed 's/_.*//' \| sort \| uniq -c` |
| `*_unprivileged` / `*not_owner` / `*acl*` | 35 / 10 / 16 | `ls sanity/fault \| grep -ci <pattern>` |
| `sanity/normal` | 146 positive controls | `ls -p sanity/normal \| grep -v / \| wc -l` |
| Sanity run, fault dir | 11,098 instances, 11,083 pass, 15 fail | `epa_unit_runner build/libepa_kernel.so unittests/sanity/fault 1000000000` with `EPA_UNIT_ISOLATE=1 EPA_UNIT_SCHEDULER=global_pool EPA_UNIT_NO_SELF_CHECKS=1 EPA_UNIT_AUTO_INGRESS=0 EPA_SANITY_FUZZ_SEED=1` |
| Sanity run, normal dir | 143 pass, 3 fail | same runner on `sanity/normal` |
| C unit tests | 228 `CTEST(` in 34 files; prebuilt runner: 218 PASS, 0 FAIL | `grep -h '^CTEST(' unittests/ctests/*.c \| wc -l`; `build/unittests/ctest_runner` |
| Centre catalog | 78 entries = 76 probes + 2 scans; 3 archived; 21 categories | `python3 -I` over `security_tests.json` |
| Host harness | 14 tests OK, 136 s; 70 executed denial subtests | `python3 -m unittest elara-os/tests/security_centre_check.py` |
| Opcodes | 184 | `grep -c '^X(' src/opcodes/epa_opcodes.x` |
| OS wildcard routes | 161 lines, 104 files (of 798 lines, 127 files) | `grep -rhE '^\s*"\*" *->' --include=*.e --include=*.em elara-os/epa` (approximate pattern) |

Not run by me: the `unittests/tests/` main suite, OS live tests needing a boot (`fault_park_cascade`, `gsm_acl`, `os_drop_check.sh`), the standalone `dynamic_fuzz_runner`, and everything on silicon.

## What the tests do not establish

- **Tested, not proven.** Results mean "these inputs produced these faults". No formal proof, model checking or independent audit was found; the inventory calls itself "not a complete vulnerability audit or certification".
- **VM, not silicon.** All tests run the C interpreter on a host CPU. Isolation is enforced by software data structures in host memory. Whether hardware reproduces it depends on parity work the project lists as pending. Planned silicon features must not be assumed.
- **Host trust.** The host OS, the C interpreter (memory-unsafe C that sits beneath every check), RPC and debug bridges, virtual hardware libraries and the compiler are trusted and not covered by guest probes.
- **Boundary inputs, not adversaries.** Operand fuzzing near known edges is not whole-program or coverage-guided fuzzing.
- **Live OS recovery.** Handler-mediated recovery and multi-process isolation are shown at host level, or need a boot; all-76 live runs are pending.
- **No quotas.** CPU, byte allocation, disk, per-process quotas and a watchdog are absent. Starvation by legitimate-looking work is untested.
- **Not exhaustive.** Open per the project: stale GSM handles, dynamic-pool ordinal reuse, ownerless GSM names, local array isolation, cross-PID matrices, forged requests to each OS service, ext4 and session authentication, signature enforcement, structured parser fuzzing.
- **Pool fuzz scope.** It checks allocator consistency only.
- **Tests drift.** 18 sanity instances failed on my run and the project records stale probes; docs lag code in both directions.

## Claims the commercial must NOT make

1. "Unhackable", "impossible to breach", "provably secure", or any absolute. The project itself claims statistical confidence only.
2. "Hardware-enforced isolation today." The evidence is for the software VM; silicon parity is pending.
3. "One app can never crash or slow another." Bounded queues, time slices and per-process termination exist; there is no CPU or memory quota or watchdog, and HALT_SYSTEM and call-depth effects across processes are untested.
4. "1,270 security tests." Most files are compiler and library tests; the security-relevant set is 391 fault probes, 146 controls, 76 Centre probes and a few dozen more.
5. "Continuously fuzzed 24/7." A design commitment, not an operating fact I could verify.
6. "Independently audited or certified." None found.
7. "All 76 security probes pass on a live system." They pass on the host harness; live runs are pending.
8. "Memory is wiped between programs." Allocations are zero-filled; freed memory is not scrubbed.
9. "Fewer than 12 entry points" as measured fact. It is a budget; the registry check is not built and the plan lists unresolved defects at several gates.
10. "Only signed code runs." The plan records signing as not yet mandatory (D12).
11. "Bug-free." The suite's own records show many fixed VM bugs, including privilege escapes and crashes; more are expected.
12. "Recovery is automatic and perfect." Recovery abandons the in-flight message, relies on workers surviving a rewind, and escalates on repeat faults only in an optional default handler.

Defensible framing: faults are contained to the failing program by design; the VM enforces memory bounds, ownership, privilege and message-access rules in its guard code; a suite of hundreds of designed-to-fail tests exercises those rules; remaining gaps are documented openly.

## Open questions and doc/code disagreements

1. **GHS load/store ownership.** The inventory coverage map and probe 12's text say loads and stores do not check owner. Code does (`epa_instruct_common.c:1012-1032`) and nine sanity probes pin it (finding 4 marked FIXED 2026-10-26, `sanity/coverage/gm.md`). Docs are stale; no Centre probe covers it.
2. **Unzeroed GHS allocations.** The memory-integrity doc and inventory say not zeroed. Code uses `calloc` (`epa_ghs.c:53-58`); finding 5 is marked FIXED 2026-10-27. Scrub-on-free is still absent.
3. **Silent `L_ALLOC` failure.** Listed as open in two docs; changelog (2026-10-29) and code (`epa_instruct_common.c:7353, 7378`) show it faults.
4. **Wrapping local four-byte accesses.** The inventory lists them as bypassing bounds; `RLB_MOV4`/`LBR_MOV4` now widen to 64-bit (`:3702, :3724`). I did not audit other local-access opcodes (e.g. `LB_LW` slot forms), so this is unresolved.
5. **ctests.** The memory doc says `make test` does not run them; `Makefile.in:155-167` runs `ctest_runner`.
6. **Counts.** README says 73 expected-fault cases and 13 checks; I measured 14 tests and 70 executed subtests (archived probes skipped). `sanity/coverage/lb.md` lists 12 invalid-register failures; the VM now checks registers and I saw none.
7. **Stale test notes.** `SECURITY_FUZZING.md` D20 says `security_centre_check.py` fails; it passed on my run. Conversely five `ctl_loader_gsm_acl_*scope_fuzz` instances fail because they predate session scope 2.
8. **HALT_SYSTEM blast radius.** Docs say a call-depth fault "could halt the whole VM"; code marks only the faulting kernel `FAULTED` (`epa_kernel_so.c:852-858`). Whether that affects other processes, and what happens if the kernel is a PID-0 core service, is untested. Decide before any claim that an app cannot take down the system.
9. **Failures not diagnosed:** ten `hv_decide_span_fuzz` instances and three `normal/` probes. Build skew (binaries three days older than HEAD) is possible.
10. **OS defect-list currency.** `SECURITY_FUZZING.md` section 3 dates from 2026-11-02/03. I did not re-verify items against current code, except that a source comment in the process authority still notes a reply branch does not check its sender (a lead, not a verdict). Treat all as "documented, current status unverified". The tree moves fast (517 commits since 2026-11-03).
11. **Live probe run.** Recorded evidence of all 76 probes passing on a booted Elara OS: not found.
12. **ACL-off builds.** Confirm no shipping or demo build sets `EPA_DISABLE_KERNEL_ACL` or `EPA_DISABLE_GSM_ACL`.

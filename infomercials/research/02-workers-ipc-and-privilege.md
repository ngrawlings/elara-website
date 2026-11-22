# Research 02: Workers, interprocess communication, privileged operations and authorization

Scope: EPA Virtual Machine (software VM, `libElaraParallelAssembly`), brief items 3, 4, 5. All paths below are under `/home/nyhl/workspace/elara.cpp/` (read-only; nothing was modified). Source snapshot: elara.cpp commit `cc18443eb` (2026-11-20).

Method and honesty notes:
- Claims were derived from reading the enforcing C code. I did **not** build or run any test; "Demonstrated" lists what tests exist and what their own descriptions say they check.
- Path shorthands: `K` = `libElaraParallelAssembly/src/epa_kernel_so.c`, `H` = `libElaraParallelAssembly/src/epa_kernel_hooks.c`, `I` = `libElaraParallelAssembly/src/epa_instruct_common.c`, `W` = `libElaraParallelAssembly/src/vm/epa_worker_state.c` / `.h`, `P` = `libElaraParallelAssembly/src/epa_sched_global_pool.c`, `SAN` = `libElaraParallelAssembly/unittests/sanity/`, `INV` = `docs/ELARA_VM_SECURITY_TEST_INVENTORY.md`, `TD` = `elara-os/epa/app/security_centre/TEST_DESCRIPTIONS.md`.
- "VM today" means the software VM in this repo. Silicon (VHDL) is a separate, in-progress mirror; nothing here is claimed for shipped silicon.
- Nothing here is a claim of absolute security. The project's own inventory (`INV:5-6`) calls itself "a source inventory and regression backlog, not a complete vulnerability audit or certification".

## 0. The architecture in five sentences

- A **kernel** is one loaded program image (an `EpaKernel`) with up to 256 **workers** (`W.h:10`, `EPA_MAX_WORKERS 256`); a worker is one compiled entry point with its own registers, local memory, hidden call stack and ingress queue.
- Kernels belong to a **process** (PID); the host-created "real kernels" are PID 0, spawned apps get PIDs 4000+ (`K:7886-7891`, `EPA_PROCESS_DYNAMIC_PID_BASE 4000` at `epa_kernel_so.h:96`), PID 1 is the shared-library namespace (`K:7880-7885`).
- A **scheduler** (one global fixed thread pool, `P`) picks runnable workers and runs them in bounded slices.
- Workers never touch each other's memory directly; they exchange **signals** (`far_signal`, `far_next`, `blocking_signal`/`signal_reply`, `blocking_call`/`return_ghs`), which pass through the kernel registry, an ACL check, and a per-worker ingress queue (`K:3108-3402`).
- There is no separate "router" on the signal path: routing is `epa_kernel_resolve_far_target` (registry lookup + ACL). "Router" in the code means the hypervisor router for guest groups (`K:6370-6383`) or, in the OS, the PID-3 shell router app (`docs/ELARA_OS_PROCESS_MODEL.md:17`).

Plain-language analogy: the machine is an office building. Each worker is a clerk in a locked room with their own desk (private memory). Clerks cannot walk into each other's rooms; they can only drop sealed copies of a note into a room's mail slot at the front desk (the VM). The front desk checks the sender's real badge against the room's allowed-visitor list, stamps the badge number on the envelope itself, and refuses the note if the sender is not on the list.

---

## 1. Workers: isolated, bounded execution units

### Claim: Every worker starts with no special rights and its own private state, and its size is fixed in advance.
- **Mechanism:** Each worker has its own register file, local byte arena, local-word frame, a **VM-private hidden call stack** of exactly 1024 frames of 32 bytes that program code cannot read or write, and its own ingress rings. Privilege is initialised to 0 when the worker is created. Workers are compiled-in entry points started explicitly by `ENTRY_EXEC` (E: `start_worker`).
- **Where in source:** `W.c:266` (`w->privilege = 0`), `W.c:297-318` (per-worker rings and mailbox), `src/vm/epa_vm.h:18-36` (1024-frame call stack is a compile-time architecture constant, `#error` if overridden), `docs/EPA_CALLING_CONVENTION.md:68-78` (hidden stack; `RET` validates frame), `H:335-383` (`hook_entry_exec`, rejects missing/retired/closing workers), `W.h:10` (256 workers).
- **Property provided:** Containment of a misbehaving worker's state (control-flow metadata is unreachable from program code; privilege is deny-by-default).
- **Demonstrated:** `SAN` has 392 `fault/` and 147 `normal/` probe files (`SAN/README.md`); Security Test Centre ID 64 "Keep separate worker static state intact" and ID 65 "An unrelated worker survives a resettable probe fault" (`TD:626-644`). TD ID 65's own text says host-only fault detection is not evidence of the full OS-mediated recovery path.
- **Limits / assumptions:** Isolation is per-worker for local memory, but **within one kernel** the shared object store (GHS) does not enforce owner checks on loads/stores: `INV:121,147` ("GHS read/write owner isolation ... absent"; owner is checked only for free/transfer/resize/pointer). Call-stack overflow halts the system rather than only the worker (`INV:46-49`). Software VM only.
- **Status:** verified-in-code (privilege default and stack constants); partially demonstrated.

Analogy: each clerk's desk is bolted to the floor and cannot be resized, and the clerk's "where was I" bookmark is kept in a drawer the clerk cannot open.

### Claim: A runaway worker cannot monopolise the machine; the scheduler hands out short, bounded time slices.
- **Mechanism:** One fixed global thread pool (default one thread per online CPU, minimum four) runs every kernel. A thread claims a runnable worker and executes it for at most 262,144 VM instructions ("ticks"), then re-queues it; ingress delivery is checked every 256 ticks. Same-kernel concurrency is capped (in-flight limit between 4 and 16). A worker is only runnable if not halted/faulted/blocked/waiting.
- **Where in source:** `P:55-61` (limits), `P:379-391` (`worker_runnable`), `P:1411` (`EPA_GLOBAL_POOL_MAX_TICKS_PER_CLAIM 262144`), `P:1462-1479` (slice loop), `P:777-778` (in-flight clamp).
- **Property provided:** Fairness / availability: one infinite loop cannot permanently occupy a pool thread.
- **Demonstrated:** None found targeting the tick cap as a security property. The code comment (`P:1394-1411`) says the cap was added for pool starvation observed in practice. `INV:66` states "CPU, allocation, disk and per-process quotas/watchdogs; not currently defined".
- **Limits / assumptions:** This is **fairness, not a quota or watchdog**: a looping worker keeps getting slices indefinitely. Pool tiers are strict priority (video 0, disk I/O 1, other 2; `epa_sched_global_pool.h:44-48`), so lower tiers can in principle be delayed by higher ones. `src/threads/epa_thread_pool.c` is the atomic-task batch pool, not the worker scheduler.
- **Status:** verified-in-code (slicing); design-intent for any CPU quota.

Analogy: a shared copier with a "one page at a time, then back of the queue" rule: nobody can hog it in one go, but nothing stops someone queuing forever.

---

## 2. Interprocess communication: copies through controlled channels

### Claim: Programs talk by sending messages, and a message is a copy of bytes, so the receiver never gets a pointer into the sender's memory.
- **Mechanism:** `far_signal` reads `size` bytes from the sender's own local arena (bounds-checked in a non-wrapping form), mallocs a private copy into the target worker's pending queue, and at drain time allocates a **new object in the destination kernel's own GHS table**, copies the bytes in and transfers ownership to the destination worker. Each kernel has its own GHS table (`epa_ghs_create` per kernel).
- **Where in source:** `H:1672-1858` (`hook_far_signal`; bounds check `H:1778-1782` with a comment about a past integer-wrap bug found by fuzzing), `K:4774-4843` (`epa_kernel_ingress_push_framed`, copy at `K:4786-4793`), `K:5207-5365` (`epa_kernel_deliver_ingress_msg`: alloc `K:5240-5243`, copy `K:5266-5267`, owner transfer `K:5288`), `K:2652` (per-kernel GHS).
- **Property provided:** No shared mutable memory across kernels; the only data path is an explicit, copied, bounded message.
- **Demonstrated:** `SAN/fault/cs_far_signal_payload_wrap_fuzz.epaasm`, `cs_blocking_signal_payload_wrap_fuzz.epaasm`, `cs_far_signal_sized_payload_wrap_fuzz.epaasm` (fuzz templates for wrapping offset+size); positive path `SAN/normal/cs_xkernel_far_signal_roundtrip.e`; TD IDs 45-48 test reads at the edges of the current 24-byte ingress payload (`TD:446-484`).
- **Limits / assumptions:** A message can carry **only bytes plus a 32-bit tag** (`payload_tag`, `H:1699`); no handles, pointers or capabilities are passed by `far_signal`. Maximum size is bounded by the sender's own local arena; I found no separate documented per-message cap. Typed message validation (`validation {}` blocks on E types) is **opt-in**, so receiving code must validate (`INV:154`).
- **Status:** verified-in-code

Analogy: the front desk photocopies the note and hands over the copy; the original never leaves the sender's desk.

### Claim: Handing a whole object to another program is a move, not a share: the sender loses it.
- **Mechanism:** `far_next` forwards the worker's current ingress object. The caller must own it (`epa_ghs_require_owner`); after route/ACL resolution it is **detached** from the sender's GHS table and later adopted by the target kernel; the sender's claim is cleared so it cannot reuse it.
- **Where in source:** `H:1958-2029` (ownership check `H:2002-2005`, claim cleared `H:2026-2027`), `K:3559-3630` (detach after resolve at `K:3597`; if staging fails the detached pointer is freed `K:3621`), `K:4870-4924` (`epa_kernel_ingress_push_ghs_xfer`; origin preserved).
- **Property provided:** Single-owner transfer (no aliasing after hand-off) and preserved causal "origin" metadata.
- **Demonstrated:** TD ID 76 "A rejected zero-copy transfer must not fault its receiver" (`TD:756-764`); `INV:126` lists origin provenance as remaining work.
- **Limits / assumptions:** The OUT/NEXT/WAIT_NEXT scheme in `docs/ELARA_WORKER_PIPELINE.md` is **not** this: see section 7.
- **Status:** verified-in-code

Analogy: instead of photocopying, the clerk hands over the original folder and the front desk removes it from the clerk's cabinet.

### Claim: A sender cannot lie about who it is, because the VM, not the message, records the sender.
- **Mechanism:** The sender's kernel UID, worker id, PID and owner UID are taken from the VM's own records (`sender->kernel_uid`, `source_wid`, a registry lookup of PID/owner) and stored in a **separate metadata ring** beside the payload. The receiving worker's `ingress_source_*` fields are written only when the worker accepts the matching message. Programs can only read them (`VM_STATE` selectors); no opcode writes them.
- **Where in source:** `K:3354-3355` (sender UID passed from the kernel struct, not from registers), `K:4821-4826` (stamping at queue time), `K:1516-1531` (`process_lookup_source_owner`), `K:5355` (metadata pushed with payload), `W.c:410-430` (push) and `W.c:447-479` (accept; comment at `W.c:432-445`), `I:2802-2827` (read-only `VM_STATE` source selectors), grep shows `ingress_source_*` is assigned only in `W.c` and the host-default init `K:2525-2529`. OS use: `elara-os/epa/registry/process/process_authority.e:200-250` takes the requester's PID, worker and owner UID from `source_process_id()` / `source_worker_id()` / `source_process_owner_uid()` and states "the identity comes from the sender context, never from the request".
- **Property provided:** Unforgeable (by guest code) sender identity for authorization decisions made by services.
- **Demonstrated:** TD ID 54 "Preserve authenticated sender PID, worker and owner UID" and ID 55 "Payload fields cannot replace transport identity" (`TD:536-554`; the second puts a false PID/worker/owner in the payload and requires the response to name the real caller). TD text states: "This tests transport stamps, not every service's credential validation."
- **Limits / assumptions:** Holds only for code running as guest on the VM; the host process (C++ side, `EPA_HOST_KERNEL_UID`) is trusted and can inject ingress with host identity (`K:4926-4928`; `INV:137` "Host APIs can load/alter VM state ... not guest ACL protection"). The stamped kernel UID is a **name-derived** FNV-1a hash (see next section), so how strongly it identifies a *program* depends on which images may be loaded under which names. Each OS service must actually use the stamp (the process authority does; I did not audit all 122 kernels).
- **Status:** verified-in-code

Analogy: the badge number is printed on the envelope by the front desk's own machine; the note's body can claim anything but is never consulted for identity.

---

## 3. Access control: ACLs on signals

### Claim: A kernel can publish a list of exactly which other kernels may talk to which of its workers, and the VM refuses everything else at the moment of sending.
- **Mechanism:** The E source declares `acl { "sender.kernel" -> worker; }`. The loader stores static entries in the image; runtime grants live in a dynamic table. On every cross-kernel send, `epa_kernel_resolve_far_target` finds the target kernel by UID, then (a) with an explicit worker: `kernel_acl_allows` must find an entry matching both the sender and that worker; (b) with no explicit worker: the first entry matching the sender selects the worker, and if none matches the send is refused. A deny **records a RESETTABLE fault on the sender's worker** and nothing is queued, so the target never sees the message. Fault codes: `EPA_FAULT_CODE_ACL_ROUTE_DENIED 0xe4ac0001` (explicit worker) and `ACL_REMOTE_NOT_ALLOWED 0xe4ac0002` (sender not listed). `far_next`, `blocking_signal` and `blocking_call` share this check.
- **Where in source:** `K:1743-1755` (`kernel_acl_route_matches`), `K:1770-1772` (`kernel_acl_has_entries`), `K:2092-2105` (`kernel_acl_allows`), `K:2107-2119` (`kernel_acl_first_route_for_remote`), `K:3108-3275` (`epa_kernel_resolve_far_target`; explicit check `K:3190-3199`; implicit `K:3208-3218`), `K:3298-3318` (caller), `W.h:352-355` (fault codes), `docs/EPA_INTER_PROCESS_SIGNALS.md:139-152`.
- **Property provided:** Mandatory, sender-side, per-worker authorization of every cross-kernel message; denial has no side effect on the target.
- **Demonstrated:** `SAN/fault/cs_xkernel_far_signal_acl_denied.e` + `co_kernels/cs_xkernel_far_signal_acl_denied_target.e` (target admits only a named other kernel; sender must fault with "ACL deny" and without a host address in the message, `EXPECT-NOT: /a0x`); `SAN/fault/cs_far_signal_acl_denied.e` (same-kernel denial); TD ID 51 "Cross-kernel delivery to a denied ingress" (first makes a *permitted* call, then expects the denied one to fault; it explicitly rejects "missing kernel" as a substitute, `TD:506-514`); TD ID 63 "Revoke a previously working cross-kernel route" (`TD:716-724`).
- **Limits / assumptions:** See the next three claims. Enforcement is in C and depends on the registry and loaded ACL tables being correct.
- **Status:** verified-in-code

Analogy: the front desk keeps a guest list per room and checks it for every note, including notes between rooms on the same floor.

### Claim: ACLs have deliberate openings, and some are open by default; they are not a complete firewall on their own.
- **Mechanism:** (1) A kernel that declares **no** ACL entries accepts signals from anyone (`kernel_acl_allows` returns 1 when `kernel_acl_has_entries` is false). (2) An entry with remote UID 0 (E: `"*"`) matches any sender for that worker (`K:1747`). (3) `local_blocking_call` (same-kernel only) deliberately **bypasses** the ACL (`K:3477-3481`). (4) Static ACL entries match a sender's **compiled local kernel UID** as well as its live UID (`allow_local_identity=1`, `K:1750-1751,2098`), whereas dynamic entries match only the live UID (`K:2102`). The VM does not define who *should* be on a list; that policy is OS code.
- **Where in source:** as cited, plus `docs/ACL_BENCHMARK.md:25-27`, `INV:125,139`; OS usage (my grep of `elara-os/epa`, approximate): 122 kernels with an `acl` block, 99 with at least one `"*" ->` wildcard, e.g. `process_authority.e:197-204` (`"*" -> process_path_launch_ingress`, with identity then taken from the VM stamp).
- **Property provided:** Intended openness is explicit and visible in the source; ACLs bound *which worker* a public caller can reach.
- **Demonstrated:** `INV:125` records "LOCAL_BLOCKING_CALL bypasses ACL, FAR_SIGNAL does not, even within a kernel; no ACL block means open". `SAN/fault/cs_far_signal_acl_denied.e` covers the same-kernel non-bypass. No test found for the local-identity matching rule.
- **Limits / assumptions:** Point (4) means a static ACL name is matched against the sender's *self-declared compiled name*; kernel names are only unique **within one PID** (`K:2849-2860`), and the project's own debugger plan records this as a known finding ("the host authority's static acl admits any kernel with a matching name from any PID", `standalone-apps/epadbg/PLAN.md:187,722`). The protection for name-keyed ACLs (for example the root-launch worker admitting only `elara.bin.sudo` and `elara.app.gsudo`, `process_authority.e:195-198`) therefore rests on additional controls over *which images can be launched at all* (developer-signature gate in `process_exe_sign.em`, default policy 0 = "check signed images, allow unsigned ones", header note at `process_exe_sign.em:17-20`, plus filesystem/install controls). I did not verify those controls end to end; describe this area carefully in any public statement.
- **Status:** verified-in-code (mechanism); design-level gap noted by the project itself.

### Claim: Changing the access lists at run time is itself a privileged operation, and the OS keeps a tight allow-list for it.
- **Mechanism:** The `ACL` opcode (grant / revoke / revoke-all) calls `kernel_actor_has_acl_admin`, which requires worker privilege >= 100, else it records `ACL_PRIVILEGE_DENIED` (RESETTABLE) on the caller. In the OS, only one worker (`dynamic_acl_authority` in `elara.os.entry`) holds privilege 100 for this, and its grants are hard-coded route names (`grant_kernel_route("elara.os.frame_io", "elara.os.boot", ...)` etc.).
- **Where in source:** `I:2704-2725` (opcode), `H:706-725` (hooks), `K:3930-3949` (`kernel_actor_has_privilege`), `K:3973-4026` (`epa_kernel_acl_grant_by_uid`; idempotent, requires target worker to exist), `K:4028-` (revoke), `elara-os/epa/entry.e:48-61,95-99,358-400`, `elara-os/AUTHORITY_MAP.md:99-171` (route table).
- **Property provided:** Least-privilege administration of communication paths; revocation (route removed, next send fails).
- **Demonstrated:** TD IDs 26, 27, 28 (unprivileged grant / revoke / revoke-all each must fault, `TD:256-284`); `SAN/fault/sys_acl_kind1_unprivileged.epaasm`, `sys_acl_kind2_...`, `sys_acl_kind3_...`; positive control `SAN/normal/sys_acl_grant_revoke_privileged.epaasm`; TD ID 63 (grant, use, revoke, then denied).
- **Limits / assumptions:** The VM checks only "privilege >= 100", not *which* target kernels the actor may modify: any privilege-100 worker can grant any route to any registered kernel (`K:3984-3989`). The "ancestor/descendant" rule in `AUTHORITY_MAP.md:123-124` is OS code, not VM-enforced, and the registry namespace tree is partly design intent (`AUTHORITY_MAP.md:9-12`).
- **Status:** verified-in-code (VM gate); documented-only for the tree-shaped policy.

Analogy: only the building manager can amend a room's guest list, and the manager works from a fixed list of approved amendments.

### Claim: Named workers resolve to the right target, and a missing or ambiguous name fails closed.
- **Mechanism:** The compiler emits `RESOLVE_WORKER`, mapping a stable name hash to the live worker ordinal; absent or ambiguous names give `UINT32_MAX` and the next send faults instead of reaching a default worker. Kernel addresses are namespaced per PID (`FNV1a64(pid, local_uid)`).
- **Where in source:** `docs/EPA_INTER_PROCESS_SIGNALS.md:67-87`, `K:1306-1311`, `K:1360-1402`, `K:1404-1465`.
- **Property provided:** Apps built against different OS versions are not silently misdirected; same-named kernels in different PIDs do not collide.
- **Demonstrated:** none found specific to the fail-closed resolve.
- **Limits / assumptions:** Namespacing is **naming, not access control**: any worker may address another process by PID selector; only the target's ACL decides (and "no ACL means open"). FNV is not cryptographic and UIDs derive from public names.
- **Status:** verified-in-code (mechanism); fail-closed guarantee documented, untested.

---

## 4. Reply integrity and blocking calls

### Claim: Only the worker that was actually asked can answer a blocking call, and each call can be answered only once.
- **Mechanism:** `blocking_signal`/`blocking_call` records, on the *caller's* worker, the exact (kernel UID, worker id) it expects a reply from (the worker the message actually landed on, after ACL routing), sets `blocked`, then sends. `signal_reply`/`return_ghs` reads the *implicit* reply target from the replier's own stamped ingress source (the replier cannot name a different caller), checks the waiter is genuinely waiting and that the replier's (kernel UID, worker id) matches the recorded target, then writes the two result words (or copies reply bytes, truncated to the caller's own payload window) and wakes the caller. A mismatch records `EPA_FAULT_CODE_SIGNAL_REPLY` on the replier; a reply to a no-longer-waiting caller is dropped and reported as RECOVERABLE.
- **Where in source:** `H:2039-2111` (blocking_signal; wait recorded at `H:2104`), `H:2113-2135` (signal_reply uses `w->ingress_source_*`), `H:2154-2223` (blocking_call), `K:3632-3739` (`epa_kernel_signal_reply_by_uid`: waiting check `K:3690-3709`, identity match `K:3710-3724`), `K:3741-3860` (`epa_kernel_return_ghs_by_uid`, match `K:3832-3846`), `H:2074-2079` (self-targeting faults), `docs/EPA_INTER_PROCESS_SIGNALS.md:192-239`.
- **Property provided:** An unrelated worker cannot spoof, inject or replay a reply into someone else's blocked call.
- **Demonstrated:** TD IDs 56, 57 (second reply refused), 58 (oversized reply clamped to caller capacity, canary intact), 74 and 75 (impostor SIGNAL_REPLY / RETURN_GHS from the wrong target; the doc says the test "cannot pass by merely finding a nonwaiting caller", `TD:736-754`). Positive path: `SAN/normal/cs_xkernel_blocking_call.e`.
- **Limits / assumptions:** There is **no timeout** on a blocked caller in the code I read: a target that never replies leaves the caller blocked until the target process is killed or faults (availability, not confidentiality). `INV:61` lists late/stale replies after reset and PID reuse as remaining work.
- **Status:** verified-in-code

Analogy: a numbered claim ticket at the counter: only the clerk who took the request can use it, and it is torn up after one use.

### Claim: A flooded or stalled recipient cannot be used to knock over an innocent target; the sender takes the blame.
- **Mechanism:** Each worker's pending ingress queue holds at most 1024 messages (`EPA_INGRESS_QMAX`); per-worker rings are also finite. When a worker-originated send finds the queue full, the sender retries briefly (up to ~200 ms) then faults itself; the receiver is not faulted (only trusted-host overflow faults the destination). Senders can opt into non-faulting handling (`signal_full_policy`: try/drop with counters). Sends to parked, exited or retired targets are soft-dropped rather than faulting the sender, which prevents a slow handler from cascading.
- **Where in source:** `epa_kernel.h:21`, `K:3339-3384` (retry then sender fault, `ACL_TARGET_QUEUE_FULL 0xe4ac0003`), `K:4803-4816` (receiver faulted only when `source_kernel_uid == EPA_HOST_KERNEL_UID`), `K:3228-3257` (soft drops), `docs/ELARA_SIGNAL_QUEUE_FULL_AUDIT.md`.
- **Property provided:** Bounded queues; denial-of-service blame stays with the sender; no unbounded memory growth through the queue.
- **Demonstrated:** TD IDs 66 and 76 (bounded; exactly one sender fault, healthy next ingress); `SAN/fault/cs_signal_full_default_faults.e`, `SAN/normal/cs_signal_full_try_drop.e`; INV says overflow previously faulted both sides and was fixed (`INV:77-81`).
- **Limits / assumptions:** It does **not** establish CPU, per-process allocation or disk quotas (`INV:66`). Silent drops to exited targets are deliberate but flagged as unfinished policy in `INV:158-192`.
- **Status:** verified-in-code

---

## 5. Privileged operations and authorization

### Claim: Dangerous operations are gated by a worker privilege level, privilege starts at zero, and a program cannot give itself more.
- **Mechanism:** Privileged opcodes (process spawn, kill, enumeration, context change, dynamic ACL, library import, boot staging/reset, fault-monitor APIs, video mode, eUCI control, TPM bank) check `worker.privilege >= 100` and otherwise record `ACL_PRIVILEGE_DENIED` (RESETTABLE) *before* touching their operands. A privilege request in an image (`SET_MODE`, `set_worker_privilege`, `ENTRY_PRIVILEGE`) is only a **request**: effective privilege = `min(requested, kernel ceiling)` **only for a kernel at PID 0 that is not hypervised**, otherwise 0. Guest-initiated loads (`PROCESS_SPAWN`, `DYNLIB_IMPORT*`) never land at PID 0, so spawned apps always run at privilege 0. `ENTRY_PRIVILEGE` and `PRIVILEGE_LOCK` are valid only from kernel entry worker 0.
- **Where in source:** `I:710-728` (`epa_worker_requires_privilege`), privilege-gated opcodes `I:1800-2622` (about 15 sites), `K:3930-3949` (C-side check), `K:4285-4320` (policy comment and `epa_kernel_set_worker_declared_privilege`; cap = 0 unless `pid == 0 && !hvpriv`), `I:2631-2650` (entry-worker-0 only), `W.h:358-370` (constants).
- **Property provided:** Deny-by-default privilege; only host-loaded core kernels can ever hold privileged workers; apps cannot self-elevate by declaring privilege.
- **Demonstrated:** Over 60 `SAN/fault/sys_*_unprivileged.epaasm` probes (spawn, kill, query, boot, import, context fields, fault-monitor, eUCI, video, TPM) and `SAN/fault/ctl_entry_privilege_in_worker.epaasm`, `ctl_entry_privilege_after_lock.epaasm`, `ctl_privilege_lock_in_worker.epaasm`; TD IDs 17-36 (ID 17 notes it "proves privilege gating, not validation of a privileged loader's input", `TD:166-174`). Only 6 non-test OS source files request non-zero privilege; an app at PID 4000+ gets 0 regardless.
- **Limits / assumptions:** Privilege is a **single numeric threshold (100)**, not per-operation capability: any privilege-100 worker gets all of the listed powers (`W.h:358-370` defines most as the same value). `hook_process_kill` (`H:863-885`) checks only the threshold, not who owns the target; per-user rules live in OS code. **History:** this was a real hole until 2026-10-18: worker privilege was self-declared and any image, "including one an ordinary user launched, could give itself privilege 100" (`src/opcodes/VM_FEATURE_CHANGELOG.md:475-484`, code comment `K:4293-4301`). It is fixed in current code, but it shows the guarantee is recent and young. `INV:131` lists privilege-table probes as pending, though the `SAN` probes above now exist. The host (PID 0 loader) is trusted: a compromised host process or boot path is out of scope.
- **Status:** verified-in-code

Analogy: everyone is hired with a visitor badge; only the building owner, at construction time, can issue staff badges, and a worker cannot print their own.

### Claim: Process identity and ownership are assigned by the OS launch path, not chosen by the program, and ordinary code can only lower its own rank.
- **Mechanism:** A spawned process gets a PID chosen by the VM (dynamic PIDs from 4000; PID 1 refused; duplicates refused) and an **owner UID copied from the spawning actor** (`process_owner_from_actor`). Changing an owner afterwards is a privileged `PROCESS_CONTEXT_SET`: the actor must be root or share ownership with the target, and a non-root actor may only *increase* the UID value (demote), never promote.
- **Where in source:** `K:7845-7937` (privilege check `K:7861`, PID `K:7880-7898`, owner inherit `K:7900`, hypervised parent propagation `K:7913-7934`), `K:8141-8209` (`epa_kernel_process_context_set`; same-owner rule `K:8166-8178`; promotion denial `K:8182-8193`; hv flags `K:8147-8151`), `I:1966-1987` (opcode gate), `docs/ELARA_OS_PROCESS_MODEL.md:9-35`.
- **Property provided:** Identity/ownership of a process cannot be self-asserted by the process; privilege escalation by owner promotion is refused in the VM.
- **Demonstrated:** TD ID 73 "Deny owner-UID promotion within a disposable process" (`TD:726-734`); `SAN/fault/sys_process_context_set_owner_unprivileged.epaasm` and sibling `..._activate/_hvpriv/_hvgroup_unprivileged` probes. INV notes "cross-owner and broader context-field matrices pending" (`INV:128`).
- **Limits / assumptions:** The login and sudoers story in `docs/ELARA_OS_PROCESS_MODEL.md:40-70` is **OS E code, not VM**. Code check: the sudoers lookup is in the `sudo` CLI app (`elara-os/epa/app/cli/sudo/entry.e:19-33,135-146`), and the process authority protects its root-launch worker only by an ACL that admits just `elara.bin.sudo` and `elara.app.gsudo` (`process_authority.e:195-198,2599-2640`). The doc says "the process authority checks `/etc/sudoers`"; the code I read does not show that, so the doc and code disagree on where the check lives (see section 8). The VM guarantee is narrower: it enforces "root or same owner; non-root can only demote" at context-set, and that spawned processes start at privilege 0.
- **Status:** verified-in-code (VM rules); documented-only for the end-to-end login/sudo policy (OS layer, not re-verified here).

### Claim: When a program tries something it is not allowed to do, it is stopped, and the fault is recorded rather than silently ignored.
- **Mechanism:** Denials record a worker fault (RECOVERABLE or RESETTABLE; HALT_SYSTEM only for call-stack corruption). The fault monitor logs it to a per-process history, and: if a process registered a handler, the faulted worker parks until the handler decides or a deadline passes; with **no** handler, a RESETTABLE fault **terminates that process** (not the VM), a RECOVERABLE one auto-clears.
- **Where in source:** `K:700-882` (`epa_kernel_publish_recorded_fault`; handler lookup `K:733`, deadline `K:766-771`, default terminate `K:782-793,867-879`), `INV:88-112` (error contract), `P:1519-1543` (scheduler-side handling).
- **Property provided:** Fail-closed handling with a visible audit trail; a bad process loses its own process, not the machine.
- **Demonstrated:** TD IDs 3-5 (recoverable, resettable, deadline fallback; `TD:26-54`), IDs 29-31 and 59-60 (denied handler registration / recovery / listener install). `INV:19-20,155` state that registered-handler recovery and live scheduling safety still need a live OS run and are not proven by host probes.
- **Limits / assumptions:** Faults raised by PID-0 core kernels follow a different recovery path (comments at `K:3244-3252` describe a past case where a resettable fault parked a core service for good); I did not trace that path fully. Denial messages name kernel UIDs and states (including "target not found" versus "ACL deny"), which gives a sender some information about the target's existence.
- **Status:** verified-in-code (mechanism); partially demonstrated.

---

## 6. Hypervised machines (extra compartment layer)

### Claim: The VM can run a group of processes as an isolated "machine" whose cross-group sends fail even if a router asks to deliver them.
- **Mechanism:** Only the real kernel may mark processes `hvgroup`/`hvpriv`; their sends exit to a hypervisor router, and sends between different groups fault `EPA_FAULT_CODE_HV_ISOLATION` (a real fault, not an exit).
- **Where in source:** `K:3157-3173`, `K:6370-6383` (`epa_kernel_hv_may_communicate`), `I:1762-1771`, `W.h:342-351`.
- **Property provided:** Machine-level compartments for guests.
- **Demonstrated:** only privilege-denial probes (`SAN/fault/sys_process_context_set_hvpriv_unprivileged.epaasm`, `sys_vm_state_hv_decide_unprivileged.epaasm`); no direct isolation probe found.
- **Limits / assumptions:** `standalone-apps/epadbg/PLAN.md:722` records that name-based guest sends can still reach host authorities unless a launcher rewrites selectors. Peripheral; not a headline feature.
- **Status:** verified-in-code (mechanism); design-intent for full machine isolation.

---

## 7. What is documented but not present in the VM

### Claim (do NOT make): "Workers pass packets through a NEXT/OUT pipeline with kernel-free ownership transfer and automatic free."
- **Mechanism:** `docs/ELARA_WORKER_PIPELINE.md` describes `WAIT_NEXT`/`WAIT_NEXT8`, `NEXT`, `OUT_GHS`, `GHS_VALIDATE` and a routing header. The document itself says "proposed", "Draft / living document", "illustrative pseudocode".
- **Where in source:** `docs/ELARA_WORKER_PIPELINE.md:1-22,310-326`; grep of `src/` for `WAIT_NEXT`, `OUT_GHS`, `GHS_VALIDATE` finds nothing, and the opcode table (`src/opcodes/epa_opcodes.x`) has `FAR_NEXT` (0x2A) and `WAIT_FOR_DATA` (0x16) instead.
- **Property provided:** none today; intended: explicit ownership that moves with `NEXT`, workers that never allocate, `OUT` always freeing.
- **Demonstrated:** none found for those mnemonics. The real analogue, `far_next`, is covered in section 2.
- **Limits / assumptions:** The "Verification hooks (avionics-friendly)" list (`docs/ELARA_WORKER_PIPELINE.md:316-326`) must not be quoted as current behaviour: in the VM, workers do not allocate only at ingress (E code can `ghs_alloc_bytes`) and GHS allocation zeroing is absent (`INV:147`).
- **Status:** design-intent

### Claim (do NOT make): "A tiered event system (GPU kernel, cluster master, LAN, WAN) governs how kernels communicate."
- **Mechanism:** `docs/KERNEL_EVENT_SYSTEM.md` defines event kinds (`NEED_DATA`, `NEED_SHARD`, ...) and four tiers.
- **Where in source:** document only; grep of `src/` finds none of those event kinds; `src/epa_scheduler.h:15` has an `EPA_SCHED_CUDA_HOTIDLE` enum value but `src/cuda/` contains only a smoke test.
- **Property provided / Demonstrated:** none found.
- **Limits / assumptions:** The doc's own heading calls it a model "used by EPA" but nothing in the VM's signal path implements it. The real inter-kernel path is the one in sections 2-4.
- **Status:** design-intent (documented-only)

### Claim: The same signal and privilege rules are intended to be mirrored in Elara silicon.
- **Mechanism:** The VHDL tree models per-worker rings, queue-full policy, refused-reply and per-kernel GHS tables, checked against VM parity fixtures in simulation.
- **Where in source:** `vhdl/CURRENT_SILICON_STATUS.md:84-130`; `docs/EPA_INTER_PROCESS_SIGNALS.md:245-248` (silicon service body "must still perform" the VM-equivalent copy, reply-target validation and wake).
- **Property provided:** hardware-enforced equivalents (intent).
- **Demonstrated:** simulation parity pairs per that file; the privilege clamp, hypervisor exits and fault handling are listed as carried-open (`CURRENT_SILICON_STATUS.md:92-94`). I did not inspect the VHDL.
- **Limits / assumptions:** Do not claim silicon enforces ACLs or the privilege clamp today.
- **Status:** design-intent

---

## 8. Open questions and doc/code disagreements

Doc/code disagreements found:
1. **Pipeline opcodes.** `docs/ELARA_WORKER_PIPELINE.md` uses `WAIT_NEXT`, `NEXT`, `OUT_GHS`, `GHS_VALIDATE`; none exist in `src/` (section 7).
2. **Event tiers.** `docs/KERNEL_EVENT_SYSTEM.md` event kinds are not in the code (section 7).
3. **Where sudoers is checked.** `docs/ELARA_OS_PROCESS_MODEL.md:63-66` says the process authority checks `/etc/sudoers` and invokes the user authority; the code shows the check inside the `sudo` CLI app and the process authority gating its root-launch worker by a name ACL (`elara-os/epa/app/cli/sudo/entry.e`, `process_authority.e:195-198,2599-2640`). Not a proven vulnerability, but the doc overstates what the process authority itself does.
4. **ACL benchmark build knob.** `docs/ACL_BENCHMARK.md:14-17` uses `make EPA_ACL_CFLAGS=...`, a variable found in no Makefile; `docs/acl_benchmark_results/` holds only a README. The flags `EPA_DISABLE_KERNEL_ACL` / `EPA_DISABLE_GSM_ACL` do exist in source (`K:2971-2975,3190-3208`), so an ACL-free VM can be built; the docs say such builds "must never count as secure production validation" (`INV:139-140`). Any public claim should say which build ships.
5. **Stale debugger plan.** `standalone-apps/epadbg/PLAN.md` ("F15: ... everything is gated by self-declared worker privilege") describes behaviour replaced by the 2026-10-18 change; use code, not that plan, for privilege claims.
6. **Test counts.** `INV` (2026-10-07) says 76 probes; `TD` lists IDs to 78; `SAN` has 392 + 147 probe files. Quote counts only after re-running the suite.

Open questions (for the owner; no exploit detail intended):
- **Identity strength of kernel names.** Static ACLs accept the compiled local UID (`K:1750-1751`) and names are unique only per PID. What end-to-end control keeps an unreviewed image from carrying a name a sensitive ACL trusts, given the signature gate defaults to "allow unsigned" (`process_exe_sign.em:17-20`)? Is "require signed" (policy 1) the production setting?
- **Privilege granularity.** Should the single threshold of 100 be split per operation, and kill/ACL-grant scoped to owned targets inside the VM rather than only in OS code?
- **Default-open ACLs.** 99 of 122 OS kernels expose a wildcard route and a kernel with no ACL is open (`docs/ELARA_MEMORY_INTEGRITY.md:85`, `INV:125`). Is every wildcard worker's input type-validated?
- **Blocking call deadlines.** No timeout exists on `blocking_signal`/`blocking_call`.
- **Within-kernel memory isolation.** GHS loads/stores do not check owner (`INV:121,147`), so "workers cannot access each other's memory" is true for local memory and across kernels, not for shared GHS objects inside one kernel.
- **Quotas.** CPU, allocation and per-process quotas are "not currently defined" (`INV:66`).
- **Tests not run.** I read test descriptions and probe files but did not execute `make sanity` or the Security Test Centre.
- **Host trust.** The C++ host, virtual hardware and RPC libraries are trusted and uncertified (`INV:6,137`).

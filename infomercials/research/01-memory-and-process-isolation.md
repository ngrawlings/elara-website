# Research note 01: process isolation and memory isolation in the EPA VM

Scope: brief items 1 (process/execution isolation) and 2 (memory isolation). Read-only research against the Elara source tree.

## Method and evidence base

- Path shorthand. `V:` = `/home/nyhl/workspace/elara.cpp/libElaraParallelAssembly/src`. `T:` = `.../libElaraParallelAssembly/unittests`. `D:` = `/home/nyhl/workspace/elara.cpp/docs`. `OS:` = `/home/nyhl/workspace/elara.cpp/elara-os`. `VH:` = `/home/nyhl/workspace/elara.cpp/vhdl`.
- Every mechanism below was located in C source and read. Docs were used as a map and compared against code at the end. Source state: `elara.cpp` HEAD `cc18443eb` (2026-11-20); uncommitted changes in that tree are VHDL and `unresolved_bugs.md` only, so the C VM I read is the committed VM.
- I did NOT build or run any test. "The probe passes" means the repository's own coverage files or commit messages say so; treat those as project-reported, not re-verified.
- Several repo docs are older than the code (last section). Where they disagree, this note follows the code.
- Framing for everything below: this is a software virtual machine. All kernels, workers and processes live inside one host OS process and one host address space. Separation is enforced by VM code (handle tables, bounds checks, ownership tests), not by an MMU. Correctness of that C code is the root of trust. Planned Elara silicon is a separate design (last claim).

## Vocabulary

- **Worker**: one execution context (an E `worker`) with private registers, locals, scratch bytes and a hidden call stack (`V:vm/epa_vm.h:62-160`, `V:vm/epa_worker_state.c:205-262`). Up to 256 per kernel (`V:vm/epa_worker_state.h:10`).
- **Kernel**: a loaded program image holding workers; each kernel has its own GHS table (`V:epa_kernel_so.c:2652`).
- **Process**: a PID grouping kernels (`V:epa_kernel_so.h:90-96`). PID 0 is the trusted boot image, 1 shared libraries, 2000-3999 hypervised groups, 4000+ launched applications.
- **GHS (Global Handle Space)**: zero-copy byte objects named by a 64-bit handle (generation, index). In the VM it is one table per kernel, not one table for the machine.
- **GSM (Global Shared Memory)**: the single machine-wide, named, access-controlled record store, the designed way for kernels to share bytes.

Whole-design analogy: each worker is a person in a windowless room with a locker number but no keys to the building. They can pass notes through a slot (messages), use numbered lockers on their own floor (GHS), or ask a front desk for a record by name (GSM), and the desk checks a guest list every time.

---

## Part A. Execution contexts

### Claim: Every running worker has its own private registers, locals and scratch memory, and the instruction set has no way to name anyone else's.
- **Mechanism:** Each worker owns a separate `EpaVM` record: 4 registers, 64 system-argument words, a 32,768-word locals array, a byte arena (`lbytes`) and a call stack. Instructions address these only by small indexes into the executing worker's own record, never by pointer. Technical term: per-context private state, no ambient addressing.
- **Where in source:** `V:vm/epa_vm.h:62-160` (struct); `V:vm/epa_worker_state.c:229` (own `epa_vm_init_with_lbytes` per worker); `V:epa_instruct_common.c:327-340` (local operands resolve in the worker's frame); `:3645-3740` (scratch moves use the worker's own `lbytes`). I searched `epa_instruct_common.c` for host-pointer dereferences of guest values and found none (`uintptr_t` appears only at :369 RNG seed and :6832 G_PTR).
- **Property provided:** One worker cannot read or write another worker's registers, locals or scratch bytes through the ISA.
- **Demonstrated:** Security Test Centre IDs 64 and 65 (`OS:epa/app/security_centre/TEST_DESCRIPTIONS.md:626-646`; its own text says it checks separate state, not scrubbing); the `T:sanity/` suite (392 fault and 147 normal probes in the tree) drives opcodes with out-of-range operands.
- **Limits / assumptions:** A design property demonstrated by probes on specific opcodes, not a proof. Host-side code (VM, loaders, virtual hardware) is trusted and not itself isolated from guests (`D:ELARA_VM_SECURITY_TEST_INVENTORY.md`, last coverage row). Workers of one kernel share that kernel's GHS table and are separated there by the ownership rule (Part C). Implemented in the VM today.
- **Status:** verified-in-code

*Analogy:* an office with its own filing cabinet whose only door is the mail slot.

### Claim: Programs cannot overwrite their own code or constants and cannot jump to arbitrary addresses.
- **Mechanism:** The program counter is a triple (block type, block id, offset inside the block), not an address. Before every instruction the VM checks the offset against the block length, decodes the opcode, and rejects unknown or truncated ones. No store instruction targets code. Constants are read through `LOAD_CONST id`; unknown ids fault. Technical term: code/data separation with per-step fetch bounds check.
- **Where in source:** `V:epa_instruct_common.c:1733-1763` (fetch, decode, bounds); `:7251-7270` (`LOAD_CONST`); `V:epa_program_loader.c:177-330` (loader rejects truncated/unknown opcodes and malformed ENTRY/FUNC bodies).
- **Property provided:** A guest cannot inject instructions via data writes; a malformed image is refused at load.
- **Demonstrated:** 103 `T:sanity/fault/ctl_*` probes (loader declarations, privilege tables); Security Test Centre IDs 67-68 (malformed executable, truncated bundle index).
- **Limits / assumptions:** The loader checks structure, not authenticity. The project's own survey lists mandatory executable signing as not yet enforced (item D12, `OS:SECURITY_FUZZING.md:218`), so "only trusted code runs" is not a VM property today.
- **Status:** verified-in-code

### Claim: A runaway or corrupted call stack is detected, and the stack is invisible to the program.
- **Mechanism:** Return targets and frame bases live in a VM-private array of 1,024 frames x 32 bytes, outside locals and scratch, so no instruction addresses it. Each frame carries a keyed 32-bit canary checked on return; mismatch, underflow or overflow faults. Technical term: shadow call stack with integrity tag.
- **Where in source:** `V:vm/epa_vm.h:23-48,138-147`; `V:vm/epa_vm.c:29-52` (canary), `:277-320` (push checks), `:322-380` (pop and canary check); `V:epa_instruct_common.c:4785-4905` (CALL/RET, "locals stack overflow").
- **Property provided:** Control-flow data cannot be altered by the guest's own memory accesses.
- **Demonstrated:** `T:ctests/test_stack.c` (overflow, canary mismatch); `T:sanity/fault/cs_call_depth_overflow.epaasm`, `cs_call_locals_stack_overflow.epaasm`, `cs_call_argc_fuzz.epaasm`.
- **Limits / assumptions:** The canary is 32 bits from a heap address, the clock and a non-cryptographic mixer (`V:vm/epa_vm.c:22-42`): it catches accidental or host-side corruption, it is not a secret. The guest-visible protection is the separation. `D:ELARA_MEMORY_INTEGRITY.md` gap 12 says recursion past 1,024 frames is mapped to `CALL_STACK_CORRUPT` with HALT_SYSTEM (stopping the system; not re-checked by me). Silicon: hidden call stack listed as "verified components" in `VH:MEMORY_SYSTEM_STATUS.md`.
- **Status:** verified-in-code

---

## Part B. Scratch memory

### Claim: A worker's scratch memory starts zeroed, overflowing it stops the worker, and offset arithmetic cannot wrap past the check.
- **Mechanism:** The arena is `calloc`ed at worker creation and re-created on reset. `L_ALLOC` is a bump allocator that faults when the request does not fit, using the overflow-safe form `sz > cap || top > cap - sz`. Four-byte moves test `(uint64)off + 3 >= top`, so a huge offset cannot wrap small. Local slots are range-checked with a 64-bit add. Technical term: bounds-checked bump arena, zero-on-create.
- **Where in source:** `V:vm/epa_vm.c:67-92`; `V:vm/epa_worker_state.c:353-358`; `V:epa_instruct_common.c:7339-7399` (L_ALLOC), `:3701,3723,3765` (RLB_MOV4, LBR_MOV4, LB_LW), `:327-340` (slots).
- **Property provided:** Spatial safety of scratch memory; no data left over from a previous tenant's heap bytes.
- **Demonstrated:** `T:ctests/test_vm_lbytes_zeroed.c`; probes `lb_l_alloc_size_fuzz`, `lb_l_alloc_wrapping_size_faults`, `lb_l_alloc_overflow_after_use`, `lb_l_alloc_one_byte_past_full_arena`, fuzz templates `lb_{rlb,lbr}_mov{1,4}_offset_fuzz` (`T:sanity/coverage/lb.md` reports 5,252 fuzz instances at seed 1; project figures).
- **Limits / assumptions:** All inside one worker. (1) The scratch bound is the arena high-water mark, not each array's size, so arrays inside one arena are not isolated from each other (`D:ELARA_MEMORY_INTEGRITY.md` gap 3; Security Test Centre ID 8 says so). (2) The slot check uses the worker-wide array size, not the current frame's (`V:epa_instruct_common.c:337-340`). (3) `L_SCOPE_ALLOC` still returns `ok=0` instead of faulting (`:7401-7426`), and compiled code historically ignores `ok`. (4) A failed fault-descriptor placement falls back to offset 0 and overwrites the arena head (`V:vm/epa_worker_state.c:150-154`). (5) Divide-by-zero returning 0 and silent wraparound are documented as open (not re-checked).
- **Status:** verified-in-code (zeroing, overflow fault, wrap-safe checks); items above are residual weaknesses.

*Analogy:* a workbench with a painted perimeter: you cannot reach outside it, but inside it nothing stops you knocking your own tools over.

---

## Part C. Shared objects: GHS handles

### Claim: Memory is never reached by address. A program holds a generation-stamped ticket, and each kernel has its own ticket table.
- **Mechanism:** A handle is 64 bits: low 32 slot index, high 32 generation. Every GHS opcode resolves handles against the executing kernel's own table (`k->impl.ghs`); no operand selects another kernel's table. 65,536 slots per kernel; slot 0 is never issued. Technical term: capability-style handle table, per-domain namespace.
- **Where in source:** `V:memory/epa_ghs.h:16-22`; `V:epa_kernel_so.c:2652`; `V:memory/epa_ghs.c:182-197`; handlers use `k->impl.ghs` throughout (`V:epa_instruct_common.c:4907-4970, 6589-6870, 7068-7236`).
- **Property provided:** A guest cannot express "the memory of another kernel or process"; a handle from one kernel is meaningless in another's table.
- **Demonstrated:** `T:ctests/test_ghs.c` (alloc/free, double free, ownership, freeze, a 10M-operation thrash); `T:sanity/fault/cs_xkernel_far_signal_acl_denied.e`; Security Test Centre IDs 51-53.
- **Limits / assumptions:** Relies on every handler consistently using `k->impl.ghs`; I read the handlers and found it uniform but did not machine-verify. All kernels share one host heap. A kernel can exhaust its own 65,536 slots (clean `FULL` error, probe `gm_g_alloc_table_full`). Silicon: per-kernel GHS tables are the default in the RTL parity bench (`VH:CURRENT_SILICON_STATUS.md:109-111`), simulation only.
- **Status:** verified-in-code

### Claim: A stale or forged ticket is refused: freeing an object invalidates every copy of its handle.
- **Mechanism:** Each access checks index below table size, slot in use, and generation equal to the slot's current generation. Free clears the slot and increments the generation. Technical term: generation-counted handles (use-after-free and ABA protection).
- **Where in source:** `V:memory/epa_ghs.c:202-219` (`ghs_validate_locked`), `:285-317` (free, bump at :311), `:128-141` (lock-free path inside atomic-task dispatch, same three checks), `:649-686` (tag accessors validated after an out-of-range crash was found and fixed).
- **Property provided:** No use-after-free through a retained handle; guessing an index is not enough without the generation.
- **Demonstrated:** probes `gm_g_free_stale_gen`, `gm_g_free_double`, `gm_g_tag_stale_gen`, `gm_g_tag_oob_handle`; Security Test Centre IDs 9, 10, 11, 16, 61, 62 (stale read/write after real slot reuse, replacement sentinel verified intact).
- **Limits / assumptions:** The 32-bit generation wraps after about 4 billion reuses of one slot (not analysed). Handles are not secrets; ownership (next claim) is the real gate. GSM and dynamic-pool references behave differently (Parts E, F).
- **Status:** verified-in-code

*Analogy:* a coat-check ticket voided the moment the coat is returned; a photocopy gets you nothing.

### Claim: Every shared-memory read or write is range-checked, including offsets chosen to overflow.
- **Mechanism:** Access requires `offset <= size` and `len <= size - offset` as two unsigned comparisons, so `offset + len` is never computed and cannot wrap. Bulk moves check the scratch span the same way.
- **Where in source:** `V:memory/epa_ghs.c:513-562` (:533-534, :556-557); `V:epa_instruct_common.c:980-1005`, `:4950-4953` (G_ALLOC_L), `:7165-7236` (block moves).
- **Property provided:** Spatial memory safety of every GHS object.
- **Demonstrated:** fuzz templates `gm_gr_mov4_off_fuzz`, `gm_gw_mov4_off_fuzz`, `gm_gb_mov1_off_fuzz`, `gm_ghs_lw_off_fuzz`, `lb_ghs_{read,write}_block_span_fuzz` ("no divergence at any seed", `T:sanity/coverage/gm.md`); Security Test Centre IDs 1, 2, 6, 7, 13-15.
- **Limits / assumptions:** `gm.md` lists "dst-too-small" cases for some graphics span opcodes as not probed. Typed ingress validation is opt-in per application (`D:ELARA_MEMORY_INTEGRITY.md` gap 9).
- **Status:** verified-in-code

### Claim: A shared object has exactly one owning worker, and every other worker is refused (raw reads, writes, frees, transfers, resizes).
- **Mechanism:** Each GHS entry records an owner worker id. Raw read/write opcodes (`GR_MOV4`, `GW_MOV4`, `GB_MOV1`, `GHS_LW`, `GHS_READ/WRITE_BLOCK_L`, `G_TAG`) call `vm_ghs_require_raw_owner`, returning `EPA_GHS_ERR_NOT_OWNER` (-9) unless owner equals the executing worker. `G_FREE`, `G_XFER/X`, `G_RESIZE`, `G_PTR`, `G_RECAST` and the graphics span opcodes call `epa_ghs_require_owner`. Technical term: single-owner discipline.
- **Where in source:** `V:epa_instruct_common.c:1008-1033`; `:3783-3840` (GHS_LW); `:6589-6606` (G_FREE); `:6609-6780` (G_XFER/X); `:6780-6840` (G_RESIZE, G_PTR); `:7068-7236` (GR/GW/GB, block moves); `V:epa_opcode_helpers.c:9-23`.
- **Property provided:** Within a kernel, holding a valid handle to another worker's object is not enough to touch it.
- **Demonstrated:** probes `gm_gr_mov4_not_owner`, `gm_gw_mov4_not_owner`, `gm_gb_mov1_{read,write}_not_owner`, `gm_ghs_lw_not_owner`, `gm_ghs_{read,write}_block_l_not_owner`, `gm_g_tag_not_owner`, `gm_g_xfer_not_owner`, `gm_g_ptr_not_owner`, `gm_g_handover_then_touch`. Commit `b58361c17` (2026-10-27) records 134/134 normal and 10,385/10,385 fault instances (seed 1) for the full sanity run; project-reported. Security Test Centre ID 12 tests foreign free only.
- **Limits / assumptions:** (1) "Owner" is a worker id inside one kernel, not a user or process identity. (2) Atomic-task (AT) dispatch is deliberately exempt (`V:epa_instruct_common.c:1015`); the AT request hook validates descriptor size and entry id but I found no check that the descriptor's shared GHS handle belongs to the requesting worker (`V:epa_kernel_hooks.c:1340-1395`). Open question. (3) `G_META` (owner, type, size of any valid handle) is not owner-checked (`V:epa_instruct_common.c:6840-6860`). (4) `G_PTR` returns a raw host pointer to the owner (`:6816-6838`); no opcode dereferences guest pointers, but it discloses host layout. (5) Between kernels the table itself is separate, so this rule does not apply there.
- **Status:** verified-in-code

### Claim: Ownership can be handed to another worker or kernel, and afterwards the giver is locked out.
- **Mechanism:** Within a kernel, `G_XFER` (deliver as the receiver's message) and `G_HANDOVER` (move ownership, no delivery) change the owner. The target is validated first and a refused delivery rolls ownership back. Across kernels, `far_next` forwards the current object zero-copy: the sender's entry is detached (generation bumped, so its handle dies) and the receiver's table adopts the same memory under a new handle owned by the receiving worker. Technical term: ownership transfer / move semantics, no shared mutable alias.
- **Where in source:** `V:epa_instruct_common.c:6609-6780` (rollback helper :1036-1040), `:7008-7066`; `V:epa_kernel_hooks.c:1998-2020` (far_next requires ownership); `V:epa_kernel_so.c:3559-3640`, `:5395-5470`; `V:memory/epa_ghs.c:347-437`.
- **Property provided:** An object is writable from one place at a time; passing it moves authority rather than copying it.
- **Demonstrated:** `gm_g_xfer_bad_target_wid`, `gm_g_handover_bad_target`, `gm_g_handover_then_touch`, `gm_g_xfer_receiver_reads`, `normal/gm_ghs_hand_over.e`, `gm_ghs_lend_chain.e`; Security Test Centre ID 76.
- **Limits / assumptions:** Adoption requires both tables to use the default allocator (`V:memory/epa_ghs.c:401`). If the receiver's queue is full the sender is faulted and the payload freed (`V:epa_kernel_so.c:3612-3624`).
- **Status:** verified-in-code

### Claim: New shared memory always arrives zeroed, so a fresh allocation cannot reveal another program's leftovers.
- **Mechanism:** The default GHS allocator is `calloc`; custom allocator output is `memset` to 0; growing an object zeroes the new tail and re-exposed bytes; dynamic-pool cells are zeroed on allocate and release; scratch arenas are `calloc`ed.
- **Where in source:** `V:memory/epa_ghs.c:38-62, 233-236, 451-469`; `V:memory/epa_dynamic_pool.c:309-358` (:330, :356); `V:vm/epa_vm.c:76-83`.
- **Property provided:** No cross-worker or cross-kernel leak through uninitialised allocations.
- **Demonstrated:** `normal/gm_g_alloc_reads_zero.epaasm` (failed on the earlier code, `gm.md` finding 5), `gm_ghs_resize_zero_tail.e`, `T:ctests/test_vm_lbytes_zeroed.c`.
- **Limits / assumptions:** This is zero-on-allocate, not scrub-on-free. Freed GHS payload goes back to the host heap with its contents (`V:memory/epa_ghs.c:295-297`; teardown `V:epa_kernel_so.c:2747`) and is overwritten only on reuse. That protects against other guests, not host-level memory disclosure. The signal mailbox is `malloc`ed unzeroed (`V:vm/epa_worker_state.c:308`) and its sent length is guest-controlled up to capacity (`V:epa_kernel_hooks.c:1221-1226,1254-1258`); whether stale bytes can reach a recipient was not resolved.
- **Status:** verified-in-code (zero-on-allocate); no scrub-on-free exists.

---

## Part D. Messages and process boundaries

### Claim: Programs in different processes communicate by copying messages through a checked gate, and the VM, not the sender, stamps who sent it.
- **Mechanism:** `far_signal` resolves the target kernel by 64-bit UID in a live registry, applies the access list (next claim), then copies the payload into a new GHS object in the target's table owned by the target worker. Sender kernel UID, worker, PID and owner UID are recorded by the VM, not read from the payload. Queues are bounded (1,024 per worker); a full queue faults the sender, not the receiver.
- **Where in source:** `V:epa_kernel_so.c:3108-3290` (`epa_kernel_resolve_far_target`), `:3298-3400` (push, sender UID at :3355), `:5440-5470` (source PID and owner lookup); `V:epa_kernel.h:21`.
- **Property provided:** No shared buffers between processes by default; message origin is authentic to the VM.
- **Demonstrated:** Security Test Centre IDs 54-55 (sender stamps beat contradictory payload claims), 56-58 and 74-75 (reply integrity), 66 and 76 (queue pressure faults only the sender); `T:sanity/normal/cs_xkernel_far_signal_roundtrip.e`, `cs_xkernel_blocking_call.e`.
- **Limits / assumptions:** `local_blocking_call` and signals between workers of one kernel are not ACL-checked (`V:epa_kernel_so.c:3477-3482`): a kernel is one messaging trust domain. Sends to exited or parked targets are soft-dropped, not faulted (`:3147, :3239, :3253`). The OS survey notes many reply-type messages were historically trusted by type rather than sender and are being fixed service by service (`OS:SECURITY_FUZZING.md:203-236`).
- **Status:** verified-in-code

*Analogy:* inter-office mail goes through a mailroom that photocopies the letter and stamps the true sender on the envelope itself.

### Claim: A kernel can publish a guest list of which kernels may call which of its workers; others are refused.
- **Mechanism:** A target image declares ACL routes `(remote kernel uid, local worker)`. A send to an unlisted worker faults the sender with `ACL_ROUTE_DENIED`; a send from a kernel with no route faults `ACL_REMOTE_NOT_ALLOWED`. A worker with privilege 100 can add or revoke routes at runtime. Technical term: per-target ACL, deny-by-default once any entry exists.
- **Where in source:** `V:epa_kernel_so.c:1744-1773` (matching), `:2092-2104` (`kernel_acl_allows`), `:3186-3228` (enforcement and fault codes), `:3930-3946` (privilege gate for dynamic ACL changes).
- **Property provided:** Selective reachability of services across kernels and processes.
- **Demonstrated:** `T:sanity/fault/cs_far_signal_acl_denied.e`, `cs_xkernel_far_signal_acl_denied.e`; Security Test Centre IDs 26-28, 51, 63.
- **Limits / assumptions:** The project's own survey lists these as open (`OS:SECURITY_FUZZING.md` D4, D18, status "suspected"), and my reading of the code agrees with the described mechanism: (1) A target with no ACL entries accepts every sender (`V:epa_kernel_so.c:1771-1773, 3206, 3220`). (2) Static ACL entries match the sender's compiled kernel identity (`local_kernel_uid`, chosen by the image author) as well as its live UID (`:1744-1766`, local identity enabled for static entries). The VM does not reserve names, so route identity is only as strong as control over which images the OS loads and which names it lets them declare; I did not examine the OS launch gate. (3) `EPA_DISABLE_KERNEL_ACL` and `EPA_DISABLE_GSM_ACL` remove enforcement (`:3195-3209`, `:2971`); they exist for benchmarks. (4) Kernel UIDs are 64-bit non-cryptographic hashes; duplicates are rejected at registration (`:2837`), so a collision blocks a second load rather than aliasing.
- **Status:** verified-in-code (mechanism); identity strength is an open design item.

### Claim: Each launched process gets its own namespace and owner identity, and is torn down completely, shared records included.
- **Mechanism:** A process kernel's live UID is a hash of (PID, compiled UID), so two processes can run the same program with different identities; duplicate names are rejected only within one PID. Spawned processes inherit the spawner's owner UID; changing a process's owner is limited to root or same-owner demotion. On retirement the kernel's GHS table is destroyed and every GSM record that kernel owned is deleted. Hypervised groups (PIDs 2000-3999) may communicate only within their group or with the real kernel.
- **Where in source:** `V:epa_kernel_so.c:1306-1311`; `:2837-2858`; `:8141-8200` (`epa_kernel_process_context_set`); `:2364`, `:2747`; `:6378-6384` (`epa_kernel_hv_may_communicate`).
- **Property provided:** Instances do not collide; no shared state outlives a process; group boundaries for hypervised workloads.
- **Demonstrated:** `T:ctests/test_gsm_owned_delete.c`; Security Test Centre ID 73; sanity `sys_process_context_set_owner_unprivileged.epaasm`, `sys_pid_retire_other_unprivileged.epaasm`. No probe found by name for the `HV_ISOLATION` fault (`V:epa_kernel_so.c:3157-3171`).
- **Limits / assumptions:** Login, sudoers and guest/user/root tiers in `D:ELARA_OS_PROCESS_MODEL.md` live in OS E code (`elara.os.process`, `elara.os.user`), outside this note; the VM supplies the owner field and the promotion rule. Retiring a kernel that is executing on the calling thread is deferred and can leak memory (`V:epa_kernel_so.c:2722-2733`).
- **Status:** verified-in-code (VM part); documented-only for the OS login tiers.

### Claim: Guest-loaded programs run with no privilege; only the trusted boot image can hold it, and privileged operations are gated.
- **Mechanism:** Effective privilege is `min(declared, kernel ceiling)` for a kernel at PID 0, else 0. Anything loaded through guest-issued spawn or library import never lands at PID 0, so it runs unprivileged even if its image asks for privilege; hypervised kernels also get none. Gated operations (process spawn/kill, ACL administration, boot staging, video mode, TPM bank lockdown, process-context changes) need privilege 100 or fault `ACL_PRIVILEGE_DENIED`.
- **Where in source:** `V:epa_kernel_so.c:4286-4340`, `:3930-3975`; `V:vm/epa_worker_state.h:358-370`.
- **Property provided:** An application cannot grant itself system powers through its image.
- **Demonstrated:** `T:sanity/fault/sys_process_spawn_unprivileged.epaasm`, `sys_process_kill_unprivileged.epaasm`, `sys_acl_kind{1,2,3}_unprivileged.epaasm`, `ctl_entry_privilege_*`, `ctl_privilege_lock_in_worker`; Security Test Centre IDs 17-36.
- **Limits / assumptions:** Every PID 0 kernel is privileged; their quality is out of scope here. A fault with no registered handler terminates the process, not the VM, except the call-depth case above.
- **Status:** verified-in-code

---

## Part E. Deliberate sharing: GSM

### Claim: When programs must share data, it goes through a named record whose read, write and create rights are checked on every access.
- **Mechanism:** Entries are keyed by a 64-bit hash of a name, with an owner kernel UID, content version, binding counter and reference-counted buffer. A kernel declares per-name rules (name, remote kernel, remote worker, read/write/create mask, scope process/session/global). Every GSM opcode calls `epa_require_gsm_acl` before touching bytes and faults `GSM_ACL_DENIED` on refusal. Updates build a new buffer and publish by one pointer swap, so readers see one complete version. Handles carry the binding counter, so a handle to a deleted name cannot reach the next name in that slot.
- **Where in source:** `V:epa_instruct_common.c:734-780` and call sites (e.g. `:2262, :2515, :6363, :6414, :6546`); `V:epa_kernel_so.c:2964-3050`, `:2024-2040`, `:1795-1993`, `:1960-1986`; `V:memory/epa_gsm.h:100-140`; `V:memory/epa_gms.c:2195-2215`, `:2636-2658`.
- **Property provided:** Controlled sharing between processes; read grant does not imply write grant; no leakage through slot reuse.
- **Demonstrated:** `T:ctests/test_gsm_flip_queue.c` (no torn read, handle survives update, stale handle never reaches a reused slot), `T:ctests/test_gsm_owned_delete.c`; `T:sanity/fault/sys_xkernel_gsm_acl_denied.e`, `normal/sys_xkernel_gsm_acl_allowed.e`, `ctl_loader_gsm_acl_*_fuzz`; Security Test Centre IDs 52, 53.
- **Limits / assumptions:** (1) A name with no declared owner and no ACL is open to every kernel; the first publisher becomes owner (`V:memory/epa_gms.c:2324, 2351`; survey D13/D18). (2) Names are FNV hashes of public strings: secrecy rests on the ACL, not the name. (3) GSM is one process-wide table (`epa_gsm_global()`, `V:epa_kernel_so.c:2654`) in the shared host heap. (4) TPM-encrypted records exist (`EPA_GSM_FLAG_TPM_INLINE_ENCRYPTED`); their strength is out of scope. (5) The project lists cross-PID and create-mask test matrices as pending.
- **Status:** verified-in-code (mechanism and tested denials)

*Analogy:* a records office with a register of who may read or amend each folder; folders are copied or checked in with a new version stamp, never lent.

---

## Part F. Dynamic pools

### Claim: Each worker's growable object pools are private to it, cells are zeroed on allocate and free, and use of a freed cell is refused.
- **Mechanism:** Pools are arrays of fixed-size cells with liveness flags and free/live lists. A non-zero worker may only name its own pools; worker 0 (kernel entry) is exempt. Reads and writes need a live ordinal and a size equal to the element size.
- **Where in source:** `V:epa_instruct_common.c:848-885` ("worker N cannot access target worker M"), `:7240-7250`; `V:memory/epa_dynamic_pool.c:309-436`; `V:memory/epa_dynamic_pool.h:23-35`.
- **Property provided:** Spatial and temporal safety of pool cells; no cross-worker access for ordinary workers.
- **Demonstrated:** Security Test Centre IDs 37-44 (released-slot read/write, double release, out-of-range, invalid swap, forged foreign reference, missing pool; a sentinel cell verified intact after recovery); `T:ctests/test_dynamic_pool_runtime.c`, `test_dynamic_pool_fuzz.c`; sanity `lb_dyn_swap_self_fuzz`, `lb_dyn_grow_capacity_wrap`.
- **Limits / assumptions:** Ordinals carry no generation: after free and reallocation an old ordinal addresses the new occupant (stated in ID 37-38 text). Worker 0 may reach any worker's pool. `lb.md` lists several DYN checks as not probed.
- **Status:** verified-in-code

---

## Part G. Silicon

### Claim: Planned Elara silicon is intended to enforce the same isolation with hardware ownership; this is design and simulation evidence, not a shipped product.
- **Mechanism (as documented):** Each running core owns exactly one reconfigurable memory bank binding; each bank has at most one core owner; ownership transfer is the synchronisation point (drain, invalidate, atomically rebind). GSM/VRAM live in a separate internal L3 SRAM tier with zero-fill-before-allocate. Worker assignment uses generation-safe extents with a scrub mover. Per-kernel GHS tables are the default in the RTL parity bench.
- **Where in source:** `VH:MEMORY_SYSTEM_STATUS.md:11-24, 26, 37, 41`; `VH:CURRENT_SILICON_STATUS.md:107-120`.
- **Property provided:** Hardware-enforced separation not dependent on a C interpreter's correctness.
- **Demonstrated:** The project reports model, directed RTL, synthesis and parity evidence for components, and that all 18 VM/RTL parity pairs match (2026-11-20). I did not examine the RTL. By the status file's own definition, "verified" does not mean wired into the top-level core.
- **Limits / assumptions:** Not a VM property; must not be presented as what the VM does today. Rows say "production top-level core consumption pending" and "final top-level composition pending". No physical silicon is documented in the files I read.
- **Status:** design-intent

---

## Open questions and doc/code disagreements

### Where docs and code disagree (code is newer in each case)
1. `D:ELARA_MEMORY_INTEGRITY.md` (survey dated 2026-10-07; later fixes not folded in) says GHS loads/stores do no owner check (table row, gap 2). Code now enforces it for raw moves (`V:epa_instruct_common.c:1008-1033`; commit `b58361c17`). The same stale statement is in `D:ELARA_VM_SECURITY_TEST_INVENTORY.md` ("Known Gaps" first bullet, coverage rows) and `OS:epa/app/security_centre/TEST_DESCRIPTIONS.md` ID 12. Still true: AT dispatch is exempt; `G_META` is unchecked.
2. Gap 6 "GHS allocations are not zeroed": fixed (`V:memory/epa_ghs.c:38-62, 233-236, 451-469`; commit `a4e068293`). The inventory's "zeroing/scrubbing not currently implemented" is half out of date: zero-on-allocate exists, scrub-on-free does not.
3. Gap 1 `L_ALLOC` silent overflow: fixed (`:7339-7399`; changelog 2026-10-29). `L_SCOPE_ALLOC` still silent.
4. Gap 4 wrapping `RLB_MOV4/LBR_MOV4` check: fixed (`:3701, 3723`; commit `fd8f5cca2`). `T:sanity/coverage/lb.md` still says register operands have "NO CHECK IN THE VM"; code now checks them (`:3650-3654`).
5. "GSM stale handle silently re-points" (table row, gap 11): since 2026-10-28 handles are bound to the name and refresh refuses a mismatched binding (`V:memory/epa_gms.c:2636-2658`). Dynamic-pool ordinals still lack generations.
6. "ctests are not run by make test": `libElaraParallelAssembly/Makefile.in:155-157` now runs `ctest_runner`.
7. `libElaraParallelAssembly/docs/EPA_MEMORY_MODEL.md` (a "semantic contract"): says workers "cannot directly mutate global state" and use OUT queues, but workers publish to GSM directly under ACL; calls `G_PTR` "host only", but the opcode returns a host pointer to the owning guest; says local slots are bounds checked relative to the frame, but the check is worker-wide (`:337-340`); does not mention per-kernel GHS tables or the one-owner rule.
8. `D:ELARA_OS_PROCESS_MODEL.md` presents PID-namespaced kernel names as resolving "transparently"; it omits that static ACL routes also match the sender's compiled name (D4).
9. Not re-checked by me, doc says open: divide-by-zero returns 0 (gap 7); no runaway-worker watchdog, `EPA_FAULT_TIMEOUT` unused (gap 8); typed-ingress validation opt-in and a typed view reading zeros late in a worker (gap 9).

### Open questions for the owner
1. AT dispatch exemption: should the GHS handle in an AT descriptor be required to belong to the requesting worker? No such check at `V:epa_kernel_hooks.c:1340-1395`.
2. ACL identity: what stops a launched application from declaring a kernel name that a service's static ACL admits (D4)? The answer sits in the OS launch/signing path (D12, "Signing is not mandatory yet"). One authoritative statement is needed before any claim of "only authorised callers".
3. Default-open behaviour: no-ACL targets and ownerless GSM names accept everyone (D18). Is a deny-unless-declared production mode planned?
4. Single address space: any memory-safety defect in the C VM (parser, opcode handler, virtual hardware) would bypass all guest-visible isolation. The project has a strong negative-test corpus but no formal verification or independent audit in the files I read; its own inventory calls itself "not a complete vulnerability audit or certification".
5. Is call-depth exhaustion still mapped to HALT_SYSTEM (gap 12), and can an untrusted process stop the whole system that way?
6. Can unzeroed signal-mailbox bytes reach any consumer beyond what the worker wrote?
7. Silicon: which VM properties above (owner check, zero-on-allocate, per-kernel tables) are mirrored in RTL with parity evidence, and which are not yet composed into the top-level core?

### Safe wording for the commercial (derived from the above)
- Defensible today: private state per worker; no raw addresses, handle-plus-generation access; bounds-checked, overflow-safe memory access; single-owner shared objects with hand-over; zero-filled new allocations; deny-by-default sharing once an access list exists; privileges guest-loaded code cannot self-grant; extensive negative testing by the project (project-reported results).
- Do not say: "unhackable", "provably isolated", "hardware-enforced" (silicon design intent only), "no process can ever see another's memory", or that kernel identity cannot be impersonated.

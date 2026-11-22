# Architecture note 02: memory system, inter-process communication and kernel services of the EPA VM

Scope: the architecture view (how it is built and why) of the memory system, messaging, kernel/process services and I/O access of the EPA virtual machine. This note builds on the security-oriented notes in `/home/nyhl/workspace/elara-silicon/infomercials/research/` (01, 02, 04) and does not repeat their isolation audit. Where a fact there is reused it is re-verified against the current source or marked as not re-checked. Open security weaknesses are deliberately not described here; they are referred to only as "see note 01 / 02".

## Conventions, evidence base, status labels

- Source snapshot: `/home/nyhl/workspace/elara.cpp`, HEAD `72c1a9dbf` (2026-11-22), `git status --short` showed a clean tree when I checked. Notes 01/02/04 were written against `cc18443eb` (2026-11-20), so a few line numbers differ from theirs; the numbers here are from my own reads today.
- Path shorthand (all under `/home/nyhl/workspace/elara.cpp/`): `V:` = `libElaraParallelAssembly/src`, `D:` = `libElaraParallelAssembly/docs`, `RD:` = `docs` (repo-root docs), `E:` = `libElaraParallelAssembly/e` (the E compiler), `T:` = `libElaraParallelAssembly/unittests`, `OS:` = `elara-os`, `VH:` = `vhdl`.
- I read code and docs only. I did not build, run any test, or modify the elara.cpp repo. "Tests exist" means a probe, C test or live test file exists in the repo for the behaviour; it does not mean I re-ran it.
- Status labels used on every capability:
  - **[IMPL+TESTED]** enforcing code read by me, and at least one test file for it exists in the repo (not re-run).
  - **[IMPL]** code read, no test found by me for the behaviour as such.
  - **[PARTIAL]** works for some paths or only in the software VM / host; the gap is stated.
  - **[DOC-ONLY / PLANNED]** a doc (or a header comment) describes it and I found no implementing code, or it is silicon design intent.
- Software-VM framing (from note 01, re-confirmed): everything below runs inside one host OS process. Separation is by VM code (tables, checks), not an MMU. Silicon (`vhdl/`) is a separate hardware model that mirrors the VM; it is covered only in "Where it sits in the stack".

## One-page mental model

```
machine (one host process running libElaraParallelAssembly)
 |
 +-- GSM  : ONE named, ACL-gated record store for the whole machine   (65,536 entries)
 |
 +-- process (PID)  : owner uid, session, hv flags, 1..n kernels
      |
      +-- kernel (program image, 64-bit UID)  : up to 256 workers
           |   +-- GHS table : per KERNEL, 65,536 handle slots (generation-stamped)
           |   +-- dynamic pools (declared in the image, owned per worker)
           |   +-- pending-ingress queues : 1,024 messages per worker
           |
           +-- worker (compiled entry point)
                +-- 4 registers, 64 sysargs, 32,768 local words
                +-- hidden call stack (1,024 x 32 B), not addressable by the ISA
                +-- local byte arena (default 64 KiB, bump allocated, scoped)
                +-- ingress ring + metadata ring + egress ring + signal mailbox
```

Naming trap: "Global Handle Space" is a per-kernel table, not a machine-wide one (`V:epa_kernel_so.c:2652` creates one per kernel with `epa_ghs_create(65536, ...)`; header comment `V:memory/epa_ghs.h:132`: "GHS is per-kernel"). "Global Shared Memory" (GSM) is the machine-wide one (`V:epa_kernel_so.c:2654`, `k->impl.gsm = epa_gsm_global()`).

---

## Memory model

### The storage classes as built [IMPL+TESTED unless noted]

| Class | Scope | Lifetime | How it is reached | Source |
|---|---|---|---|---|
| Registers `csc[0..3]` | worker | scratch | opcode operands; clobbered across scheduling boundaries | `V:vm/epa_vm.h:12,15`; `D:EPA_MEMORY_MODEL.md:22-40` |
| Sysargs (64 words) | worker | scratch | indexed latch, bounds-checked per access | `V:vm/epa_vm.h:16,121` |
| Locals (32,768 i32 words) | worker, frame-relative | persist across yields | `SET_LW/LOAD_RL/STORE_LR/MOV_LW/ALU_LW` | `V:vm/epa_vm.h:55,123` |
| Hidden call stack | worker | per call | only `CALL/RET`; frames of 32 B, depth fixed at 1,024 (compile-time `#error` if overridden, static asserts for 32,768 B = eight 4 KiB pages) | `V:vm/epa_vm.h:18-34,74-109,145-146` |
| Local byte arena (`lbytes`) | worker | until reset; scoped sub-lifetimes | `L_ALLOC`, `L_SCOPE_ALLOC/ENTER/LEAVE`, `RLB_MOV*`, `LBR_MOV*`, `LB_LW` | `V:vm/epa_vm.h:149-152`; `V:opcodes/epa_opcodes.x:83-91,134` |
| Local scope marks (4,096) | worker | nested lexical scopes | `L_SCOPE_ENTER/LEAVE` | `V:vm/epa_vm.h:60,153-154` |
| L1 TPM state (8,192 B + 8 GSM-binding records) | worker | until cleared | full-core TPM opcodes (`GSM_TPM_BIND` etc.) | `V:vm/epa_vm.h:160-164`; `V:memory/epa_gsm.h:50-51` |
| Constants (`DATA_BLOCK`) | program image | program lifetime, immutable | `LOAD_CONST id` | `D:EPA_MEMORY_MODEL.md:127-143`; `V:opcodes/epa_opcodes.x:27` |
| Dynamic pools | declared by the image, owned per worker | program lifetime, elements allocated/released | `DYN` opcode (many modes) | `V:memory/epa_dynamic_pool.h`; `V:opcodes/epa_opcodes.x:92,0x0F84 DYNAMIC_POOL` |
| GHS objects | per kernel | alloc to free | handle `(index, generation)`; raw moves, block moves, hand-over | next section |
| GSM records | whole machine | until deleted or owner exits | by name; handle `(slot, binding)` | "Shared memory" |

There is no instruction that takes a host pointer or a raw address. A `G_PTR` opcode exists (see disagreements) but nothing in the ISA dereferences guest-supplied addresses; note 01 searched `epa_instruct_common.c` for this and found none. I did not repeat that grep exhaustively.

### Why it is shaped this way (design rationale, with evidence)

- **Fixed, compile-time-visible sizes.** Call-stack depth (1,024) and frame size (32 B) are architecture constants and a build error if overridden (`V:vm/epa_vm.h:18-34`), because silicon has to mirror them exactly: `VH:MEMORY_SYSTEM_STATUS.md:27-28` lists "Registers, 32,768 locals, 1,024 call frames, 4,096 scope marks" as the silicon static worker layout and "Exact 1,024 x 32-byte VM frame layout, keyed canaries". So the numbers in the VM table above are the hardware contract too.
- **Zero-initialised memory everywhere a guest can see new bytes.** Scratch arena `calloc`ed at worker create and on reset (`V:vm/epa_vm.c:74-83`, `V:vm/epa_worker_state.c:357`); default GHS allocator is `calloc` and the header comment says why ("a new object never shows what an earlier one ... left", `V:memory/epa_ghs.c:38-62`); custom allocators are `memset` (`:236`). Silicon design intent is the same: "zero-fill-before-success" for GSM/VRAM L3 SRAM (`VH:MEMORY_SYSTEM_STATUS.md:41`). Scrub-on-free is not implemented (note 01).
- **Allocation is explicit; there is no implicit heap.** `D:ELARA_STACK_OVERVIEW.md:85` says "No implicit allocation exists." The E compiler emits `L_ALLOC` for locals backed by the arena (`D:EPA_MEMORY_MODEL.md:72-76` describes block-scope reuse of slots and byte spans) and `G_ALLOC` is a separate, owned, recoverable-failure-capable opcode (below).
- **Per-worker pools instead of a shared malloc.** Dynamic pools are declared in the image manifest (`owner_wid, pool_id, element_size, min_free, max_free, grow_by`; `V:epa_program_desc.h:55-63`), so memory a worker can ever grow into is known at load; growth requests go through a bounded system request ring (`EPA_SYSTEM_MEM_QMAX 64`, `V:epa_kernel.h:23,143`). A pool handle packs 8 bits of owner worker, 23 bits of pool id and an "owned" flag (`V:memory/epa_dynamic_pool.h:28-60`). Silicon mirror: "Dynamic pool metadata ... all modes 0..18" verified at component level (`VH:MEMORY_SYSTEM_STATUS.md:33`).

### Sizes that matter for architecture

- Per-worker local arena size is set by the `local_memory_size` attribute (must be > 0, `E:e_parser.c:303-307`); the E compiler's default is **65,536 bytes** (`E:e_emit_epa.c:36,15263-15266`), carried in `ENTRY_START` (`E:e_emit_epa.c:15858-15862`) and loaded as `entry_lbytes_cap` (`V:epa_program_loader.c:598`). The VM falls back to 64 KiB if an image says 0 (`V:vm/epa_worker_state.c:227`). The 16 KiB `EPA_VM_LBYTES_DEFAULT_CAP` (`V:vm/epa_vm.h:62-63`) only applies to a bare `epa_vm_init` with no explicit cap (`V:vm/epa_vm.c:94`).
- Per-worker VM state is large and fixed: by my arithmetic from the struct (`V:vm/epa_vm.h:111-168`: 131,072 B locals + 32,768 B call stack + 16,384 B scope marks + 8,192 B TPM state + small fields) about 189 KB. This matches the source comment "256 worker slots of ~190 KB each (~67 MB)" per kernel (`V:memory/epa_mem_release.h:5-18`), which is why the VM releases never-touched pages with `MADV_DONTNEED` instead of `memset` (`:15-18`). So a kernel costs about 67 MB of address space whether or not its workers are used.
- There is a per-kernel **memory ledger** that totals GHS bytes, live dynamic-pool bytes and owned GSM bytes plus the fixed `sizeof(EpaKernel)` baseline (`V:epa_kernel_so.c:2452-2518`, snapshot API `V:epa_kernel_so.h:251-254`). It is accounting for diagnostics; I found no quota enforcement built on it (the repo's own inventory also says per-process allocation quotas are "not currently defined", quoted in note 02, `INV:66`).

---

## Handles and ownership

### GHS: generation-stamped handles over per-kernel zero-copy objects [IMPL+TESTED]

- **Handle:** 64 bits, low 32 = slot index, high 32 = generation (`V:memory/epa_ghs.h:11-22`). A slot's generation starts at 1 when first handed out, slot 0 is never issued (`V:memory/epa_ghs.c:185-190`), and every free bumps it (`:311`). Every access validates "index in range, slot in use, generation equals" (`:202-219`). Types: `NONE, BYTES, I32, F32, PIXELS, STRING` (`V:memory/epa_ghs.h:25-32`).
- **Entry metadata (beyond type/size/owner):** a user `tag` (u32), a causal **origin** (kernel uid + worker id of the root cause, reset by `far_signal`, preserved by `far_next`), a **previous holder** (moves every hop, so a borrower can return the object), and a `state_id` that is stable across hand-overs even though the handle changes (`V:memory/epa_ghs.h:89-121`). Opcodes expose them: `G_TAG`, `G_ORIGIN`, `G_PREVIOUS` (`V:opcodes/epa_opcodes.x:136,153-154`). This gives pipelines provenance without a kernel-side registry; the E stdlib keeps its own "state_id came from X" records for multi-level lending (comment `:113-118`).
- **Allocation:** `G_ALLOC` (type, size) allocates an object **owned by the allocating worker** and returns `(index, generation)`; the `'GTRY'` marker in `r2` turns failure into a returned error code instead of a fault (`V:epa_instruct_common.c:4907-4935`). `G_ALLOC_L` allocates and fills from the local arena in one step (`:4939ff`). Object size is a `u32` with 0 refused (`V:memory/epa_ghs.c:226`); I found no fixed size cap other than host `calloc` success.
- **Concurrency design:** each table has a reader/writer lock; byte accessors take the shared side, anything that changes the table takes the exclusive side (`V:memory/epa_ghs.h:141-147`). An **Atomic-Task dispatch freeze** holds the shared side for the whole dispatch and lets AT items resolve handles lock-free; in that window alloc/free/resize/transfer return `EPA_GHS_ERR_FROZEN` (`:150-164`). This is the stated reason eight AT threads can stage weight rows without serialising on the table.
- **Resident flag:** `EPA_GHS_F_RESIDENT` pins an object's cache lines in silicon; in the VM "no effect on any result" (`V:memory/epa_ghs.h:74-78`).
- **Defined but unused flags [DOC-ONLY / PLANNED]:** `EPA_GHS_F_PUBLIC_READ` ("any worker may read") and `EPA_GHS_F_GLOBAL_CACHE` are defined with semantics described as "enforced by kernel, not by GHS" (`V:memory/epa_ghs.h:59-72`). `epa_ghs_update_flags` has no callers in the repo (my grep over `*.c`, `*.cpp`, `*.h`; the only users of `get_flags` read the resident bit and tests), and no opcode path reads PUBLIC_READ. Treat them as reserved.

### Ownership: one owner worker per object [IMPL+TESTED]

- **Owner = worker id within the kernel** (`epa_ghs_meta_t.owner`, `V:memory/epa_ghs.h:48-55`).
- **Raw reads/writes/block moves require the caller to be the owner** (`vm_ghs_require_raw_owner`, `V:epa_instruct_common.c:1005-1034`; result `EPA_GHS_ERR_NOT_OWNER` = -9). Lifetime-changing opcodes (`G_FREE`, `G_XFER`, `G_RESIZE`, `G_PTR`, `G_RECAST`, graphics spans) use `epa_ghs_require_owner`. Note 01 holds the detailed list and the exemptions; not repeated.
- **Hand-over operations (the design's way to share without aliasing):**

| Operation | Effect | Source |
|---|---|---|
| `G_XFER`, `G_XFERX` | give the object to another worker **of the same kernel** and deliver it as that worker's ingress message; refused delivery rolls ownership back | `V:epa_instruct_common.c:1036-1040 (rollback helper)`, `:6609-6780`; `V:opcodes/epa_opcodes.x:149-150` |
| `G_HANDOVER` | move ownership to another local worker **without** delivering an ingress; a message normally tells the new owner; records the giver as "previous holder" | `V:epa_instruct_common.c:7008-7036`; `V:opcodes/epa_opcodes.x:138` |
| `G_KEEP` | keep the current ingress object past the round (it would otherwise be freed at round end) | `V:epa_instruct_common.c:6981-7002` |
| `far_next` | forward the current ingress object to a worker of **another kernel/process**: sender's entry is detached (generation bumped, payload memory kept), the receiver's table adopts the same memory under a new handle | `V:epa_kernel_hooks.c:1998-2028`; `V:epa_kernel_so.c:3559-3630`; `V:memory/epa_ghs.h:191-228` |
| `far_signal` (not a hand-over) | copies bytes; receiver gets a fresh object | "Signals and messaging" |

- **Round lifetime:** the object delivered as a worker's current ingress is auto-freed when the worker next waits for data if the worker still owns it (`worker_release_current_ghs_if_owned`, `V:epa_instruct_common.c:927-955`); `G_KEEP`, `G_XFER`, `G_HANDOVER`, `far_next` clear the "current" claim so it is not freed. This is the in-VM form of the "ownership moves with the packet, nobody frees a packet they forwarded" idea. The silicon mirror lists "worker-round current-GHS auto-release for untransferred owned payloads, transferred no-free semantics" (`VH:MEMORY_SYSTEM_STATUS.md:40`).
- **Why detach/adopt is two calls:** "each only ever locks one table at a time ... no cross-table lock ordering, no deadlock risk" (`V:memory/epa_ghs.h:191-196`). Adoption requires both tables to use the default allocator (`:213-218`), true for every production call site per that comment.
- **Typed pipelines without realloc:** `far_signal_with_defined_size` allocates the destination object with room for the largest type used later in a `far_next` pipeline; `G_RECAST` then "just confirms the padding is big enough" and changes the tag, no copy (`V:memory/epa_ghs.h:297-310`; `V:epa_kernel_so.c:3291-3297`; `V:epa_instruct_common.c:7039-7064`). A too-small defined size faults the sender with `FAR_SIGNAL_SIZE_TOO_SMALL` (`V:epa_kernel_so.c:3326-3338`).
- **Tests (repo, not re-run):** `T:ctests/test_ghs.c`; probes `T:sanity/fault/gm_g_free_stale_gen.epaasm`, `gm_gr_mov4_not_owner.epaasm`, `gm_g_xfer_not_owner.epaasm`, `gm_g_handover_then_touch.epaasm`; `T:sanity/normal/gm_g_alloc_reads_zero.epaasm`, `gm_g_alloc_table_full.epaasm`, `gm_ghs_hand_over.e`, `gm_ghs_lend_chain.e`, `gm_ghs_origin_previous_chain.e`.

### What owner means across kernels

There is no "owner" relation across kernels for GHS: tables are separate, so a handle value from another kernel is meaningless in this one (note 01). The only cross-kernel object movement is `far_next` (zero-copy, move semantics) or a byte copy via `far_signal`.

---

## Shared memory

### GSM: one machine-wide, named, ACL-gated record store [IMPL+TESTED]

- **Structure:** one table of 65,536 entries (`V:memory/epa_gms.c:2106-2110`; every kernel's `impl.gsm` points at it, `V:epa_kernel_so.c:2654`). An entry has a 64-bit **name uid**, an **owner kernel uid**, `size_bytes`, a **version** counter (`generation`), a **binding** counter, flags, and a reference-counted byte buffer (`V:memory/epa_gsm.h:102-136`). Names are 64-bit hashes (the doc says FNV-1a-64 of the string; `D:EPA_INTER_PROCESS_SIGNALS.md:43-49`).
- **Consistency design:** an update builds a new buffer beside the old one and publishes it with one pointer swap plus a version bump; readers copying the old buffer finish on it, so "a read never sees half of an update, and an update never waits for readers" (`V:memory/epa_gsm.h:118-125`). Each entry has a FIFO ticket gate so readers and writers are served in arrival order, never starved (`:126-132`). `GSM_READ_BLOCK_L` is described as "one locked ... call ... always the complete pre- or post-swap block, never torn" (`V:opcodes/epa_opcodes.x:172`). Tests: `T:ctests/test_gsm_flip_queue.c` per note 01.
- **Handles:** a handle is `(slot, binding)`. The binding changes only when a slot is bound to or unbound from a name, so a content update does not invalidate handles but a delete or slot reuse always does (`V:memory/epa_gsm.h:107-112`; revalidation `:316-323`).
- **Opcodes:** `GSM_PUBLISH_L` (one opcode with several modes: publish/update from the local arena, set flags, allocate a video frame, draw into it, VRAM descriptor, delete; mode is encoded in `r3`/size, `V:epa_instruct_common.c:6075-6180`), `GSM_TRY_PUBLISH_L` (recoverable variant), `GSM_GET`, `GSM_META`, `GSM_READ4`, `GSM_READ_BLOCK_L`, `GHS2GSM_COPY_L` (at most 1,024 B per call, `V:memory/epa_gsm.h:407`), `GHS_COPY_GSM_NAMED_L`, `GSM_ACL` (`V:opcodes/epa_opcodes.x:168-192`).
- **Access control model:** every GSM opcode first calls `epa_require_gsm_acl` (`V:epa_instruct_common.c:734`) which runs `epa_kernel_gsm_acl_check` (`V:epa_kernel_so.c:2964-3040`). Rights are declared by the **owning kernel** in a `gsm_acl { ... }` block: name, remote kernel, remote worker (by name, so ordinals can move between versions), access mask read/write (`EPA_GSM_ACL_ACCESS_READ 1, WRITE 2`), and **scope** (`V:epa_program_desc.h:69-89`; E syntax at `D:EPA_INTER_PROCESS_SIGNALS.md:156-188`).
- **Scopes (how one logical name becomes many records):**
  - `process` (default for a listed name): stored under `namespace_uid(pid, name)`, so each process gets its own copy of the same logical name;
  - `global`: one system-wide record (boot metadata, clock block);
  - `session`: one copy per GSM session, derived by salting the name with the session id; session 0 (the console) uses the plain name (`V:epa_kernel_so.c:1780-1816`; field `EPA_PROCESS_FIELD_GSM_SESSION`, `V:epa_kernel.h:117-123`, writable only by root while the process is still staged).
  - Unlisted names are described as "internal to the creating local kernel" (`D:EPA_INTER_PROCESS_SIGNALS.md:170`). Note 01 records that default-open behaviours exist for ownerless names; see there.
- **Lifetime coupling to processes:** when a process ends, every GSM record its kernels own is deleted (`kernel_release_owned_gsm`, `V:epa_kernel_so.c:2360`, called from `epa_kernel_pid_retire` at `:8784` and from the prune path `:2431-2440`). Reason recorded in the repo: a dynamic kernel's uid is PID-derived and never returns, so its entries would otherwise be unreachable and block the next instance's global names (`RD:ELARA_MEMORY_INTEGRITY.md:44`).
- **GSM is also the display/VRAM path:** records can carry flags `IO_READABLE`, `VIDEO_FRAME`, `VRAM_DESCRIPTOR`, `TPM_INLINE_ENCRYPTED` (`V:memory/epa_gsm.h:138-143`); v2 video frame header is 72 bytes (`:12`). The frame authority publishes the video port directory and runtime state as GSM records (`OS:epa/io/frame/frame_io_authority.e:104,159,177-178`).
- **TPM-inline-encrypted records:** each worker's L1 TPM state can bind up to 8 GSM names so normal GSM opcodes transparently encrypt/decrypt (`V:vm/epa_vm.h:155-164`; opcodes `GSM_TPM_BIND` etc., `V:opcodes/epa_opcodes.x:316-322`). Strength is out of scope here.
- **Silicon:** the VM table lives in the host heap; silicon places every GSM header, payload and VRAM allocation in a separate internal L3 SRAM tier (first FPGA target 128 MiB, first commercial ASIC target 16 GiB, `VH:GSM_L3_SRAM.md:36-37`) with a fixed 64-byte header and shadow-generation swaps (`VH:MEMORY_SYSTEM_STATUS.md:41-42`). Status there is "Verified supporting components ... firmware handoff and broader OS policy integration pending" [PARTIAL, hardware model only].
- **Tests (repo, not re-run):** `T:ctests/test_gsm_flip_queue.c`, `test_gsm_owned_delete.c`, `test_gsm_tpm.c`, `test_ghs2gsm.c`; probes `T:sanity/fault/sys_xkernel_gsm_acl_denied.e`, `T:sanity/normal/sys_xkernel_gsm_acl_allowed.e`, `ctl_loader_gsm_acl_*_fuzz.epaasm`.

### Choosing between GHS and GSM (the design in one sentence each)

- GHS: private-by-default, per-kernel, **moves** between owners, good for payloads in flight and zero-copy pipelines.
- GSM: deliberately shared, **named**, many readers, versioned, survives individual messages, good for status/config/frames; bounded by its owner's lifetime and ACL.

---

## Signals and messaging

### Primitives [IMPL+TESTED unless noted]

| Primitive | Opcode (hex) | Semantics | Source |
|---|---|---|---|
| `far_signal` | `FAR_SIGNAL` 0x28 | copy bytes to a worker of any kernel; fire-and-forget; target object created in the destination kernel's GHS | `V:opcodes/epa_opcodes.x:71`; `V:epa_kernel_hooks.c:1672-1858` |
| `far_signal_with_defined_size` | `FAR_SIGNAL_SIZED` 0x29 | same, destination object padded for later recast | `:72`; `V:epa_kernel_so.c:3298-3340` |
| `far_signal_try` | `FAR_SIGNAL_TRY` 0x48 | recoverable variant: routing/backpressure failure does not fault sender, `r3 = queued` | `:128` |
| `far_next` / immediate | `FAR_NEXT` 0x2A, `FAR_NEXT_IMMEDIATE` 0x2E | zero-copy forward of the current ingress object | `:73,77` |
| `blocking_signal` / `signal_reply` | 0x2B / 0x2C | request + two-word reply; sender parked | `:74-75`; `D:EPA_INTER_PROCESS_SIGNALS.md:192-213` |
| `blocking_call` / `return_ghs` | 0x7C / 0x7D | request + byte-payload reply copied back into the caller's own local buffer | `:207-208`; `D:...:215-239` |
| `local_blocking_call` | 0x7E | same-kernel blocking call | `:209`; `D:...:241-243` |
| `host_signal` | `HOST_SIGNAL` 0x1B | deliver the worker's mailbox bytes to the C++ host (not another kernel) | `:52`; `V:epa_kernel_hooks.c:1238-1292`; `D:...:252-254` |
| `signal` / `sync` | `SIGNAL` 0x1A, `SYNC` 0x18 | worker-to-own-kernel wake / callback | `:49-51` |
| `SM_PUT` | 0x2D | write into the worker's signal mailbox | `:76` |

A message is "bytes plus a 32-bit tag" (note 02, `payload_tag`). `payload_tag == 0xffffffff` on `far_signal` means "patch the current ingress payload with this header and send the whole thing" (`V:epa_kernel_hooks.c:1770-1810`), the mechanism behind `far_signal_current_payload`.

### Addressing and names [IMPL+TESTED]

- **Kernel identity:** every kernel declares a name with `kernalId("...")`; the E compiler hashes it to a 64-bit UID (FNV-1a-64) at compile time and the UID travels in the image as a `KERNEL_ID` manifest record (`D:EPA_INTER_PROCESS_SIGNALS.md:43-51`; `D:ELARA_STACK_OVERVIEW.md:139-147`; `V:opcodes/epa_opcodes.x:398`). `far_signal` no longer depends on runtime string assembly (`D:ELARA_STACK_OVERVIEW.md:146`).
- **Process selector:** the 64-bit UID is split across `csc[0]`/`csc[1]`; `csc[2]` says how to interpret it: `0` = look up globally then fall back to the PID-1 shared-library namespace, `0xffffffff` = the sender's own PID, any other value = that literal PID (`D:EPA_INTER_PROCESS_SIGNALS.md:55-61`). For a non-zero selector the live UID is `epa_kernel_namespace_uid(pid, local_uid)`, an FNV-1a-64 over (pid, uid), so one program name coexists in many processes; names are unique only within a PID (`:91-109`; `V:epa_kernel_so.h:70`). `uid = 0` with a PID targets that process's first registered kernel (`:111-119`).
- **Worker names:** the compiler emits `RESOLVE_WORKER` (`V:opcodes/epa_opcodes.x:129`) to map a stable worker-name hash to the live ordinal; absent or ambiguous names give `UINT32_MAX` and the following transfer faults rather than falling through to a default worker (`D:EPA_INTER_PROCESS_SIGNALS.md:65-87`; constant `EPA_WORKER_ORDINAL_NOT_FOUND`, `V:epa_kernel_so.h:78`). Probes: `T:sanity/normal/cs_resolve_worker_unknown.epaasm` exists; the "fail-closed on the following transfer" part has no probe that I found (note 02 also found none).
- **ACL declaration** (concept only; weaknesses are in notes 01/02): the target kernel declares `acl { "sender.kernel" -> worker_name; }`; it is compiled to `ACL_ALLOW` records (`V:opcodes/epa_opcodes.x:399`), plus runtime grants through a privileged dynamic-ACL authority (`D:EPA_INTER_PROCESS_SIGNALS.md:139-152`; `RD:ELARA_OS_OVERVIEW.md:65-75`).

### Routing: there is no router component [IMPL+TESTED]

A cross-kernel send is resolved inline by `epa_kernel_resolve_far_target` (`V:epa_kernel_so.c:3108-3275`):

1. look the target UID up in the live registry (an exited spawned process is a soft drop; an unknown UID is an error return from the send, which the opcode reports as a failure);
2. hypervised-group check (`epa_kernel_hv_may_communicate`, below);
3. choose the worker: explicit ordinal (ACL-checked) or, if the target has ACL entries, the first route for this sender, else the target's default ingress worker;
4. a target worker parked awaiting its process's fault handler, or one whose process has ended, is a **soft drop** (sender not faulted); a closed ingress of a still-running core kernel faults the sender.

"Router" in the code means the **hypervisor router** for guest groups (`V:epa_kernel_so.c:6370-6383`) and, in the OS, the PID-3 shell router app (`RD:ELARA_OS_PROCESS_MODEL.md:14`).

### Queues and bounds (diagram of the data path) [IMPL+TESTED]

```
sender worker lbytes ──(bounds-checked copy, non-wrapping)──> malloc copy, padded to 4 B
        │                                                              │
        │                                        pending queue of target worker
        │                                        EpaIngressQ, 1,024 msgs / worker
        │                                        (multi-producer, push_mu)
        │                                                              │
        │                         target kernel's management thread: epa_kernel_drain_ingress
        │                         (stops for a worker whose ring has < 4 free words: backpressure)
        │                                                              │
        │                                    new GHS object in TARGET kernel's table, owner = worker 0,
        │                                    then transferred to the destination worker
        │                                                              │
        │                       4 words (count=1, idx, gen, len) pushed on worker's inq ring
        │                       + 5-word metadata record (source kernel uid, worker, pid, owner uid)
        │                                                              ▼
        └── sender continues                                  worker wakes from WAIT_FOR_DATA
```

Sources: pending queue and push `V:epa_kernel.h:21,310-341`, `V:epa_kernel_so.c:4774-4830`; drain `:6886-7030` ("Only this kernel's own management thread ever drains"); delivery `:5207-5340`; ring check `epa_ring_space(inq) < 4` at `:5326-5327` and in drain `:6966-6969`; metadata words `V:vm/epa_worker_state.h:315`.

- **Two bounded stages.** (1) the pending queue holds 1,024 messages per worker (`EPA_INGRESS_QMAX`, `V:epa_kernel.h:21`); (2) the worker's own `inq` ring is sized from the entry's `in_words` attribute, default **256 words** (`V:../e/e_semantic.c:7918`), at 4 words per delivered message, so about 64 delivered-but-unread messages at the default (derived by me from `V:epa_kernel_so.c:5326-5337`). When stage 2 is full the drain stops for that worker and leaves the message in stage 1 (`:6966-6969`) instead of faulting.
- **Full pending queue.** A worker-originated `far_signal` waits up to about 200 ms (200 retries with 1 ms sleeps) and then faults the **sender** with `ACL_TARGET_QUEUE_FULL`; the receiver is faulted only if the sender is the trusted host (`V:epa_kernel_so.c:3350-3395`, `:4803-4816`). Per-sender policy `signal_full_policy` can instead return immediately (`TRY`) or count an intentional drop (`DROP`); `SIGNAL_LAST_RESULT` (VM_STATE 15) lets the sender see whether it queued (`V:vm/epa_worker_state.h:208-210,98-104`; `RD:ELARA_SIGNAL_QUEUE_FULL_AUDIT.md:5-27`). Sites that carry a GHS handle or expect a reply stay faulting by design (same doc, table).
- **Mailbox.** Each worker also has a `signal_mailbox` byte buffer (default 128 bytes, `V:../e/e_semantic.c:7920`) written by `SM_PUT` and read by the host-facing `signal`/`host_signal` hooks (`V:epa_kernel_hooks.c:1209-1236`).
- **Tests:** `T:sanity/normal/cs_xkernel_far_signal_roundtrip.e`, `cs_xkernel_blocking_call.e`, `cs_local_blocking_call_roundtrip.e`, `cs_signal_full_try_drop.e`; `T:sanity/fault/cs_signal_full_default_faults.e`, `cs_far_signal_payload_wrap_fuzz.epaasm`; `T:tests/signal_full_policy.e` (OS-level E test, per `RD:ELARA_SIGNAL_QUEUE_FULL_AUDIT.md:53-58`).

### Identity on every message [IMPL+TESTED]

The VM stamps the sender's kernel UID, worker id, PID and owner UID beside the payload at delivery (`V:epa_kernel_so.c:5309,5355-5360`); the worker reads them through read-only builtins (`ingress_source_*`, `D:EPA_INTER_PROCESS_SIGNALS.md:123-135`). `signal_reply` and `return_ghs` use that stamp as the implicit reply address. Detail of the integrity argument is in notes 02/04 and is not repeated.

### Blocking calls and what happens when the other side dies [IMPL+TESTED]

- `blocking_signal` records, on the caller, the exact (kernel UID, worker) the message landed on, then parks the caller; `signal_reply` is validated against that record, mismatches fault the replier with `SIGNAL_REPLY` (`D:EPA_INTER_PROCESS_SIGNALS.md:192-213`; `V:epa_kernel_so.c:3632-3740`).
- **No timeout exists on a blocked caller** in the code I read (note 02 says the same); instead the VM wakes waiters in two situations: when a callee process is retired (`kernel_fail_waiters_of_worker`, `V:epa_kernel_so.c:5633`, called at `:8793` in `epa_kernel_pid_retire`), and when a faulted callee worker is rewound (waiter woken with a failed reply, `RD:ELARA_OS_APP_FAULT_HANDLING.md:107-111`).
- Replies to an exited kernel are soft drops (`VH:CURRENT_SILICON_STATUS.md:23-27`, dated flags 2026-11-14).

### Kernel event system: what the doc says vs what exists [DOC-ONLY / PLANNED for the tiers]

`D:KERNEL_EVENT_SYSTEM.md` describes a four-tier topology (GPU kernel, single-machine cluster master, LAN, WAN) and a "Kernel Event Record" with kinds `RUN, IDLE, NEED_DATA, NEED_SHARD, HALT` returned from each CUDA kernel invocation (`:16-26,77-92`). I grepped `*.c *.h *.cpp *.cu *.e *.em` for `NEED_SHARD` / `NEED_DATA` and found nothing implementing it; `EPA_SCHED_CUDA_HOTIDLE` exists as an enum value (`V:epa_scheduler.h:15`) but the scheduler factory only maps `EPA_SCHED_DEBUG` and `EPA_SCHED_GLOBAL_POOL` (`V:epa_kernel_so.c:7036-7045`), and `V:cuda/` holds one smoke test file. The code's real "event" mechanisms, which the doc does not describe, are:

- the **kdbg event stream** (`BREAK, TRAP, EXCEPT, SIGNAL, EGRESS`, `V:epa_kernel.h:26-32`), used by the host debug bridge;
- **fault events** delivered to per-process handlers (`EpaFaultEvent` v2, magic `EPFE`, `V:epa_kernel_so.c:131-134`);
- the OS-level `ProcessLifecycleEvent` pushed to `elara.os.entry` when a process is terminated (`V:epa_kernel_so.c:8839-8870`; type in `OS:epa/registry/process/process_lifecycle_protocol.em`);
- scheduler wake / idle behaviour: workers park at `WAIT_FOR_DATA`, the pool idles on a condition variable with a 15 ms wait (`V:epa_sched_global_pool.c:57,1758-1810`). Not "run-to-event on a GPU" but the same "no busy-wait" intent.

---

## Process model and groups

### Hierarchy and where state lives [IMPL+TESTED]

Machine → process (PID) → kernel → worker. The process registry node holds PID, owner uid, session pid, parent pid, app id, hypervisor flags (`hvpriv`, `hvgroup`, `hvfuzz`), GSM session, a process-private "user value", the kernel list, and (for a spawned process not yet started) the staged module and staged libraries (`V:epa_kernel_so.c:222-259`). Kernel UIDs of non-host processes are namespaced by PID (`V:epa_kernel_so.h:70`).

### PIDs

| Range | Meaning | Source |
|---|---|---|
| 0 | host-created "real kernels" (the firmware/core set); also the auto-assign sentinel in a spawn request | `V:epa_kernel_so.c:7885-7893`; `RD:ELARA_OS_PROCESS_MODEL.md:11` |
| 1 | shared-library namespace (`dynamic_import_global`), never retired | `V:epa_kernel_so.h:90`; `V:epa_kernel_so.c:7880-7884,8729-8733`; `RD:...:90-92` |
| 2..999 | OS-assigned fixed processes: 2 HID, 3 shell router, 4 service manager, 5 network manager, 6 graphics probe, singletons from 8 | `OS:epa/registry/process/process_protocol.em:1420-1432` (OS code, not VM) |
| 2000..3999 | hypervised machines: group N main kernel at 1998+2N, its library at the next PID, up to 1,000 groups | `V:epa_kernel_so.h:92-95`; `OS:PROCESS_MANAGEMENT.md:162-166` |
| 4000+ | dynamically assigned application PIDs; the VM allocator takes the next free PID at or above 4000 | `V:epa_kernel_so.h:96`; `V:epa_kernel_so.c:1496-1513` |
| last dynamic | 30,000,000 (OS refuses past this) | `OS:epa/registry/process/process_protocol.em:1446-1452` |

### Process lifecycle [IMPL+TESTED]

1. **Spawn** (`PROCESS_SPAWN`, privileged, worker privilege >= 100): takes a bundle already staged in a GHS object; PID chosen/validated (PID 1 refused, duplicates refused); image unwrapped from `ELXPE001` or taken as a raw `EPABNDL1` bundle; owner uid inherited from the spawner (`V:epa_kernel_so.c:7845-7900`; opcode `V:opcodes/epa_opcodes.x:220`). Process authority steps in `RD:ELARA_OS_PROCESS_MODEL.md:22-36`.
2. **Registered but not running ("staged").** The spawner finishes bookkeeping (owner, parent, session, app id, hypervisor flags) with `PROCESS_CONTEXT_SET`, then writes `ACTIVATE = 1` once; only then are the process's kernels (libraries first) admitted to the scheduler (`V:epa_kernel.h:87-96`; `V:epa_kernel_so.c:7968-7975,8249`; staged module `:244-253`). Rationale in the header comment: without it the new process "could run -- and read its owner uid as root -- before the spawner had assigned it".
3. **Running.** A kernel's entry (worker 0) runs first; other workers are created at load but start halted/blocked until the kernel executes `start_worker`/`ENTRY_EXEC` (comment at `V:vm/epa_worker_state.c:237-251`). A worker then loops: run a round, `WAIT_FOR_DATA` (park until a message arrives), repeat. Scheduling is by the global pool (below).
4. **Dynamic libraries:** `DYNLIB_IMPORT` local mode loads the library kernel into the caller's PID; global mode loads it into PID 1; `DYNLIB_IMPORT_PID` loads into a staged PID (`V:epa_kernel_so.h:98-109`; `RD:ELARA_OS_PROCESS_MODEL.md:72-92`).
5. **End of process** (any route: `PROCESS_KILL`, a fault with no handler, handler's terminate decision, natural exit) goes through `epa_kernel_pid_retire` (`V:epa_kernel_so.c:8722-8830`): remove kernels from registries and drop their dynamic ACL routes; remove the fault-handler registration, fault history and fault-observer entries; delete every GSM record the kernels owned; wake anyone blocked on those workers; destroy the kernels (a self-retire is left unfreed until the call returns, `:8815-8830`); then `ProcessLifecycleEvent(terminated)` is pushed to the OS entry kernel (`epa_kernel_terminate_pid_with_lifecycle_notify`, `:8839-8870`).
- **Tests (repo, not re-run):** `T:sanity/normal/sys_process_spawn_lifecycle.epaasm`, `sys_process_spawn_refusals.epaasm`, `sys_process_kill_spawned.epaasm`; `T:sanity/fault/sys_pid_retire_*`, `sys_process_spawn_unprivileged.epaasm`; `T:ctests/test_gsm_owned_delete.c`.

### Scheduling [IMPL; slicing tested only indirectly]

One **global thread pool** (default size 4 x online CPUs) schedules every kernel; three strict-priority tiers: video (0), disk I/O (1), other (2) (`V:epa_sched_global_pool.h:36-52`; `V:epa_sched_global_pool.c:55-61`). A thread runs a claimed worker for at most **262,144 instructions**, rechecks incoming messages every 256 instructions, and re-queues it (`:1411,1438`); in-flight workers per kernel are clamped between 4 and 16 (`:60-61`). Same-kernel concurrency means GHS locking above is real. This is fairness, not a quota (note 02). `V:threads/epa_thread_pool.c` is the Atomic-Task batch pool, not the worker scheduler.

### Faults: three policies, optional per-process handler [IMPL+TESTED in part]

(Entirely from `RD:ELARA_OS_APP_FAULT_HANDLING.md`, whose header states it is "what the VM actually does ... not a roadmap", cross-checked below.)

| Policy | No handler registered | Handler registered | Source |
|---|---|---|---|
| RECOVERABLE | auto-cleared, worker continues in place | worker parked, handler decides | `RD:...:35-42` |
| RESETTABLE | **the process is terminated** | parked; "recover" rewinds the worker to its ingress wait, `static` state kept | `V:epa_kernel_so.c:770-795` |
| HALT_SYSTEM | kernel marked faulted | same | only `call_stack_corrupt` per the doc (`:27-28`) |

- Every VM-originated fault is RESETTABLE except call-stack corruption (doc `:25-28`); the fault-code table is `V:vm/epa_worker_state.h:204-223,336-358`.
- A parked worker's ingress keeps accepting messages and senders are not faulted for a parked target (soft drop once its queue fills) (`V:epa_kernel_so.c:3099-3106,3237-3258`).
- If the handler cannot be reached (full mailbox, retired, the faulting worker is the handler) the default applies immediately and is tagged `/HANDLER-UNREACHABLE` (`V:epa_kernel_so.c:735-760`). A decision deadline defaults to **5,000 ms** (`V:epa_env_flags.c:29-34`); after it RECOVERABLE clears and RESETTABLE soft-recovers, never terminates (doc `:66-74`).
- Each process keeps the last **32** faults with their outcomes (`V:vm/epa_worker_state.h:212`); up to **16** privileged observers can subscribe to every fault in the system (`V:epa_kernel_so.c:334`); event record `EpaFaultEvent` v2 is 132 bytes including a 64-byte message (doc `:78-97`; `V:epa_kernel_so.c:131-134`). Decisions carry the fault's sequence number so a late decision cannot clear a newer fault (doc `:88-92`).
- Handler decisions are accepted only from the registered handler's worker and only from a process about itself (doc `:116-117,142-146`).
- **No silent drops** (`RD:ELARA_OS_NO_SILENT_DROPS.md`) is an OS-code discipline, not a VM mechanism: a worker that receives a message and does nothing must (1) reply with an error status if a reply route exists and (2) call `os_drop(reason, text)` which raises a RECOVERABLE fault (`OS:epa/common/drop_report.em:1-30`; about 830 lines containing `os_drop(` under `OS:epa`, counted by me with grep). It exists because "every serious hang found on 2026-10-05 had the same shape": a handler found nothing to do and returned with no reply and no fault. The checker `OS:tools/os_drop_check.sh` needs a booted OS (`RD:ELARA_MEMORY_INTEGRITY.md:59`); [IMPL (convention + tooling), live-run evidence not re-checked]. The VM itself has deliberate soft drops (dead/parked targets), which are the counterpart: the target's process is gone so there is nobody to report to.
- Tests: `T:tests/fault_monitor_recoverable.e`, `T:tests/signal_reply_after_recoverable_fault.e`; handler recovery, deadline and resettable-rewind paths need a live OS run per the repo's own inventory (note 02: `INV:19-20,155`).

### Hypervised groups [IMPL; direct isolation probe not found]

- **What it is:** processes can be marked `hvpriv` (their kernels hold no privilege; every privileged opcode exits to a registered hypervisor service instead of running or faulting) and/or `hvgroup` N (every send and lookup exits to a registered hypervisor router that delivers or drops it) (`V:epa_kernel.h:99-115`; exit/decision records `V:vm/epa_worker_state.h:137-186`: decisions `COMPLETE, REFUSE, DELIVER, DROP`). Only the real kernel (PID 0, non-hypervised, with process-launch privilege) may set these flags (`V:epa_kernel.h:99-108`).
- **Isolation rule in code:** `epa_kernel_hv_may_communicate`: same group may talk; a group's main kernel (even PID in 2000..3999) and the real kernel may talk; different groups never do, and a cross-group send is a real `HV_ISOLATION` fault, "never an exit", even if the router asks to deliver (`V:epa_kernel_so.c:6366-6383,3157-3172`; `V:vm/epa_worker_state.h:336-343`). `hvfuzz` marks a fuzz subject whose foreign sends are silently dropped as routes, never faulted (`:3159-3166`).
- **OS side:** the hypervisor authority `elara.os.hypervisor` (`OS:epa/registry/hypervisor/hypervisor.e`) answers exits; `hvrun [-g group] command` launches a guest hypervised, groups 1..1000 are root-only, and the guest's own output stays in the group (`OS:PROCESS_MANAGEMENT.md:133-166`).
- **Tests:** the sanity suite has privilege-denial and flag probes (`T:sanity/fault/sys_process_context_set_hvpriv_unprivileged.epaasm`, `..._hvgroup_unprivileged.epaasm`, `sys_vm_state_hv_decide_*`; `T:sanity/normal/sys_process_context_hv_flags_real_kernel.epaasm`). I found no probe that drives a cross-group send and expects `HV_ISOLATION` (same as note 02). Silicon carries "hypervisor exits" as open (`VH:CURRENT_SILICON_STATUS.md:92-96`).

---

## Device/IO access

### Principle [IMPL]

A VM program has no system calls and no raw device or memory addresses (`D:ELARA_STACK_OVERVIEW.md:40-45`; `OS:APPLICATION_TYPES.md` lines cited in note 04). The ISA has opcode families for memory, signals, processes, TPM, video and eUCI, but a normal program reaches devices only by **sending typed messages to an authority kernel**, which is itself an EPA program (`RD:ELARA_OS_OVERVIEW.md:3-5,25`: "Each OS service is an independent EPA kernel called an authority ... No authority shares mutable memory with another"). The edge of the VM is a small set of host-boundary mechanisms.

### The host boundary [IMPL+TESTED in part]

```
 app kernel --far_signal--> authority kernel (e.g. elara.os.io_chipset.block)
                                  |   host_signal (mailbox bytes out)        ^ epa_kernel_ingress_push (host as sender,
                                  v                                          | EPA_HOST_KERNEL_UID, to a fixed worker)
                             C++ host (ElaraOsEpaVmHost, USB proxy, presenter, ...)
                                  |  BRPC / ext-logic
                             virtual IO chipset (Python today) / real chipset over eUCI (planned)
```

- **Out:** `HOST_SIGNAL` copies the worker's mailbox (up to the kernel's declared `signal_mailbox_size`) into a "last host signal" buffer and invokes a host callback (`V:epa_kernel_hooks.c:1238-1292`; API `V:epa_kernel_so.h:51-58`). Block IO uses it for registering devices and for read/write/patch egress (`OS:epa/io/block/block_io_authority.e:1141,1308,1866`); the chipset timer authority uses it for timer requests (`OS:epa/io/chipset/io_chipset_authority.e:149,194`).
- **In:** the host pushes bytes into a worker's pending ingress (`epa_kernel_ingress_push`, `V:epa_kernel_so.h:442`) as sender `EPA_HOST_KERNEL_UID` (`V:vm/epa_worker_state.h:312-313`). Host-delivered completions go to fixed, documented workers; for the chipset timer, event ingress is worker 1 and request ingress is worker 2 (`OS:epa/io/chipset/io_chipset_protocol.em` constants `io_chipset_timer_event_worker_id 1`, `..._request_worker_id 2`). The host can also stage whole files or byte blocks directly into a worker-owned GHS object (`V:epa_kernel_so.h:445-462`; used for loading very large weight shards, header comment).
- **Chipset link (eUCI) opcodes:** `EUCI_LISTEN / STATUS / SEND32_L / STATE_SYNC32_L` move fixed **32-byte** packets (`V:opcodes/epa_opcode_parameter_values.h:178`) to a chain of chips; in the VM they run over one localhost TCP connection (`V:vm/epa_virtual_euci.c:19-25`, `V:vm/epa_virtual_euci.h`; `T:ctests/test_virtual_euci.c`). `VH:UCIE_CHIPSET_LINK.md:3-9` says the same protocol is used unchanged in physical silicon, FPGA simulation and the host-backed virtual chipset, with the vendor PHY out of scope.
- **Displays:** pixels never travel as pointers. The frame authority publishes video port records and frames into GSM (`OS:epa/io/frame/frame_io_authority.e:104,159`) and `host_signal`s a "ready" notice (`:966,1060`); a backend-neutral host presenter consumes the frame records, and on the VHDL backend interactive video comes from HDMI/TMDS scanout instead (`VH:EPA_HOST_SERVICE_OWNERSHIP.md:30`; `VH:EPA_VHDL_INTENTIONAL_DIFFERENCES.md:35-38`). Video-controller opcodes (`VIDEO_PORT_COUNT ... VIDEO_MODE_SET_L`, `V:opcodes/epa_opcodes.x:331-342`) enumerate ports and modes; mutation needs privilege 100 (`V:vm/epa_worker_state.h:365`).
- **USB:** one chipset channel `elara.os.io_chipset.usb`; the host-side proxy and the kernel exchange fixed-header records (`UsbIoEvent`, `UsbIoRequest`, `UsbIoStampedRequest`); the kernel adds the VM-stamped pid and kernel uid before forwarding to the host; device session ids are never reused in a run; data per transfer capped at 4,096 B (`RD:ELARA_USB_CHANNEL.md:3-37`). [Doc read; code in `OS:epa/io/usb/` and `OS:cpp/src/ElaraOsUsbProxy.*` not read.]
- **What `src/rpc/` and `src/platform/` are, since the names suggest otherwise:** `V:rpc/` contains only the third-party Mongoose HTTP library (`mongoose.c/.h`, GPL-2.0-only or commercial, header lines 1-16). It is used by `epa_server.c` (a standalone runner, where the RPC handler code is commented out, `V:epa_server.c:240-357`) and by the TPM NVRAM tool (`libElaraParallelAssembly/Makefile.in:58`). It is **not** the inter-process signal path. `V:platform/epa_platform_wait.c` is a 35-line wrapper over `pthread_cond_wait`, timed wait and `nanosleep`, plus a CUDA `__nanosleep` shim in the header. Neither is an I/O or device abstraction. Device and I/O abstraction lives in the OS authorities and the host (C++/Python) as described here.

### Who owns each host service (design, today vs target) [PARTIAL / DOC-ONLY]

`VH:EPA_HOST_SERVICE_OWNERSHIP.md` is explicitly "an ownership map, not proof that every VHDL-side implementation is complete" (`:3-8`). It assigns each host-side service an owner class: **VHDL** (hardware model), **C chipset** (persistent C virtual I/O chipset behind eUCI/chipset packets), **UI** (`ElaraUiService`, shared monitor, presenter, front panel) and **Supervisor** (launcher, run dir, process group, recovery). Notable allocations (`:21-37`):

- virtual root/data block devices, drive inventory, locks, read-only media, durability: C chipset;
- TAP networking: supervisor owns TAP setup/locks, C chipset owns packet semantics;
- HID: UI captures, C chipset queues the six-word EPA HID payload;
- frames: VHDL HDMI scanout is the authoritative interactive source on that backend; C-chipset frame packets are diagnostic/headless only;
- wall clock: VHDL owns the shared 1 Hz counter and interpolation, C chipset supplies UTC/timer ingress records;
- TPM SPI-NVRAM artifact: supervisor selects it, VHDL consumes it through the TPM boot contract.

Invariants (`:39-50`): the C chipset never maps GSM/L3 VRAM; the UI never owns disk contents, TAP semantics or TPM trust decisions; the supervisor never parses guest display policy or mutates OS process authority; EPA-only debug conveniences stay hidden when no VHDL equivalent is advertised.

Status: what exists in the repo today for the virtual chipset is a Python module `OS:python/elara_io/virtual_chipset.py` ("first draft virtual IO chipset", `OS:README.md:11`) plus C++ host code under `OS:cpp/src/`. I found no C chipset source. So the "C chipset" owner is [DOC-ONLY / PLANNED]; the Python chipset and C++ host are the [IMPL] path.

---

## Where it sits in the stack

### Layering today [IMPL]

```
  apps (GUI / CLI / services)           elara-os/epa/app/...   EPA programs, one process each
  Elara OS authorities                  elara-os/epa/...       entry, registry, frame_io, block_io, filesystem, process,
        (EPA kernels, "elara.os.*")                             user, network/tcp/udp/dns, window_manager, hid_io, hypervisor
  -------------------------------- EPA VM boundary (libElaraParallelAssembly) --------------------------------
  EPA VM: ISA, scheduler, GHS/GSM, signals + ACL, process registry, fault monitor, TPM model, video controller
  host: C++ (ElaraOsApp, ElaraOsEpaVmHost, USB proxy, presenter, debug service) ; Python virtual IO chipset
  host OS / hardware, or: VHDL hardware model (FPGA/ASIC target) behind the same eUCI protocol
```

Sources: the layer diagram and authority list in `RD:ELARA_OS_OVERVIEW.md:7-43`; host files `OS:cpp/src/` listing; VHDL as a mirror of the VM with "the software VM and canonical opcode table remain authoritative for ISA behavior" (`VH:CURRENT_SILICON_STATUS.md:3-8`).

- **The VM is the reference; silicon mirrors it.** "EPA remains the default execution backend and recovery path. The VHDL backend is a hardware model of the same ISA and OS-visible contracts" (`VH:EPA_VHDL_INTENTIONAL_DIFFERENCES.md:3-8`), with `ELARA_OS_BACKEND=epa` always the recovery override (`:42-43`). Differences are listed on purpose: timing authority, clock, **first FPGA topology of eight scheduler-visible slim slots with full engines bonded only to slots 0 and 1**, display path (`:10-38`).
- **The OS is a microkernel built on the VM**: no traditional kernel/user divide; authorities exchange typed messages (`RD:ELARA_OS_OVERVIEW.md:3`). Privileged work is done by messaging an authority, not by trapping (note 04).
- **SoC pieces in the VHDL tree** (status `verified` means isolated verification passed, not "wired into the top-level core", `VH:MEMORY_SYSTEM_STATUS.md:3-5`): a three-tier memory hierarchy (L1 core-adjacent, L2 for worker-context RAM, L3 internal SRAM for GSM/VRAM, `VH:README.md:3-8`); "each running core owns exactly one reconfigurable memory bank binding and each bank has at most one core owner", 65,536 bank selectors, 32-bit core byte aperture (`VH:MEMORY_SYSTEM_STATUS.md:11-24,37`); a UCIe-based compute-to-I/O-chipset link (`VH:UCIE_CHIPSET_LINK.md`); and a TPM-anchored boot path (`TPM_SPI_NVRAM` rows, `VH:MEMORY_SYSTEM_STATUS.md:43`). Per-kernel GHS tables are now the default in the RTL parity bench and all 18 VM/RTL image pairs are reported matching in simulation (`VH:CURRENT_SILICON_STATUS.md:107-124`). It "does not yet define a unified processor" (`VH:README.md:3`). [PARTIAL: hardware model and simulation evidence only; no physical chip is documented.]
- **Memory-model correspondence (VM to silicon):** worker registers/locals/call stack/scope marks: same sizes; GHS: per-kernel generation-safe tables with worker-round auto-release; GSM: VM host-heap table vs silicon L3 SRAM tier; dynamic pools: same modes, with DRAM-spillable records; hot context migration appears in the silicon status table (`VH:MEMORY_SYSTEM_STATUS.md:30`); I did not look for a VM counterpart (`VH:MEMORY_SYSTEM_STATUS.md:27-42` for the rest).

### Doc says vs reality for the stack

`D:ELARA_STACK_OVERVIEW.md` describes two layers: "ElaraScript (Host)" and "EPA (GPU-Resident Kernel) ... designed to live 100% on the GPU" (`:12-33`). That is a design contract (the doc says so, `:6`) that does not match the repository: the VM is a host C library with a CPU thread-pool scheduler, there is no GPU scheduler (see above), the host is C++ plus Python, and `ElaraScript` in this repo is a small line-oriented install-script language (`OS:ELARA_SCRIPT.md:1-6`), not a runtime that hosts EPA. See the disagreement list.

---

## Limits table

All values from code unless the Source column says otherwise. "Derived" means computed by me from cited constants.

| Name | Value | Source |
|---|---|---|
| Registers per worker (`csc`) | 4 | `V:vm/epa_vm.h:12,15` |
| Sysargs per worker | 64 words | `V:vm/epa_vm.h:16` |
| Local words per worker | 32,768 (i32) | `V:vm/epa_vm.h:55` |
| Hidden call stack depth / frame size | 1,024 frames x 32 B = 32,768 B (architecture constant) | `V:vm/epa_vm.h:23,34-48` |
| Local scope marks per worker | 4,096 | `V:vm/epa_vm.h:60` |
| Local byte arena, E-compiler default | 65,536 B (override: `local_memory_size`, must be > 0) | `E:e_emit_epa.c:36`; `E:e_parser.c:303-307` |
| Local byte arena, VM fallback when image says 0 | 64 KiB | `V:vm/epa_worker_state.c:227` |
| Local byte arena, bare `epa_vm_init` default | 16 KiB | `V:vm/epa_vm.h:62-63` |
| Per-worker VM struct size | about 189 KB (derived); source comment says ~190 KB | `V:vm/epa_vm.h:111-168`; `V:memory/epa_mem_release.h:5-18` |
| Per-kernel worker slots | 256 | `V:vm/epa_worker_state.h:10` |
| Per-kernel baseline footprint | about 67 MB (256 x ~190 KB), pages released lazily | `V:memory/epa_mem_release.h:5-18` |
| L1 TPM state per worker / GSM bind slots | 8,192 B / 8 | `V:memory/epa_gsm.h:50-51` |
| GHS slots per kernel | 65,536 (slot 0 never issued, so 65,535 usable) | `V:epa_kernel_so.c:2652`; `V:memory/epa_ghs.c:187` |
| GHS handle | 32-bit index + 32-bit generation | `V:memory/epa_ghs.h:11-22` |
| GHS object size | u32 bytes, 0 refused, no other cap found | `V:memory/epa_ghs.c:226`; `V:memory/epa_ghs.h:91-94` |
| GHS types | BYTES, I32, F32, PIXELS, STRING (+NONE) | `V:memory/epa_ghs.h:25-32` |
| GSM entries (whole machine) | 65,536 | `V:memory/epa_gms.c:2106-2110` |
| GSM name / owner id width | 64-bit | `V:memory/epa_gsm.h:102-136` |
| GSM `GHS2GSM_COPY_L` block | at most 1,024 B per call | `V:memory/epa_gsm.h:407` |
| GSM video frame header | 72 B (v2), 32 B (v1) | `V:memory/epa_gsm.h:11-12` |
| GSM ACL scopes | process (0), global (1), session (2) | `V:epa_program_desc.h:75-79` |
| GSM ACL access mask | read 1, write 2 | `V:epa_program_desc.h:71-73` |
| GSM ACL owner cache per kernel | 64 slots | `V:epa_kernel.h:386` |
| Pending ingress queue per worker | 1,024 messages | `V:epa_kernel.h:21` |
| Worker ingress ring default (`in_words`) | 256 words, i.e. about 64 messages at 4 words each (derived) | `E:e_semantic.c:7918`; `V:epa_kernel_so.c:5326-5337` |
| Worker egress ring default (`out_words`) | 256 words | `E:e_semantic.c:7919` |
| Ingress metadata per message | 5 words | `V:vm/epa_worker_state.h:315` |
| Signal mailbox default | 128 B | `E:e_semantic.c:7920` |
| Message payload | padded to 4 B; length bounded by sender's arena (u32); no separate cap found | `V:epa_kernel_so.c:4774-4790`; `V:epa_kernel_hooks.c:1770-1782` |
| Queue-full wait before sender faults | up to about 200 ms (200 x 1 ms), 0 with `try`/`drop` policy | `V:epa_kernel_so.c:3350-3395` |
| System Atomic-Task request ring / memory request ring | 64 each | `V:epa_kernel.h:22-23` |
| Atomic-Task launch table | 128 | `V:epa_kernel.h:54` |
| Exited-kernel memory ring (soft-drop record) | 64 UIDs (plus a dead-PID check) | `V:epa_kernel_so.c:278` |
| Scheduler kernel slots | 256 | `V:epa_sched_global_pool.c:55` |
| Scheduler priority tiers | 3 (video, disk I/O, other) | `V:epa_sched_global_pool.h:44-48` |
| Pool thread count default | 4 x online CPUs | `V:epa_sched_global_pool.h:42-45` |
| Instructions per scheduler claim | 262,144 | `V:epa_sched_global_pool.c:1411` |
| Ingress recheck interval | every 256 instructions | `V:epa_sched_global_pool.c:1438` |
| In-flight workers per kernel | 4 to 16 | `V:epa_sched_global_pool.c:60-61` |
| Idle wait | 15 ms | `V:epa_sched_global_pool.c:57` |
| PIDs | 0 host/sentinel; 1 shared libs; 2000-3999 hv machines (1,000); 4000+ dynamic; OS-enforced last 30,000,000 | `V:epa_kernel_so.h:90-96`; `OS:epa/registry/process/process_protocol.em:1452` |
| Privilege threshold for spawn/kill/ACL admin/video/TPM bank/context | 100 | `V:vm/epa_worker_state.h:358-370` |
| Process owner uid special values | root 0, guest 0xFFFFFFFF (VM); OS also uses -2 "kernel-only" | `V:epa_kernel.h:68-69`; `OS:PROCESS_MANAGEMENT.md:168-175` |
| Fault history per process | 32 records | `V:vm/epa_worker_state.h:212` |
| Fault observers (system-wide) | 16 | `V:epa_kernel_so.c:334` |
| Fault event message | 64 B inside a 132-B v2 record | `V:epa_kernel_so.c:131-134`; `RD:ELARA_OS_APP_FAULT_HANDLING.md:78` |
| Fault decision timeout | 5,000 ms default (0 disables), per-process override | `V:epa_env_flags.c:29-34`; `RD:...:66-72` |
| eUCI packet | 32 B | `V:opcodes/epa_opcode_parameter_values.h:178` |
| Dynamic pool handle | 8-bit owner worker, 23-bit pool id, owned flag | `V:memory/epa_dynamic_pool.h:28-60` |
| USB transfer data | 4,096 B per transfer (doc only; code not read) | `RD:ELARA_USB_CHANNEL.md:37` |
| Silicon first-FPGA slots | 8 slim slots, full engines on 2 | `VH:EPA_VHDL_INTENTIONAL_DIFFERENCES.md:30` |
| Silicon GSM/VRAM L3 SRAM target | 128 MiB (first FPGA), 16 GiB (first commercial ASIC) | `VH:GSM_L3_SRAM.md:36-37` |
| Silicon bank selectors | 65,536 | `VH:MEMORY_SYSTEM_STATUS.md:37` |

Not defined anywhere I looked (absence verified by reading, not by exhaustive search): CPU or allocation quotas per process, a per-message size cap, a blocking-call timeout, a GSM entry size cap other than `u32`.

---

## Doc/code disagreements

Code is trusted. Only items that are fixed, structural or purely descriptive are listed here; open security weaknesses are in notes 01/02.

1. **`D:EPA_MEMORY_MODEL.md` §1 says "three distinct storage classes"** (`:12-18`). The code (and `D:ELARA_STACK_OVERVIEW.md:66-85`) has more: the local byte arena, dynamic pools, GHS objects, GSM records, L1 TPM state, constants. The doc covers only registers/locals/"globals".
2. **`D:EPA_MEMORY_MODEL.md` §4** ("Workers cannot directly mutate global state; communicate via OUT queues and SYNC", `:88-102`) and **`D:ELARA_STACK_OVERVIEW.md` invariant 2** ("Workers never mutate shared state", `:123`). In code, the transfer fabric with worker `outq` and kernel pull exists (`WORKER_TRX_OUT_L`, `KERNEL_TRX_IN_L`, `V:epa_instruct_common.c:4533-4695`), but workers also allocate and write GHS objects they own and publish GSM records directly under an ACL (`V:epa_instruct_common.c:6075ff`). The doc describes the actor-model intent, not the whole mechanism.
3. **`D:EPA_MEMORY_MODEL.md` §5 lists `G_PTR (host only)`** (`:115`). The opcode is executable by the owning worker and returns pointer words (`V:epa_instruct_common.c:6816-6838`). No ISA operation dereferences them.
4. **`D:EPA_MEMORY_MODEL.md` §5 omits that GHS is per kernel** and does not mention the one-owner rule, `G_HANDOVER`/`G_KEEP`, round-end auto-free, tags or origin metadata (`:106-123`). `D:ELARA_STACK_OVERVIEW.md:79-80` ("Global Handles (Kernel)") is the closer description.
5. **`RD:ELARA_MEMORY_INTEGRITY.md` (survey dated 2026-10-07)** still lists as gaps items that the current code has fixed: GHS loads/stores owner check (gap 2; fixed, `V:epa_instruct_common.c:1005-1034`), GHS allocations not zeroed (gap 6; fixed, `V:memory/epa_ghs.c:38-62,236`), `L_ALLOC` silent overflow and `RLB/LBR_MOV4` wrap (gaps 1 and 4; fixed per note 01), GSM stale handle silently re-pointing (gap 11 first half; fixed, `V:memory/epa_gsm.h:360-367`). Its own header says the table is "the original survey snapshot" (`:11-12`). I did not re-verify its other gaps; see note 01.
6. **`D:EPA_INTER_PROCESS_SIGNALS.md` `host_signal` paragraph** says the frame authority uses it "to push rendered frame data out to the Vulkan surface host" (`:252-254`). Current code publishes frames and VRAM descriptors as GSM records and uses `host_signal` as a ready notice (`OS:epa/io/frame/frame_io_authority.e:104,159,966,1060`); the host presenter reads GSM (`VH:EPA_HOST_SERVICE_OWNERSHIP.md:30`).
7. **`D:EPA_INTER_PROCESS_SIGNALS.md:141`** says an unlisted sender is rejected with `ACL_REMOTE_NOT_ALLOWED`. In code that fault is for the implicit-worker case; an explicit target worker not listed for the sender faults `ACL_ROUTE_DENIED` (`V:epa_kernel_so.c:3189-3222`). The doc also does not list `far_next`, `far_signal_try`, `FAR_SIGNAL_SIZED`'s fault, or `RESOLVE_WORKER`'s opcode.
8. **`D:KERNEL_EVENT_SYSTEM.md`**: the tiered GPU topology, the `NEED_DATA/NEED_SHARD` event record and the "Tier 1 never blocks on IO" contract are not implemented in the VM (see section above). The doc is a design for the GPU/cluster direction only.
9. **`D:ELARA_STACK_OVERVIEW.md`**: "EPA ... designed to live 100% on the GPU" and "ElaraScript (Host)" do not describe the repo (CPU thread-pool scheduler; `V:cuda/` is one smoke file; the host is C++ and Python; `.es` is an install-script language, `OS:ELARA_SCRIPT.md:1-6`). "Workers: communicate via ring buffers and SYNC" omits far_signal and the OS signal system, which is what actually carries inter-process traffic.
10. **`RD:ELARA_OS_OVERVIEW.md:116-124` PID table** says PID 2 is the shell, 3-999 singleton services, 1000+ dynamic apps. `RD:ELARA_OS_PROCESS_MODEL.md:9-18`, the C header (`V:epa_kernel_so.h:92-96`) and the OS code (`OS:epa/registry/process/process_protocol.em:1420-1449`) say 2 = HID, 3 = shell router, 2000-3999 = hypervised machines, 4000+ = dynamic. Also the C header still carries `EPA_PROCESS_SHELL_DEFAULT_PID 2u` (`V:epa_kernel_so.h:91`) while the OS uses `process_shell_router_default_pid 3` (`process_protocol.em:1422`); I found no VM use of the constant.
11. **`RD:ELARA_OS_PROCESS_MODEL.md:14`** gives the shell router path as `/elara/apps/shell_router.epa.bin`; the OS code hashes `/elara/system/shell_router.epa.bin` (`OS:epa/registry/process/process_protocol.em:1564`).
12. **`RD:ELARA_OS_OVERVIEW.md:9-19` layer diagram** shows "Python external logic (IO chipset ...)" under the C++ host; `VH:EPA_HOST_SERVICE_OWNERSHIP.md` assigns those services to a "C chipset". Only the Python one exists in the tree (see device section).
13. **`VH:CURRENT_SILICON_STATUS.md:3`** says "Last reconciled: 2026-09-21" but the body carries entries through 2026-11-21 (`:88-130`). Count tables in it are labelled generation 21 and not re-audited (note 04).
14. **`RD:ELARA_OS_OVERVIEW.md:132`** calls `ELXPE001` a "standard signed executable container"; policy defaults let unsigned images run (note 04). Not re-checked.
15. **`D:EPA_MEMORY_MODEL.md:69`** says a local slot index "is bounds checked" relative to the frame; note 01 reports the code check is worker-wide (`V:epa_instruct_common.c:327-340`). I did not re-read it, so treat as note 01's finding.

---

## Unverified / open

Things I did not establish, so they must not be stated as fact on a public page without a further check.

- **No test was run.** All "tests exist" labels are about files in the repo. The probe/coverage counts quoted by notes 01/02 (392 fault, 147 normal probe files) I re-counted by listing (`T:sanity/fault` = 392 files, `T:sanity/normal` = 147; counts by prefix: `gm_` 48+25, `lb_` 138+32, `cs_` 35+20, `sys_` 62+43, `ctl_` 103+25; 34 `test_*.c` in `T:ctests`). Pass/fail results are project-reported only.
- **Message size limit.** I found no explicit per-message cap; the effective limit is the sender's arena and host `malloc`. Not confirmed with a test.
- **GSM per-entry size limit and GSM name hashing in code.** The `u32` size is from the header; the FNV-1a hashing is from the doc (`D:EPA_INTER_PROCESS_SIGNALS.md:43-49`); I did not read the hash function in `V:epa_kernel_so.c`/`E:`.
- **Hypervised-group isolation fault** has no direct probe; the guest-side exit/decision loop (`COMPLETE/REFUSE/DELIVER/DROP`) was read in the headers and a few handlers, not traced end to end. The OS hypervisor service (`OS:epa/registry/hypervisor/hypervisor.e`) was not read.
- **Doc statements about the fault handler registry** (`RD:ELARA_OS_APP_FAULT_HANDLING.md`) were cross-checked only for: timeouts, history/observer limits, unreachable-handler default, RESETTABLE terminate default (`V:epa_kernel_so.c:735-795`). Decision-acceptance rules and rewind semantics are the doc's word.
- **PID reuse.** The VM allocator scans for the next free PID at or above 4000 and can wrap (`V:epa_kernel_so.c:1496-1513`), while the OS says "Pids are never recycled" (`process_protocol.em:1448`). I did not establish whether the OS always supplies the requested PID or lets the VM choose; relevant to stale-handle/soft-drop reasoning for exited targets. The VM keeps a 64-entry exited-UID ring and an `epa_kernel_dynamic_pid_gone` check for this (`V:epa_kernel_so.c:278,1104`).
- **GHS `PUBLIC_READ` / `GLOBAL_CACHE`:** reserved, no users found; confirm with the owner whether they are planned.
- **`src/cuda`, `EPA_SCHED_CUDA_HOTIDLE`:** the GPU path is not implemented in the tree I read; whether a GPU backend exists on another branch is unknown.
- **C chipset:** `VH:EPA_HOST_SERVICE_OWNERSHIP.md` names it as the owner of many services; no source found. Ask the owner whether it is in development elsewhere.
- **Silicon claims:** I read the status docs, not the RTL. "Verified" there means isolated component evidence; "production top-level core consumption pending" appears in several rows (`VH:MEMORY_SYSTEM_STATUS.md:37,40`). Do not present GSM L3 SRAM, bank ownership or the eUCI chain as a working chip.
- **USB channel, TCP/UDP, filesystem authorities** were described from docs or from their header comments only; code behind them is OS-level and was not audited here.
- **Source drift:** these notes are against HEAD `72c1a9dbf`; the repo changes daily (`VH:CURRENT_SILICON_STATUS.md` itself carries entries dated up to 2026-11-21). Re-check line numbers before quoting any of them.

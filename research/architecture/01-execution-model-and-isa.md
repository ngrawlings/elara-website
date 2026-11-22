# Architecture note 01: EPA execution model, scheduling, instruction set, loading, backends, benchmarks

Scope: the EPA (Elara Parallel Assembly) virtual machine for the public site's Architecture section. Read-only research; nothing in `elara.cpp` was modified or built, and no test or benchmark was run by me. Every "tested" label below means "the repository contains a test for it" (file counts), not "I re-ran it".

Source snapshot: `/home/nyhl/workspace/elara.cpp`, HEAD `72c1a9db` (2026-11-22), `TOOLCHAIN_BUILD_VERSION` = 61 (`/home/nyhl/workspace/elara.cpp/TOOLCHAIN_BUILD_VERSION`).

Path shorthand: `L` = `/home/nyhl/workspace/elara.cpp/libElaraParallelAssembly`; `S` = `L/src`; `D` = `L/docs`. Security/isolation topics are deliberately NOT repeated here (see `/home/nyhl/workspace/elara-silicon/infomercials/research/01-04`).

Status labels used on every capability:
- **IMPL+TESTED** = implemented-and-tested-in-VM (code read, and a test file for it exists in the repo)
- **PARTIAL** = some of it works / a stub, a smoke object, or a design with gaps
- **PLANNED/DOC-ONLY** = only in a document or an enum/metadata field with no executing code

One-line honest summary for the site: EPA today is a **CPU software interpreter** (C, in-process, multi-threaded) with an actor-style kernel/worker model, a 184-entry opcode table, and a host thread pool. The GPU-resident story in some docs is a design goal, not shipped code. Silicon (VHDL) exists as component-level simulation work, not a shipped chip.

---

## Concepts

### What EPA is
- EPA is the virtual instruction set plus the VM that runs it. The stack overview calls it "a microkernel / ISA designed to live 100% on the GPU" (`D/ELARA_STACK_OVERVIEW.md:32`) and "GPU-first" (`:126`). **That is the design intent. The code that exists is a host CPU interpreter** (see Backends). Label: GPU residency = PLANNED/DOC-ONLY.
- Layering per the stack doc: "ElaraScript (Host)" does orchestration/services/persistence/scheduling/networking/tooling; EPA does "massive parallelism, determinism, AI workers, message passing" (`D/ELARA_STACK_OVERVIEW.md:12-26`). `ElaraScript` is not in `L`; I did not research it.
- Programs are normally written in the **E language** (compiler in `L/e/`: `e_lexer.c`, `e_parser.c`, `e_emit_epa.c`, `e2epa`, `e2epabin`), lowered to EPA text assembly (`.epaasm`) and then to a binary image. The E language is the real front end: example kernel/worker program `L/benchmarks/vm/next.e:20-38` (`kernel()`, `worker ping(PingMsg msg)`, `next pong;`). Hand-written `.epaasm` is used for probes of exact opcode behaviour (`L/unittests/sanity/README.md`).
- Design stance: "EPA does not provide: threads, mutexes, shared memory mutation, syscalls, POSIX abstractions" (`D/ELARA_STACK_OVERVIEW.md:40-45`). Consistent with code: there are no mutex/thread opcodes in the table (`S/opcodes/epa_opcodes.x`), and no syscall opcode. Label: IMPL+TESTED (as an absence).
- Execution is described as "actor-style concurrency" (`D/ELARA_STACK_OVERVIEW.md:62`): isolated workers, no shared mutable state, communicating by messages.

### Kernel, worker, process
- **Kernel** = one loaded program image (`EpaKernel`). Its entry block 0 is the "kernel" code; entry blocks 1..255 are **workers** (`EpaProgramDesc.entries[256]`, `S/epa_program_desc.h:104`; `ENTRY_START id >= 256` rejected, `S/epa_program_loader.c:565-568`). Max workers per kernel = **256** (`EPA_MAX_WORKERS`, `S/vm/epa_worker_state.h:10`).
- Kernel starts workers with `ENTRY_EXEC <wid> <max_ingress>` (`0` = permanent; `D/EPA_OPCODES.md:94`, handler `S/epa_instruct_common.c:2588`). In E: `start_worker(ping);` (`L/benchmarks/vm/next.e:22`).
- A worker is a message-driven loop. `WAIT_FOR_DATA` is the loop boundary: it parks the worker until a message (a handle to a payload object) arrives, releases the previous message's payload, and honours retire/max-ingress (`S/epa_instruct_common.c:3375-3425`; only valid in workers, `:3387`). Kernel body (wid 0) instead uses `WAIT_ON_SYNC`/`SYNC` (`S/opcodes/epa_opcodes.x`, 0x17/0x18).
- **Process** = PID grouping kernels; PID 0 boot image, PID 1 shared libs, 2000-3999 hypervised groups, 4000+ dynamic (`S/epa_kernel_so.h:~96-108`). (Details of the process model are in infomercials research 01/02; not repeated.)
- Per-worker private state (`EpaVM`, `S/vm/epa_vm.h:111-153`): 4 registers `r0..r3` (`EPA_VM_REGS_MAX 4`, `:15`; stored as `csc[4]`), 64 system-argument words (`EPA_VM_SYSARG_MAX 64`, `:16`), **32,768 local words** (`EPA_VM_LOCALS_MAX`, `:55`), a byte arena `lbytes` (default cap 16 KiB, `:63`, per-entry size comes from `ENTRY_START local_memory_size`, `S/epa_program_loader.c:559,589`), local-scope marks, and the hidden call stack.
- Shared object store: **GHS** (Global Handle Space), generation-checked handles named by a 64-bit (gen, idx) pair, one table per kernel (`S/memory/epa_ghs.h`; `D/ELARA_STACK_OVERVIEW.md:79-80`). **GSM** (Global Shared Memory) is the named, ACL-checked cross-kernel store (`D/EPA_OPCODES.md:~300-320`). No implicit allocation: stack overview `:85`.
- Storage classes per `D/EPA_MEMORY_MODEL.md:11-18, 130-138`: registers (ephemeral), locals (persistent per worker), globals (kernel-owned), constants (immutable `DATA_BLOCK`), hidden call stack (VM-only). Label: IMPL+TESTED for the classes themselves (`L/unittests/sanity/` has `lb.md`, `gm.md` coverage notes).

### "Flow" and "pipeline" (two different things; do not conflate on the site)
1. **"Flow" in the C code** = the control-flow instruction executor: `EpaFlowRc`, `epa_flow_step` (`S/epa_instruct_common.h:~182`, `S/epa_flow_glue.h`). It executes control/call/signal opcodes and hands "non-flow" opcodes to a backend vtable (`S/epa_backend_nonflow.h:46-58`, `S/epa_backend_exec.h`). It is not a user-visible dataflow concept.
2. **"Pipeline" as a programming pattern**: workers chain with `next <worker>` (zero-copy ownership transfer of the current message payload to another worker of the same kernel, lowered to `G_XFER`) and `far_next` (same, across kernels) (`D/EPA_OPCODES.md:~258-265`, opcodes `G_XFER` 0x55, `FAR_NEXT` 0x2A, `S/opcodes/epa_opcodes.x`). The doc recommends the order `next` > `far_next` > `far_signal_with_defined_size` > `far_signal` (`D/EPA_OPCODES.md:~258-261`). Real code example: ping/pong over `next`, `L/benchmarks/vm/next.e:27-38`. Label: IMPL+TESTED (sanity `.e` probes `cs_next_from_nested_function.e`, `cs_xkernel_far_signal_roundtrip.e` exist under `L/unittests/sanity/normal/`).
3. **`D/ELARA_WORKER_PIPELINE.md`** is a **proposed/draft** blueprint for running a decoder-only transformer as a chain of workers (`:2-3` "Draft / living document", `:9` "proposed"). It names stages (embed, ATTN_GROUP, MLP_GROUP, final norm, logits, sampler) and mnemonics `WAIT_NEXT`, `WAIT_NEXT8`, `NEXT`, `OUT_GHS`, `ATOMIC_TASK` and task ids 100-190 (`:162-190,328-338`). **None of those mnemonics exist in the opcode table** (`S/opcodes/epa_opcodes.x`); the real equivalents are `WAIT_FOR_DATA`, `G_XFER`/`next`, host/signal opcodes and `REQUEST` kind 2. Label: the blueprint's naming = PLANNED/DOC-ONLY; the underlying idea (workers + zero-copy handle hand-off + atomic tasks) = IMPL.
4. The **running** transformer path is the E `nn` library (`L/e/stdlib/nn/*.em`, e.g. `elara_token_executor.em`, `elara_qkv_executor.em`, `elara_mlp_executor.em`) that issues Atomic Tasks; see Backends.

### Atomic Tasks (AT)
- Definition per doc: `AT_*`, a "large-grain matrix/tensor compute operation" on GHS memory; no allocation, no routing, backend-agnostic (`D/ELARA_EPA_ATOMIC_TASKS.md:9-21`); "AtomicTasks are the only place where heavy compute occurs" (`:21`). The doc is explicitly a "Draft specification" (`:2`).
- **What the code actually does**: an AT is an `AT_ENTRY_START ... AT_ENTRY_END` code block in the program (`S/opcodes/epa_opcodes.x`, 0x0F8B/0x0F8C), run by the host CPU AT dispatcher (`S/epa_at_cpu_dispatch.c`). A worker launches it with `REQUEST` kind 2 (descriptor in `sys_args`: at_id, virtual items, real threads, params, shared GHS handle) and waits with `REQUEST` kind 3 (`D/EPA_OPCODES.md:104`; E: `request_at`, `request_at_async`, `at_wait`, `request_at_blocks`). Launches are asynchronous since 2026-09-20 (`D/EPA_OPCODES.md:104`, `D/AT_EXECUTION_SEAMS.md:~74-90`). Each AT item runs the same interpreter on its own worker state (`D/AT_EXECUTION_SEAMS.md:~30-36`: "every AT item is a full `EpaWorkerState`").
- The ready-made native C implementations of named ATs (`S/atomic_tasks/at_flash_attn.c`, `at_mlp_fused.c`, `at_rmsnorm_qkv_rope_fused.c`, `at_embed_gather.c`, ... 12 task files plus `epa_atomic_tasks.c`, `epa_at_router.c`) **are not part of the VM library build**: `L/Makefile.in:48` excludes `./src/atomic_tasks/*` and `./src/threads/epa_thread_pool.c` from `SOURCES`; they are compiled only into the unit-test runner (`L/unittests/Makefile:105-109`). `epa_at_register/epa_at_run` have no callers in `S/` outside `atomic_tasks/` (grep). Label: native AT C files = PARTIAL (reference code compiled for unit tests only); the E-written AT path = IMPL+TESTED.
- Hence the doc statement "Each AtomicTask must have backend_cuda and backend_cpu_ref" (`D/ELARA_EPA_ATOMIC_TASKS.md:319-325`) is aspirational: there is a CPU path and a 16-line CUDA smoke object (see Backends).

---

## Scheduling

All of this is in `S/epa_sched_global_pool.c`/`.h`, `S/epa_sched_debug.c`, `S/epa_scheduler.h`. Label for the global pool: IMPL+TESTED (the sanity suite and the unit runner both run under it: `L/Makefile.in` sanity target sets `EPA_UNIT_SCHEDULER=global_pool`; `L/unittests/sanity/README.md`).

### Two schedulers exist; there is no GPU or per-worker-thread scheduler
- `EpaSchedProfile` lists `EPA_SCHED_CUDA_HOTIDLE = 2`, `EPA_SCHED_DEBUG`, `EPA_SCHED_GLOBAL_POOL` (`S/epa_scheduler.h:14-18`), but the dispatch function only returns a vtable for **DEBUG and GLOBAL_POOL** (`S/epa_kernel_so.c:7035-7044`; `default: return NULL`). `EPA_SCHED_CUDA_HOTIDLE` has no implementation. Label: PLANNED/DOC-ONLY.
- The old "one pthread per worker" scheduler (`EPA_SCHED_CPU_THREAD`, 200+ OS threads for an OS boot) was **removed** (`S/epa_sched_global_pool.c:5-13`, `S/epa_sched_global_pool.h:7-10`).
- `EPA_SCHED_DEBUG` is synchronous, host-stepped, one instruction per worker per pass; it is the IDE/stepping and test harness, not a production scheduler (`S/epa_scheduler.h:16`; `S/epa_sched_debug.c`; `D/HOST_INTERPRETER_PERFORMANCE.md:1160-1161`).
- The global pool is the scheduler the OS uses; dynamically spawned processes inherit it (`S/epa_kernel_so.c:49`).

### Global pool design
- One fixed-size pthread pool shared by every kernel in the host process (`S/epa_sched_global_pool.h:5-14`). Idle threads claim a runnable, unclaimed worker; a claimed worker runs in a bounded slice then goes back on the queue.
- **Thread count**: `epa_global_pool_configure(n)`, `0` = automatic; must be called before the first kernel registers (`S/epa_sched_global_pool.h:47-52`). Environment `EPA_GLOBAL_POOL_THREADS` pins it (accepted 1..4095; `S/epa_sched_global_pool.c:759-764`). Elara OS passes `ELARA_OS_VM_CORES` accepted 1..256 (`/home/nyhl/workspace/elara.cpp/elara-os/cpp/src/ElaraOsEpaVmHost.cpp:563-578`).
- **Automatic size in code = number of online CPUs, minimum 4** (`S/epa_sched_global_pool.c:767-772`). NOTE the header comment says "4 * number of online CPUs" (`S/epa_sched_global_pool.h:17,48`) and the earlier infomercial research note 02 repeated "4 x CPUs". **The code does not multiply by 4.** Trust the code. (Listed again under disagreements.)
- **Max kernels** registered in the pool: 256 slots (`EPA_GLOBAL_POOL_MAX_KERNELS`, `:55`). The comment sizes it "above the ~30-kernel elara-os boot set" (`:46-54`).
- **Priority tiers**: 3 (`EPA_GLOBAL_POOL_TIER_COUNT 3`, `:56`): `TIER_VIDEO 0`, `TIER_DISK_IO 1`, `TIER_OTHER 2` (default) (`S/epa_sched_global_pool.h:55-57`). Selection is strict tier order, round-robin among kernels inside a tier via a rotating cursor (`S/epa_sched_global_pool.c:1344-1385`, `scan_and_claim_locked`). There is no aging mechanism (grep for "aging" finds nothing), so higher tiers can in principle delay lower ones.
- **Per-kernel concurrency cap**: at most `threads/2` workers of one kernel in flight, clamped to [4, 16] (`:776-778`; constants `:60-61`). So one busy kernel cannot take the whole pool. A `claimed[]` table prevents the same worker running on two threads (`:1226-1240`).
- **Fairness / time slice**: a worker runs for at most **262,144 VM instructions** per claim (`EPA_GLOBAL_POOL_MAX_TICKS_PER_CLAIM`, `:1411`), then is re-queued; a worker cut off while still runnable is resumed first (`pending_resume_wid`, `:79-84, 1226-1240`). While running it checks for pending cross-kernel ingress every 256 ticks (`EPA_GLOBAL_POOL_DRAIN_CHECK_TICK_INTERVAL`, `:1438`; rationale and measured effect in `:1425-1437`: with a 16384-tick slice a far_signal delivery delay for other kernels hit 136 ms max, dropping the slice to 256 gave 8.45 ms, so the periodic check was added). `EPA_GLOBAL_POOL_TICKS_PER_CLAIM` env lowers the slice (1 = single-step) (`:1448-1460`).
- Idle wait 15 ms (`:57`); up to 4 consecutive "direct hand-offs" (a thread that just parked a worker claims the target worker directly instead of waking another thread) (`:59, 1956`).
- **Honest limit**: this is fairness, not a quota or watchdog. A worker that loops forever keeps being re-queued and keeps getting slices. (Same conclusion as infomercial research 02; not re-researched.)
- Boot gating: `epa_global_pool_arm()` keeps threads from running anything until the host has installed callbacks (`S/epa_sched_global_pool.h:91-100`).
- Latency instrumentation: perf-map stats (`EpaPerfMapStats`: handoff, resume, far_signal delivery, arm wait; count/sum/max) when enabled (`S/epa_sched_global_pool.h:140-163`).

### Message queues and wake-ups
- Per-worker ingress queue capacity `EPA_INGRESS_QMAX 1024` (`S/epa_kernel.h:21`; full-queue handling at `S/epa_kernel_so.c:3358, 4803`). The sender-visible behaviour on a full queue (`FAR_SIGNAL` fault vs `SIGNAL_FULL_POLICY`) is not described here; see `D/ELARA_SIGNAL_QUEUE_FULL_AUDIT.md` (not read).
- "Immediate" hand-offs: `SCHED_IMMEDIATE` (0x2F) + `FAR_NEXT_IMMEDIATE` (0x2E) let the sending thread claim the target directly. Measured per hand-off in the host benchmark: `next` 7.3 us, `immediate next` 3.8 us, `far_next` 17.0 us, `immediate far_next` ~5.5 us (100k ping-pong round trips, global pool; machine not restated in that section) (`D/HOST_INTERPRETER_PERFORMANCE.md:673-684`). Treat as developer-machine numbers.

### Atomic-task parallelism (a second, separate thread pool)
- AT items run on a **separate fixed CPU pool** sized to online cores, capped at 64 threads (`EPA_CPU_AT_POOL_MAX_THREADS 64`, `S/epa_at_cpu_dispatch.c:149-151, 252-256`), job queue capacity 1024 (`:153`).
- Per-item runaway guard: 2^28 VM instructions then fault `EPA_FAULT_CODE_AT_GUARD` (`:164`, rationale `:154-163`).
- Launch table: 128 slots, system AT request ring 64 (`S/epa_kernel.h:22, 54`). A per-kernel dispatcher runs launches in order (`D/AT_EXECUTION_SEAMS.md:~84-90`).
- `REQUEST` kind 1 "request worker threads" is a no-op under the debug scheduler and kernel-only otherwise (`S/epa_kernel_hooks.c:1302-1325`). Worker counts per kernel are bounded by `EPA_MAX_WORKERS 256`.
- The generic `EpaThreadPool` in `S/threads/epa_thread_pool.*` is for the native AT batches and, per `L/Makefile.in:48`, is **not built into the VM library**. Do not present it as the scheduler.
- GHS access during an AT launch: the dispatch "freezes" the handle table (shared lock), mutations from inside fault, outside mutations wait; same-bytes races remain the program's responsibility (`D/AT_EXECUTION_SEAMS.md:~55-72`). Label: IMPL (documented decision with measured effect); I did not read the lock code.

### Determinism
- The stack doc invariant "Execution is deterministic" (`D/ELARA_STACK_OVERVIEW.md:125`) applies to the arithmetic contracts (fixed-order, no-FMA f32 ops; softfloat binary128 is "bit-identical on every host", `D/EPA_OPCODES.md:~565-570`). It does **not** hold for thread interleaving under the multi-threaded global pool: the unit tooling has a single-thread, one-tick-per-claim mode precisely to make interleaving deterministic (`S/epa_sched_global_pool.c:751-757, 1442-1460`). Also `F64_L` transcendental sub-ops call host libm and "are not bit-reproducible across hosts" (`D/EPA_OPCODES.md:~542-546`). Label: bit-exact f32/f128 arithmetic = IMPL+TESTED; whole-program determinism = PARTIAL (only in the debug/single-thread configuration).

---

## Instruction set

### Counts (verified by parsing the table)
Source of truth: `S/opcodes/epa_opcodes.x` (`X(name, value, "mnemonic", param_bytes)`), read into `EPA_OPCODE_TABLE` (`S/opcodes/opcode_def.h:26-36`). I parsed all `X(` rows (script run in a scratch shell, no repo files touched):

- **184 table entries** in total.
- **115 slim** (1-byte opcode, value < 0x80) + **69 full-core** (2-byte opcode; bit 7 of the first byte set; `S/opcodes/opcode_def.h:13-16, 88-100`).
- Of the 69 full entries, **15 are loader-only records** (`0x0F80..0x0F8E`: `DATA_BLOCK`, `SET_MODE`, `ENTRY_START`, `ENTRY_END`, `DYNAMIC_POOL`, `KERNEL_ID`, `ACL_ALLOW`, `ENTRY_PRIVILEGE`, `PRIVILEGE_LOCK`, `FUNC_START`, `FUNC_END`, `AT_ENTRY_START`, `AT_ENTRY_END`, `GSM_ACL_ALLOW`, `GSM_ACL_ALLOW_STATIC`), consumed by the program loader and never executed.
- So **169 runtime-executable opcodes = 115 slim + 54 full**.
- 183 of the 184 table entries have a `case EPA_OP_<name>:` label somewhere in `S/` (script). The one exception is `FAR_SIGNAL_TRY` (0x48): the changelog confirms "has an encoding but no C VM execution path" (`S/opcodes/VM_FEATURE_CHANGELOG.md:515`). So there are **168 opcodes with a C execution path** (the loader-only ones are "handled" in the loader, `S/epa_program_loader.c`). Label for FAR_SIGNAL_TRY: PLANNED/DOC-ONLY (encoding only; assembler knows it, `S/epa_asm_compiler.c:1335`).
- The text assembler recognises 182 of the 184 mnemonics as descriptor rows; the two not in the descriptor table are `DATA_BLOCK` (built from `.CONST_*`/`.SSTR` directives, `S/epa_asm_compiler.c:453-457`) and the deprecated `ENTRY_PRIVILEGE` (script).
- Retired (numbers stay unassigned): `PREP_CALL` 0x20, `SPAN_F32_L` 0x3C, `CRC32C_BLOCK` 0x3D, SHA-256/512 block ops 0x009D/9E/00E0/E1, `F128_SUM/DOT` 0x00DB/DC (`S/opcodes/epa_opcodes.x:~70-76, 101-105, 130-135, 330-345`; `S/opcodes/VM_FEATURE_CHANGELOG.md:848-880`). Project rule (owner, 2026-10-22): opcodes are fixed-time primitives only; no opcode whose cost grows with an operand (`VM_FEATURE_CHANGELOG.md:848-852`; `D/EPA_OPCODES.md:172`).

### Page layout (hardware decode idea) and family counts
Slim opcode bits [6:4] route to a unit (`S/opcodes/epa_opcodes.x:5-12`, `D/EPA_OPCODES.md:8-33`). Counts below are my parse of the table, with 2-3 representative real mnemonics:

| Family (page) | Count | Representative instructions |
|---|---|---|
| Scalar / local-word data path (slim 0x0_) | 16 | `SET_LW`, `ALU_LW`, `JCMP_LW` (compare-and-branch) |
| Control / scheduler (slim 0x1_) | 16 | `JMP`, `WAIT_FOR_DATA`, `REQUEST` (threads / launch AT / wait AT) |
| Call flow, entries, signals (slim 0x2_) | 15 | `CALL`, `RET`, `ENTRY_EXEC`, `FAR_SIGNAL`, `BLOCKING_SIGNAL` |
| Local-byte heap and dynamic pools (slim 0x3_) | 14 | `L_SCOPE_ENTER`, `RLB_MOV4`, `F64_L` (binary64 ops, one sub-op byte) |
| Kernel/worker transfer fabric (slim 0x4_) | 15 | `WORKER_TRX`, `RESOLVE_WORKER`, `G_KEEP` |
| Global Handle Space (slim 0x5_) | 16 | `G_ALLOC`, `G_XFER`, `G_RECAST` |
| Global Shared Memory (slim 0x6_) | 7 | `GSM_PUBLISH_L`, `GSM_GET`, `GHS2GSM_COPY_L` |
| Context, identity, system extension (slim 0x7_) | 16 | `SET_CONTEXT`, `VM_STATE`, `BLOCKING_CALL` / `RETURN_GHS` |
| Chip lifecycle / process control (full 0x008_) | 9 | `PROCESS_SPAWN`, `PROCESS_KILL`, `DYNLIB_IMPORT` |
| Wide multi-word ALU (full 0x009_) | 13 | `ADD_WORDS`, `MUL_WORDS`, `RNG_FILL` |
| Virtual eUCI chain control (full 0x00A_) | 4 | `EUCI_LISTEN`, `EUCI_SEND32_L` |
| TPM / GSM inline encryption (full 0x00B_) | 9 | `GSM_TPM_BIND`, `TPM_SPI_NVRAM_SEAL`, `TPM_BANK_LOCKDOWN` |
| Video controller (full 0x00C_) | 8 | `VIDEO_PORT_COUNT`, `VIDEO_MODE_SET_L`, `G_RESIDENT` |
| IEEE-754 binary128 (full 0x00D_) | 11 | `F128_BIN_L`, `F128_FMA_L`, `F128_PARSE_L` |
| Loader-only records (full 0x0F8_) | 15 | `ENTRY_START`, `KERNEL_ID`, `FUNC_START` (not executable) |

Sum check: 16+16+15+14+15+16+7+16 = 115 slim; 9+13+4+9+8+11+15 = 69 full; 184 total.

Notes on specific families (all from `D/EPA_OPCODES.md` unless stated):
- `ALU_LW` is the arithmetic workhorse: `kind` 0 = signed/bitwise integer, kind 1 = IEEE-754 binary32, kind bit 7 = rhs is an immediate (`:126`). Selector classes: arithmetic 0x00-03, logic 04-07, compares 08-0D, byte rotate/CRC32C-step 10-12, conversions 14-17, unary FPU 18-1A (neg, sqrt, exp), shifts/rotates 1C-1F (`S/opcodes/epa_opcode_parameter_values.h:19-54`). `EXP_F32` is a fixed algorithm bit-identical to the E reference (`D/EPA_OPCODES.md:131-135`).
- `F64_L` (binary64) and the `0x00D_` page (binary128 softfloat, 32-bit limbs, no host float; `D/EPA_OPCODES.md:~560-575`) exist for the Elara Sheets number types. `F128` as a portable integer softfloat = IMPL+TESTED (`L/unittests/tests/f128_ops_smoke.e` is named in `VM_FEATURE_CHANGELOG.md:~868`).
- Multi-word "bignum" ops are capped at `EPA_BIGNUM_MAX_WORDS` = 128 words (4096 bits) (`S/opcodes/epa_opcodes.x:~215`) and are what the crypto in the OS libraries (SHA-256, AES-128, GHASH, RSA modexp) is built on in plain E (`D/EPA_OPCODES.md:150-155`). There are **no hash/crypto opcodes** (`:172`).
- GPU Semantic Layer: `D/EPA_OPCODES.md` has a section listing ~45 `GPU_*` mnemonics (`GPU_BUF_CREATE`, `GPU_DISPATCH`, `GPU_PRESENT`, ...) plus `CLEAR/VIEWPORT/DRAW/FRAME` and says "Backends may map these opcodes to OpenGL, Vulkan, CUDA, Metal". **None of these mnemonics appear in the opcode table, the assembler, or anywhere in `L` except that doc** (grep for `GPU_BUF_CREATE|GPU_DISPATCH|GPU_PRESENT` finds only `D/EPA_OPCODES.md`). Label: PLANNED/DOC-ONLY. Do not list GPU opcodes on the site.
- Video controller (0x00C0-C5, 0x00CB) = executable VM opcodes for discovery and a privileged mode-set (`D/EPA_OPCODES.md:~590-615`); the other page-C values (EDID, hot-plug, scanout) are reserved and not executable. Label: IMPL for the 7 executable ones (+ `G_RESIDENT`), PLANNED for the reserved five.
- TPM/GSM opcodes: the doc describes inline-encrypted GSM blocks and an external SPI-NVRAM seal/restore. These are VM-side implementations of a design meant for the future chip (`D/TPM_NVRAM_BOOT_TRUST.md`, not read in depth). Security details: out of scope.

### Operand / register / stack model
- **No operand stack.** "The software VM and silicon v1 ISA expose no operand stack. Values live in the current local frame or in `r0..r3`." (`D/EPA_CALLING_CONVENTION.md:18-20`; `D/EPA_OPCODES.md:118-119`; the old stack mnemonics have no decoder entries, `:142-144`). The code's `sys_args` array is "indexed operands, not a push/pop stack" (`S/vm/epa_vm.h:111-114`).
- Registers: 4 (`r0..r3`), r0 is the canonical result/condition register (`S/epa_instruct_common.h:5-6`); `r0`/`r1` also carry (offset, length) pairs and 64-bit halves (`D/EPA_CALLING_CONVENTION.md:93-104`). Registers are volatile across `CALL`, `RET`, `YIELD`, `SYNC` (`:108-119`).
- Locals: up to 32,768 32-bit words per worker; function calls get a frame sliced from that array (`S/vm/epa_vm.h:55, 111-140`). Floats are IEEE binary32 bit patterns in ordinary words (`L/e/CURRENT_E_LANGUAGE.md:~16-22`).
- Instruction format: 1-byte (slim) or 2-byte (full) opcode followed by fixed little-endian operands; `param_len` per opcode in the table (`0xFF` = variable, only `DATA_BLOCK`) (`S/opcodes/opcode_def.h:1-11`, `epa_opcodes.x`). Example: `CALL` is `[op][u32 func_id][u8 argc][u32 base]` (`S/epa_instruct_common.c:4786-4787`, table `9` param bytes `S/opcodes/epa_opcodes.x:~67`). Jumps are relative to the next instruction's PC (`S/epa_asm_compiler.h:21-22`).
- Program counter is a triple (block type: entry/func/AT-entry, block id, offset within block), not a flat address (`S/vm/epa_vm.h:68-72`).

### The hidden call stack
- Return metadata is stored only in a VM-private "hidden call-frame stack": exactly **1024 frames per worker**, each exactly **32 bytes** (32,768 bytes = eight 4 KiB pages) (`S/vm/epa_vm.h:18-36, 74-82`). These are compile-time-asserted architecture constants; building with a different `EPA_VM_CALL_STACK_MAX` is a `#error` (`:19-22`). No opcode can read/write/push/pop it (`D/EPA_CALLING_CONVENTION.md:68-78`).
- `CALL` establishes the callee's locals frame, copies `argc` argument words, pushes a frame holding return EIP, saved frame base/sp and a canary, and jumps (`S/epa_instruct_common.c:4785-4850`; `EpaCallFrame` `S/vm/epa_vm.h:74-82`). `RET`/`RET_LW` validate and pop it (`:4852-4895`). Unknown function id, `argc > 64` or `> frame_words`, locals-stack overflow, canary mismatch => call-stack-corrupt fault (`D/EPA_OPCODES.md:228-234`; `:4795-4811`). Label: IMPL+TESTED (`L/unittests/sanity/fault/cs_call_*` probes: `cs_call_argc_fuzz`, `cs_call_base_fuzz`, `cs_call_depth_overflow`, `cs_call_locals_stack_overflow`, `cs_call_unknown_func`, `cs_ret_underflow`; `normal/cs_call_ret_basic.epaasm`).

### The `.epaasm` assembly format
- Plain text, one instruction per line, `;`/`//` style comments, optional `label:` prefix, mnemonic then operands; two-pass (labels patched in pass 2) (`S/epa_asm_compiler.h:12-26`). Descriptor-driven: one table row per mnemonic with typed operand kinds (`:28-36`; table `S/epa_asm_compiler.c:1176+`, e.g. `ENTRY_START` row `:1240`: `<id> <in_words> <out_words> <signal_mail_box_size> <frame_words:u16> <local_memory_size>`). Constants via `.CONST_*` / `.SSTR` directives (`S/epa_asm_compiler.c:453-457`).
- A hand-written assembler REPL exists (`L/tools/epa_asm_repl.c`, built by `make tools`, `L/Makefile.in:84-88`). There are ~551 tracked `.epaasm` files in the repo, mostly compiler-emit oracle outputs and sanity probes (`git ls-files | grep -c epaasm` in `elara.cpp` = 551).
- **Real snippet** (verbatim, 15 lines = lines 7-21 of `L/unittests/sanity/normal/cs_call_ret_basic.epaasm`; the file's own header says it "Verifies the argument-block copy, frame establishment, and one-instruction local return" and expects exactly one host signal):

```
SET_LW 0 7
SET_LW 1 9
CALL 5 2 0
STORE_LR 2 r0
JCMP_LW 128 9 2 16 fail
HOST_SIGNAL
fail:
END
ENTRY_END
FUNC_START 5 8
LOAD_RL r0 0
LOAD_RL r1 1
ALU_LW 0 0 3 0 1
RET_LW 3
FUNC_END
```
  (Preceded in the file by `KERNEL_ID 101 1` and `ENTRY_START 0 256 256 128 8 64`. `CALL 5 2 0` = call func 5 with 2 argument words starting at local slot 0; `JCMP_LW 128 9 2 16 fail` = kind 0x80 (rhs is immediate), compare op 9 (`!=`), slot 2 vs 16, jump to `fail` if not equal; `ALU_LW 0 0 3 0 1` = i32 add, dst slot 3 = slot 0 + slot 1.)
- Also from the repo, a different style (`E`): `L/benchmarks/vm/next.e:20-38` (kernel + two ping-pong workers).

### Tests for the ISA
- `L/unittests/sanity/`: **146 normal probe files and 391 fault probe files** (`find -maxdepth 1 -type f`; 133 normal `.epaasm` + 13 `.e`). Fault probes require a specific fault message (`sanity/README.md`). Coverage notes per family: `coverage/{cs_,ctl,gm,lb,sys}.md`.
- `L/unittests/tests/`: 1,273 `.e` tests; `L/unittests/ctests/`: 34 C files with 228 `CTEST(` declarations (grep). The performance doc cites "`ctest_runner` (150)" and "110/110" unit directory at earlier dates (`D/HOST_INTERPRETER_PERFORMANCE.md:98-101, 140-142`); those are historical figures, not current.
- Static lint: `scripts/isa_lint.py`, `scripts/peephole_slot_lint.py` run before the shared-library build (`L/Makefile.in:68-70, 80`).

---

## Program loading

### Image formats
- **Flat EPA blob**: a concatenation of loader records and code. `epa_program_parse` walks it once, decoding each opcode width and rejecting truncated or unknown opcodes (`S/epa_program_loader.c:504-555`), handling `DATA_BLOCK` constants, `ENTRY_START` (id < 256, no duplicates, body length checked, `:557-615`), `KERNEL_ID` (exactly one, 64-bit uid from two u32; `:617-650` region), `SET_MODE`, `FUNC_START`, `AT_ENTRY_START`, pools and ACL manifest records. It also scans each worker body for the round-end marker (`WORKER_ROUND_END_MARK`, `:225-243`, `:613`) and builds function/AT lookup tables so `CALL` does not scan linearly (`D/HOST_INTERPRETER_PERFORMANCE.md:~85-93`). Label: IMPL+TESTED (sanity `fault/` probes for loader malformations exist; I did not enumerate them).
- **`EPABNDL1`** bundle: 16-byte header (magic, version, count) then 24-byte index records (path offset/len, blob offset/len, flags) (`S/epa_kernel_so.c:126-129, 7655-7700`). Each entry becomes a kernel in an `EpaKernelModule`. The docs call it the "Legacy Raw Bundle" used only for the IO-chipset firmware path (`/home/nyhl/workspace/elara.cpp/docs/ELXPE001_FORMAT.md:5-9`).
- **`ELXPE001`**: signed executable container with a section index; section 2 holds the EPA binary (an EPABNDL1 payload), section 6 the target "Elara generation" (1 = 64-bit kernel ids, today; 2 = 128-bit ids), plus JSON attributes, PNG/vector assets, optional i18n bundle (`/home/nyhl/workspace/elara.cpp/docs/ELXPE001_FORMAT.md:11-60`; magic/section ids `S/epa_kernel_so.c:136-140`; generation check `:7384-7400`, `S/epa_kernel_so.h:~113-131`). Every guest load path refuses an image whose target generation differs (`S/epa_kernel_so.h:~120-131`). Signature policy lives in the OS/firmware layers; not researched here.
- Guest-visible load operations: `PROCESS_SPAWN`, `DYNLIB_IMPORT`, `DYNLIB_IMPORT_PID`, `BOOT_STAGE_IMAGE` (`S/opcodes/epa_opcodes.x:~140-148`); spawned processes are registered but inactive until an explicit `PROCESS_CONTEXT_SET(ACTIVATE)` (`S/epa_kernel.h:~86-94`).

### "Kernel .so", the ABI and the hook mechanism (correcting the premise)
- There is **no `dlopen`/`dlsym` plugin loading** in `S/` (grep finds none). A "kernel" is not a shared object. `epa_kernel_so.c` is the in-process kernel/module runtime (name is historical): it creates kernels (`epa_kernel_create`), loads blobs/bundles into `EpaKernelModule`s, tracks the PID/uid registry, routes signals, and manages scheduler attachment (`S/epa_kernel_so.h:45-110`).
- `libepa_kernel.so` is just a **"legacy shared" build artifact of the whole VM** used by the unit runner (`L/Makefile.in:16, 80-82, 132`). The primary product is the static library `libElaraParallelAssembly.a` (`:15, 66`). The unit runner loads the `.so` with `-ldl` (`:138`).
- **Embedding ABI**: a C API in `epa_kernel_so.h` (create/destroy kernel, `epa_kernel_set_signal_callback`, `epa_kernel_set_host_signal_callback`, find by id/uid, retire, process spawn from a bundle, ...) (`S/epa_kernel_so.h:45-110, 133+`). The host (Elara OS app, `elara-os/cpp/src/ElaraOsEpaVmHost.cpp`) uses it.
- **Hooks**: `EpaFlowHooks` (`S/epa_instruct_common.h:64-180`) is a struct of **52 callbacks** (`on_entry_exec`, `on_far_signal`, `on_request_at`, `on_process_spawn`, `on_euci_listen`, ...). The interpreter executes the instruction's local part and calls the hook for anything that needs kernel/system state; `kernel_install_standard_hooks` fills them with the `hook_*` functions of `epa_kernel_hooks.c` (`S/epa_kernel_so.c:4406-4418`; declarations `S/epa_kernel_hooks.h`). This is the "ISA vs kernel services" seam. Label: IMPL+TESTED (everything above the sanity layer runs through it).
- Host "signals": `HOST_SIGNAL` (0x1B) and `SIGNAL` hand data to the embedding host through a callback; this is how tests count results ("`EXPECT: host_signals 1`", `sanity/README.md`).
- Non-flow backend vtable: `EpaNonFlowBackendVTable.exec_one` (`S/epa_backend_nonflow.h:46-58`) lets a backend execute non-flow opcodes; the shipped default in `epa_kernel_so.c:28-37` is a "null" backend that returns `NOT_MINE`, i.e. the interpreter in `epa_instruct_common.c` (7,481 lines) does the work. There is **no second real backend** plugged into this seam. Label: seam = IMPL; alternative backends = PLANNED.
- Compile-time ACL switches for benchmarking exist (`EPA_DISABLE_GSM_ACL`, `EPA_DISABLE_KERNEL_ACL`, `D/ACL_BENCHMARK.md:12-25`). **No results were recorded** (`D/acl_benchmark_results/` holds only a README). So no ACL-overhead number can be quoted.

---

## Backends

| Backend | What it is | Status | Evidence |
|---|---|---|---|
| Host interpreter (C, switch-based) | The VM. `epa_instruct_common.c` executes one instruction per `epa_flow_step`. Runs under the global-pool or debug scheduler. This is what Elara OS runs on. | **IMPL+TESTED** | `S/epa_instruct_common.c`; `D/HOST_INTERPRETER_PERFORMANCE.md`; sanity suite |
| JIT | None. No JIT code, no mention in any doc except one bullet "GPU / JIT friendly" as a design intent in `D/EPA_MEMORY_MODEL.md:162`. Speed work so far is interpreter tuning and E-compiler peepholes (`-O0/-O1/-O2`). | **PLANNED/DOC-ONLY** (not even planned in docs; only a design-intent phrase) | grep `\bjit\b` in `L/src`,`L/docs` |
| CUDA / GPU | One 16-line file `S/cuda/epa_cuda_smoke.cu` (a dummy kernel writing `0xE9A00001` plus a device-count probe). `make cuda-build` compiles it only if `nvcc` exists; `make cuda-run` prints "CUDA smoke target is compile-only for now" (`L/Makefile.in:191-211`). No VM instruction runs on a GPU. `EPA_SCHED_CUDA_HOTIDLE` has no vtable (`S/epa_kernel_so.c:7035-7044`). `SET_MODE kind 1 (backend)` is parsed and ignored: "Backend mode is retained as image metadata for future backends" (`S/epa_program_loader.c:638-641`). `epa_server.c` (an OpenGL/CUDA runner) is almost entirely commented out. | **PLANNED/DOC-ONLY** (smoke object = PARTIAL at most) | cited files |
| Atomic-task "CUDA backing plugin" | Described only as a possible future replacement: "A CUDA AT backing plugin may replace worker execution here, but it must consume the same E descriptors ..." (`D/NN_BACKEND_MILESTONES.md:38-40`). | **PLANNED/DOC-ONLY** | doc |
| NN backend | There is no separate native NN backend. NN inference is an **E library** (`L/e/stdlib/nn/*.em`: model format, HF/safetensors import, tokenizer, KV cache, runtime tensor tables, per-stage executors) that issues ATs executed by the CPU AT pool. README states a 32-layer BF16 Phi-3-compatible checkpoint run on the host unit runner produces `"The capital of France is"` -> `"Paris."` and is compared against a numpy oracle (`L/e/stdlib/nn/README.md:200-225`; one-layer baseline deviations recorded `:208-214`). I did not re-run it (needs multi-GB weights). OS-hosted checkpoint streaming/generation is "explicit follow-on work" (`:196-197`). The milestone doc B1-B5 is a plan that "starts only after the E stdlib graph/model format is stable" (`D/NN_BACKEND_MILESTONES.md:1-22`): B1 AT lowering, B2 fused execution, B3 EUCI daisy-chain coprocessor placement, B4 VHDL acceleration experiments, B5 OS service packaging. | E-path inference on CPU = **IMPL (host-probe tested, project-reported)**; B1-B5 productization = **PLANNED/DOC-ONLY** | cited files |
| gfx3d (software 3D) | Pure-E 3D pipeline (cull, LOD, slice, project, fog, depth-sort) producing a flat 2D draw list; the OS compositor `scene3d` widget rasterises it with fill/blend/line primitives. "about 1,000 VM instructions per drawn point, i.e. roughly 32 ms for 1,000 visible points" (global pool, ~30 ns/instruction). Triangles/quads, text labels, AT-parallel frame build are roadmap items. Not a GPU backend. | Draw-list pipeline + compositor widget = **IMPL** (per doc); hardware/AT raster = **PLANNED** | `D/GFX3D.md:1-18, 64-71, 119-125` |
| Display "rect span" opcodes | `GHS_FILL_RECT_SPAN_L`, `GHS_BLIT_GLYPH_SPAN_L`, `GHS_BLEND_RECT_SPAN_L`, `GHS_BLIT_RGB24_SCALED_SPAN_L` do at most 16 pixels of one row per instruction so cost does not grow with rect size (`S/opcodes/epa_opcodes.x:~120-125`). | IMPL | table |
| FPGA / VHDL silicon | Component-first VHDL in `elara.cpp/vhdl/` (not in `L`). README: "does not yet define a unified processor" (`vhdl/README.md:3`); first FPGA model is an accepted **topology** of 8 slim-core slots + 2 full engines (`vhdl/FPGA_CORE_LAYOUT.md:1-25`). Verification is by GHDL simulation testbenches and a regression script (`vhdl/README.md:239-279`; `vhdl/CURRENT_SILICON_STATUS.md:46-60`). Status doc dated "Last reconciled 2026-09-21" with later flags to 2026-11-17: silicon "now executes the v47-v58 slim additions", closed against the VM by parity fixtures; open items remain (blend and scaled-RGB24 have no pixel engine; yield/sleep difference carried to a later frame) (`vhdl/CURRENT_SILICON_STATUS.md:46-60, 62-80`). The opcode-status doc counts "144 / 146 runtime opcodes executed by a silicon execution unit" as of toolchain generation 21 (`vhdl/components/elara_core/OPCODE_IMPLEMENTATION_STATUS.md`, "Current result"); that doc says its tables "still describe generation 21". I found no evidence of a synthesized-to-board run in the files I read. | **PARTIAL** (RTL components + simulation parity; no physical chip evidence read) | cited files |
| ISA parity plan | Despite the name, `D/ISA_PARITY_PLAN.md` is about **instruction-density parity with x86** for the E compiler's output, not VM-vs-silicon parity: after v50 each benchmark kernel executes at or below x86 -O2's instruction count except the counted `loop` (`:1-25`; table `D/HOST_INTERPRETER_PERFORMANCE.md:467-490`). | Compiler/ISA tuning = **IMPL**; remaining items F.1/F.2 compiler work = PLANNED | cited files |

Interpreter speed in one line: roughly 30 ns (about 100 host instructions) per VM instruction after the 2026-09-19 optimisation work, down from about 190 ns (`D/HOST_INTERPRETER_PERFORMANCE.md:66-67`). The doc's own list of what remains: per-step fixed cost (~100 host instructions), E code generation, kernel-load zero-fill (`:1152-1166`).

---

## Benchmarks

Only numbers present in repository files are listed, each with its source and conditions. There are **no benchmark result files** in `L/benchmarks/` (only the `.e` kernels, `vm_bench.c`, `run_vm_benchmarks.sh`); all numbers are inside docs, written by the developers on their own machine, and were not re-run. `Only compare runs from the same machine` (`D/HOST_INTERPRETER_PERFORMANCE.md:46`). Do not present these as vendor-neutral benchmarks.

Benchmark kernels (workloads): `loop` 1M scalar-loop iterations (~20 VM instr each), `call` 1M calls, `mac` 1M BF16->F32 multiply-adds, `crc` CRC32C over 1 MiB, `manyfuncs`, `ghs`, `at_*` AT launch/contention kernels (`D/HOST_INTERPRETER_PERFORMANCE.md:14-29`).

1. **Interpreter wall time, 2026-09-19**, "8-thread host, global pool unless noted" (`:54-66`). Original = `-O0` library on the debug scheduler; "all changes" = `-O3` build plus interpreter fixes:

| Kernel | Original | After all changes |
|---|---|---|
| `loop` | 3.85 s | 0.64 s |
| `call` | 10.3 s | 1.31 s |
| `mac` | 50.1 s | 6.15 s |
| `crc` | 15.1 s | 2.18 s |

   Machine type is not stated in this doc section; `D/AT_COMPETITIVE_PLAN.md:34` names the AT-side host as "4-core/8-thread i7-3615QM" (a 2012-era mobile CPU), which is the likely machine but is only stated for the AT table.
2. **E compiler `-O0` vs `-O2`** (same VM build, global pool): `loop` 0.66 -> 0.46 s, `call` 1.30 -> 1.07 s, `mac` 6.20 -> 4.97 s, `crc` 2.16 -> 1.61 s, `manyfuncs` 1.38 -> 1.09 s, `ghs` 0.90 -> 0.69 s (`:126-135`). Dated before the later ISA changes (v46-v52), which cut executed instruction counts further.
3. **Executed-instruction counts vs x86 -O2** (not wall time; `EPA_VM_PROFILE=1`, `benchmarks/vm`, `-O2`, build v48 -> v50): `mac` 11.0 VM instructions per element vs gcc x86 -O2's 14.0 (ratio 0.79); `call` 0.89; `manyfuncs` 1.00; counted `loop` 1.50 against a closed-form rewrite, 0.75 against the loop gcc keeps (`:467-492`). This measures instruction density, not speed.
4. **Hand-off latency**, 100k ping-pong round trips under the global pool: `next` 7.3 us, `immediate next` 3.8 us, `far_next` 17.0 us, `immediate far_next` ~5.5 us per hand-off (`:673-684`). Machine not restated.
5. **AT fixed cost**: 65,536 near-empty items, 8 threads: 0.634 s (9.8 us/item) as single items vs 0.014 s (0.2 us/item) in blocks of 64 (`:977-990`).
6. **AT arithmetic**: `at_span` 8.4M multiply-adds in 6 ms on eight threads (1.4 G MAC/s) (`:855-858`, 2026-09-20).
7. **One 32-layer Phi-3-class token ("token phase", real weights, ~3.7G MACs, 8 AT threads, global pool, i7-3615QM per `D/AT_COMPETITIVE_PLAN.md:34`)**: 260 s -> 133 s -> 88 s -> 11.0 s -> ... -> 3.4 s after "M5", and the plan table lists 2.7 s after "M6" (`D/HOST_INTERPRETER_PERFORMANCE.md:807-830, 863-880, 1096-1115`; `D/AT_COMPETITIVE_PLAN.md:36-42`). **Caveat that matters**: these were measured on 2026-09-20 with the `SPAN_F32_L` span opcodes (e.g. `MATVEC_G`). Those opcodes were **removed on 2026-10-22** (toolchain v43) and now exist only as stdlib E loops over scalar ops (`S/opcodes/VM_FEATURE_CHANGELOG.md:848-871`). I found no re-measurement of the token phase after that change. Do not quote the 2.7-3.4 s figure as the current number.
8. **gfx3d**: ~1,000 VM instructions per drawn point, ~32 ms per 1,000 visible points, ~30 ns/instruction (`D/GFX3D.md:68-70`).
9. Unit/probe counts that could be quoted as test-suite facts (file counts): 146 + 391 sanity probes, 1,273 `.e` unit tests (see Instruction set > Tests).

Not available: any published GPU, FPGA/silicon, multi-machine, or comparison-with-another-VM benchmark; any ACL-overhead result (README only); any latency/throughput figure for a current production workload.

---

## Doc/code disagreements

Trust-code ordering. Each line: what the doc says -> what the code says.

1. **Global pool default thread count**: `S/epa_sched_global_pool.h:17,48` "0 = auto (4 * ncpu)" -> `S/epa_sched_global_pool.c:767-772` uses online CPUs (min 4), no multiplier. The infomercial note 02 (line "default 4 x CPUs") inherits the header error; correct it.
2. **`CALL` encoding**: `D/EPA_CALLING_CONVENTION.md:39-66, 123-132`, `D/EPA_MEMORY_MODEL.md:~46-48`, and `D/HOST_INTERPRETER_PERFORMANCE.md:315-340` describe `SYSARG_LW 0 k src; CALL <func_id> <argc>` (v45, 5 operand bytes). Code and table implement v47: `CALL <func_id:u32> <argc:u8> <base:u32>` (9 param bytes), arguments copied from caller local words `base..base+argc-1`, `sys_args` untouched (`S/epa_instruct_common.c:4785-4800`; `S/opcodes/epa_opcodes.x:~67`; `D/EPA_OPCODES.md:216` is correct). `D/EPA_OPCODES.md:228-229` itself still says "the arguments are the argc words of sys_args" (internal contradiction). `S/vm/epa_vm.h:~107-110` comment also still describes the v45 form. The assembly snippet above (`CALL 5 2 0`) shows the real v47 form.
3. **Opcode counts**: `S/opcodes/VM_FEATURE_CHANGELOG.md:5-7` says "176 numeric entries, including 165 runtime-executable"; the table has **184 entries / 169 runtime** (parse). `vhdl/components/elara_core/OPCODE_IMPLEMENTATION_STATUS.md` "Current result" says 105 slim + 41 full runtime = 146 as of generation 21; the VM today has 115 slim + 54 full = 169. `/home/nyhl/workspace/elara.cpp/ELARA_PROJECT_CHECKLIST.md:~2529` says "143 of 145 runtime opcodes". `D/HOST_INTERPRETER_PERFORMANCE.md:~72` says the opcode table has "161 entries". All are historical snapshots. Use 184/169 with the date and note it moves.
4. **GPU residency**: `D/ELARA_STACK_OVERVIEW.md:32,126,134` ("EPA kernels run fully on GPU", "GPU-first") and `D/EPA_OPCODES.md` "GPU Semantic Layer" (45 GPU_* mnemonics) -> no GPU execution code and no GPU_* opcodes exist (see Backends).
5. **Atomic Tasks as CUDA subroutines**: `D/ELARA_WORKER_PIPELINE.md:32-33` ("A GPU/CUDA subroutine launched/managed by EPA") and `D/ELARA_EPA_ATOMIC_TASKS.md:319-325` -> ATs run as E/EPA `at_entry` blocks on host CPU threads; the C AT files are unit-test-only (Makefile excludes them).
6. **Worker pipeline mnemonics** (`WAIT_NEXT`, `NEXT`, `OUT_GHS`, `ATOMIC_TASK`): `D/ELARA_WORKER_PIPELINE.md:162-190` -> not opcodes. Also its "Workers never allocate; only kernel ingress allocates" (`:317`) is a draft rule; `G_ALLOC` exists as an ordinary opcode (0x50).
7. **Stack overview "Workers never mutate shared state"** (`D/ELARA_STACK_OVERVIEW.md:123`, `:59`) -> workers can write GHS objects they own and GSM entries they have write ACL for (`GSM_PUBLISH_L`, `GHS2GSM_COPY_L`); "no shared mutable state" is better stated as "no ambient shared memory; shared state only via explicit handles and ACL-checked names". (Interpretation; the doc's invariant is a design statement.)
8. **Scheduler enum**: `EPA_SCHED_CUDA_HOTIDLE` listed but unimplemented; `epa_sched_global_pool.h:7` comment still mentions `EPA_SCHED_CPU_THREAD`, which is gone (`epa_sched_global_pool.c:9-12`).
9. **`SPAN_F32_L` / `CRC32C_BLOCK`** appear as live opcodes in `D/AT_EXECUTION_SEAMS.md`, `D/AT_COMPETITIVE_PLAN.md`, `D/NN_BACKEND_MILESTONES.md:55-56` (B4 still lists `CRC32C_BLOCK`), and parts of `D/HOST_INTERPRETER_PERFORMANCE.md` -> removed 2026-10-22.
10. **`D/EPA_OPCODES.md` "Control Flow / Kernel-Worker Scheduling" lists `SYNC` as "Worker -> kernel signal"** while also being volatile-register-clobbering; fine. Minor: table lists `JMP` etc. by short name while the table names are `JMP_REL32` etc. (table entries `JMP_REL32` with mnemonic `"JMP"`, `S/opcodes/epa_opcodes.x:~39`); harmless.
11. **Registers**: `D/EPA_MEMORY_MODEL.md:~30` says "`r0..rN`"; code has exactly four (`S/vm/epa_vm.h:15`).
12. **Native vs. text**: `D/ELARA_EPA_ATOMIC_TASKS.md` says "The AT list is intentionally complete"; the native C AT files cover 12 tasks (e.g. `at_flash_attn`, `at_mlp_fused`) while the doc lists ~25 AT names; the E path uses its own executors in `nn/elara_*_executor.em`. Task id numbers in the pipeline doc appendix (100-190) are "placeholder" (`:328`).

---

## Unverified/open

- I did not build the VM or run `make sanity` / `make test` / any benchmark. All test/benchmark statements are file counts or the developers' own recorded numbers.
- Not read in depth: `S/epa_instruct_common.c` beyond the CALL/RET/WAIT_FOR_DATA/FAR_SIGNAL handlers; the GHS reader/writer-lock implementation (`S/memory/epa_ghs.c`) behind the AT "freeze"; `S/memory/epa_gms.c`; the ingress queue-full behaviour (`D/ELARA_SIGNAL_QUEUE_FULL_AUDIT.md`); `D/KERNEL_EVENT_SYSTEM.md`; `D/EPA_INTER_PROCESS_SIGNALS.md` (security notes 02 cover signalling); `D/VIDEO_CONTROLLER_CONTRACT.md`; E language details beyond the two files cited.
- `FAR_SIGNAL_TRY` (0x48): confirmed no C execution path by changelog + grep; I did not check what the interpreter does on executing it (presumably a decode/unknown-op fault).
- Whether the OS's "automatic" pool size in production boots uses the front-panel `ELARA_OS_VM_CORES` setting is host-app behaviour (`ElaraOsEpaVmHost.cpp:563-578`); I did not read the OS front panel.
- Numeric claim "30 ns / VM instruction" is from the 2026-09-19 section and predates ISA v46-v52 and later compiler passes; the current figure is unknown. Executed instruction counts changed substantially after that (e.g. `call` 8,388,628 -> ... per `:581-620`).
- No evidence either way on whether any silicon has been synthesized to a physical FPGA board; I saw only GHDL simulation workflows and doc language about the "first FPGA model" topology. I did not read the 3,416-line `vhdl/CURRENT_SILICON_STATUS.md` end to end (only the first ~100 lines and keyword greps), and its quantitative tables are marked by its own text as describing generation 21.
- `ElaraScript` (the host orchestration layer described in the stack overview) is not part of this repo subtree and was not researched.
- The statement "EPA is out of alpha; only stability/security work now" was given in the task brief; I did not find a doc that says so. The changelog and checklist show active feature work (new opcodes and selectors dated through 2026-11-17), which a careful site claim should not contradict (e.g. do not say the ISA is frozen; `epa_opcodes.x:~9-12` says numeric assignments are an encoding ABI and changes require rebuilding every image, and the changelog shows opcodes were added and retired as recently as 2026-10-27).

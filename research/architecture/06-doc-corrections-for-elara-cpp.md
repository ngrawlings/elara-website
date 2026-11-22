# Documentation corrections for the elara.cpp maintainers

Consolidated from architecture notes 01-05 (`research/architecture/`), `infomercials/02-security-claims-and-evidence.md` and `infomercials/research/01-04`. Snapshot: elara.cpp HEAD `72c1a9db` (2026-11-22), toolchain build version 61. Code is trusted over docs. Line numbers come from the notes and drift daily, so re-check before editing. Nothing in `/home/nyhl/workspace/elara.cpp` was modified.

Path shorthand (all under `/home/nyhl/workspace/elara.cpp/`): `LPA` = `libElaraParallelAssembly`, `VMD` = `LPA/docs`, `src` = `LPA/src`, `docs/` = repo-root `docs/` (the `ELARA_OS_*.md` documents live here, not in `elara-os/`).

Priority: High = could mislead a reader about security or capability. Medium = wrong or dated detail a developer would trip on. Low = cosmetic or housekeeping.

Security-doc scope: security-related entries say only "doc lists a gap, code now has the check", or "doc wording does not match code, owner to reword". Open weaknesses are not described here; they stay in the owner-facing notes.

## Summary of the highest-priority items

1. `docs/ELARA_MEMORY_INTEGRITY.md`, `docs/ELARA_VM_SECURITY_TEST_INVENTORY.md`, Security Centre `TEST_DESCRIPTIONS.md` ID 12 and `unittests/sanity/coverage/*.md` still list gaps that the code now closes (owner check, zeroed allocation, `L_ALLOC` overflow, wrapping local move, GSM handle rebinding). Date-stamp or update them.
2. `VMD/ELARA_STACK_OVERVIEW.md` and `VMD/EPA_OPCODES.md` ("GPU Semantic Layer", 45 `GPU_*` mnemonics) describe a GPU-resident EPA. The code is a CPU thread-pool interpreter with no GPU execution path and no `GPU_*` opcodes.
3. `VMD/KERNEL_EVENT_SYSTEM.md`, `VMD/ELARA_WORKER_PIPELINE.md` and `VMD/ELARA_EPA_ATOMIC_TASKS.md` present tiered events, `WAIT_NEXT`/`OUT_GHS` and CUDA atomic tasks as the system. None exist in the VM. Mark them DESIGN / NOT IMPLEMENTED.
4. `ELARA_STACK_OVERVIEW.md:123` and `EPA_MEMORY_MODEL.md` section 4 say workers never mutate shared state. Workers write GHS objects they own and publish GSM records under ACL.
5. `docs/ELARA_OS_OVERVIEW.md:132` and `docs/ELXPE001_FORMAT.md` call ELXPE001 "signed". Signature enforcement is a software policy setting, and older docs still mention a VM signature gate that was removed in 2026-09.
6. `docs/ELARA_OS_PROCESS_MODEL.md:63-66` attributes the sudoers check to the process authority. The code puts that check in a different component.
7. `vhdl/reports/VHDL_BACKEND_SUPPORTED_DEFAULTS.md` and `notes/silicon-os-emulation-blockers.md` say "real-image boot/gate passed". The checklist says the OS did not run on the VHDL model and the frame milestones were mocked.
8. `ELARA_PRIORITY_TASKS.md` closes with "Milestone achieved" while tasks 3-6 and five alpha gates are unticked.
9. Opcode and test counts disagree across at least 7 files (127 / 143 / 146 / 148 / 161 / 165 / 176 vs the table's 184 entries, 169 runtime). Pick one dated source of truth.
10. `CALL` encoding (v45 `SYSARG_LW` + 5 bytes) is still documented in 3 docs and a header comment. The code is v47 (`CALL func_id argc base`, 9 operand bytes), and `EPA_OPCODES.md` contradicts itself.

---

## 1. VM docs (`LPA/docs`) and VM source comments

| ID | File (lines) | What it says | What the code/tests show (evidence) | Suggested fix | Pri |
|---|---|---|---|---|---|
| V1 | `VMD/ELARA_STACK_OVERVIEW.md:12-33,32,126,134`; "ElaraScript (Host)" layer | EPA is "designed to live 100% on the GPU", "GPU-first"; ElaraScript is the host layer | CPU thread-pool interpreter; the scheduler factory maps only `DEBUG` and `GLOBAL_POOL` (`src/epa_kernel_so.c:7036-7045`); `src/cuda/` is one smoke file; the host is C++ and Python; `.es` is an install-script language (`elara-os/ELARA_SCRIPT.md:1-6`) | Rewrite as "CPU VM today, GPU is a design target" and update the host-layer description | High |
| V2 | `VMD/EPA_OPCODES.md` "GPU Semantic Layer" (45 `GPU_*` mnemonics) | GPU opcodes are part of the ISA | No `GPU_*` entries in `src/opcodes/epa_opcodes.x`; no GPU execution code | Move to a clearly labelled "planned, not in ISA" appendix | High |
| V3 | `VMD/KERNEL_EVENT_SYSTEM.md:16-26,77-92` | Four-tier topology (GPU, cluster, LAN, WAN); event record `RUN/IDLE/NEED_DATA/NEED_SHARD/HALT` | Not implemented. `NEED_SHARD`/`NEED_DATA` appear nowhere in `*.c/*.h/*.e`; `EPA_SCHED_CUDA_HOTIDLE` is an enum value only. The real mechanisms are the kdbg event stream, fault events, `ProcessLifecycleEvent` and the pool condvar idle | Add "DESIGN ONLY, not implemented" banner; point to the real event mechanisms | High |
| V4 | `VMD/ELARA_WORKER_PIPELINE.md:32-33,162-190,317,328` | `WAIT_NEXT`, `NEXT`, `OUT_GHS`, `ATOMIC_TASK`; "Workers never allocate"; atomic task as GPU/CUDA subroutine; task ids 100-190 | Not opcodes (grep of `src/`); the real analogues are `FAR_NEXT` (0x2A) and `WAIT_FOR_DATA` (0x16); `G_ALLOC` is an ordinary opcode (0x50); ids are "placeholder" per the doc itself | Banner "proposed / draft"; mark the verification-hooks list as not current behaviour | High |
| V5 | `VMD/ELARA_EPA_ATOMIC_TASKS.md:319-325`, "AT list is intentionally complete" | Atomic tasks run as CUDA subroutines; the list is complete | Atomic tasks run as E/EPA `at_entry` blocks on host threads. The native C AT files (12 tasks) are unit-test-only (the Makefile excludes them), while the doc lists about 25 names; the E path uses `nn/elara_*_executor.em` | Correct the execution-model statement; reconcile the task list | High |
| V6 | `VMD/ELARA_STACK_OVERVIEW.md:59,123,40-45`; "ring buffers and SYNC" | "Workers never mutate shared state"; workers communicate via ring buffers and SYNC | Workers write GHS objects they own and GSM entries they hold write ACL for (`GSM_PUBLISH_L`, `GHS2GSM_COPY_L`). Inter-process traffic uses far_signal and the OS signal system (`src/epa_instruct_common.c:4533-4695,6075ff`) | Restate as "no ambient shared memory; shared state only via explicit handles and ACL-checked names" | High |
| V7 | `VMD/EPA_MEMORY_MODEL.md` section 4 (`:88-102`) | "Workers cannot directly mutate global state; communicate via OUT queues and SYNC" | The transfer fabric exists (`WORKER_TRX_OUT_L`, `KERNEL_TRX_IN_L`), but workers also allocate and write owned GHS objects and publish GSM records directly under ACL | Describe the actor-model intent and the full mechanism | High |
| V8 | `VMD/EPA_MEMORY_MODEL.md:12-18`, `:106-123`, `:115`, `:~30`, `:69` | Three storage classes; `G_PTR (host only)`; registers `r0..rN`; local-slot bounds wording; no mention of per-kernel GHS, one-owner rule, `G_HANDOVER`/`G_KEEP`, round-end auto-free, tags | More classes exist (byte arena, dynamic pools, GHS, GSM, TPM state, constants); `G_PTR` is executable by the owning worker (`src/epa_instruct_common.c:6816-6838`); exactly 4 registers (`src/vm/epa_vm.h:15`). The local-slot check scope (`:69`) does not match the code (`epa_vm_local_abs_checked`, `src/epa_instruct_common.c:327-340`); owner to reword | Rewrite sections 1 and 5 against `ELARA_STACK_OVERVIEW.md:66-85`; fix the register count; reword `:69` | Medium |
| V9 | `VMD/EPA_CALLING_CONVENTION.md:39-66,123-132`; `VMD/EPA_MEMORY_MODEL.md:~46-48`; `VMD/HOST_INTERPRETER_PERFORMANCE.md:315-340`; `VMD/EPA_OPCODES.md:228-229`; `src/vm/epa_vm.h:~107-110` (comment) | `SYSARG_LW 0 k src; CALL <func_id> <argc>` (v45, 5 operand bytes); args come from `sys_args` | v47: `CALL <func_id:u32> <argc:u8> <base:u32>` (9 bytes), args copied from caller locals `base..base+argc-1`, `sys_args` untouched (`src/epa_instruct_common.c:4785-4800`; `src/opcodes/epa_opcodes.x:~67`). `EPA_OPCODES.md:216` is correct, `:228-229` contradicts it | Update the 3 docs and the header comment to the v47 form; fix `:228-229` | Medium |
| V10 | `src/opcodes/VM_FEATURE_CHANGELOG.md:5-7`; `VMD/HOST_INTERPRETER_PERFORMANCE.md:~72` | "176 entries / 165 runtime"; "all 161 entries" | Table has 184 entries, 169 runtime (115 slim + 54 full), per the parse in note 01 (`src/opcodes/epa_opcodes.x`) | Use 184/169 with a date; add "moves with the ISA" | Medium |
| V11 | `VMD/HOST_INTERPRETER_PERFORMANCE.md` (wall-clock tables dated 2026-09-19/20; "30 ns / instruction"; "at or below x86 -O2") | Wall-clock and per-instruction numbers read as current; the machine is unnamed ("8-thread host") | Toolchain has moved 22 to 61; a later scratch run was faster; "at or below x86" means VM instruction count on 6 micro-kernels, not speed. The i7-3615QM is named only in `AT_COMPETITIVE_PLAN.md` | Name the machine, date every table, add "software interpreter on a host CPU; instruction counts are not time" | Medium |
| V12 | `VMD/AT_EXECUTION_SEAMS.md`; `VMD/AT_COMPETITIVE_PLAN.md`; `VMD/NN_BACKEND_MILESTONES.md:55-56`; parts of `HOST_INTERPRETER_PERFORMANCE.md` | `SPAN_F32_L` and `CRC32C_BLOCK` as live opcodes (B4 still lists `CRC32C_BLOCK`) | Both removed 2026-10-22 (`VM_FEATURE_CHANGELOG.md`) | Strike or mark retired | Medium |
| V13 | `src/epa_sched_global_pool.h:17,48,7` (comment); `src/epa_scheduler.h` | "0 = auto (4 * ncpu)"; mentions `EPA_SCHED_CPU_THREAD`; `EPA_SCHED_CUDA_HOTIDLE` listed | Auto = online CPUs, minimum 4, no multiplier (`src/epa_sched_global_pool.c:767-772`); `CPU_THREAD` is gone (`:9-12`); `CUDA_HOTIDLE` is unimplemented | Fix the comments; mark `CUDA_HOTIDLE` as reserved | Medium |
| V14 | `VMD/EPA_INTER_PROCESS_SIGNALS.md:141,252-254` | An unlisted sender is rejected with `ACL_REMOTE_NOT_ALLOWED`; `host_signal` pushes frame data to the Vulkan host; omits `far_next`, `far_signal_try`, the sized-signal fault and `RESOLVE_WORKER` | `ACL_REMOTE_NOT_ALLOWED` is for the implicit-worker case; an explicit target worker not listed faults `ACL_ROUTE_DENIED` (`src/epa_kernel_so.c:3189-3222`, verified in this pass). Frames are published as GSM records and `host_signal` is a ready notice (`elara-os/epa/io/frame/frame_io_authority.e:104,159,966,1060`) | Document both fault codes and the missing ops; fix the frame-path paragraph | Medium |
| V15 | `VMD/ACL_BENCHMARK.md:14-17`; `VMD/acl_benchmark_results/README.md` | Build with `make EPA_ACL_CFLAGS=...`; lists `full_acl.txt`, `kernel_acl_only.txt`, `no_acl.txt`, `screenshots/*.png` | No Makefile defines `EPA_ACL_CFLAGS`; the results directory holds only the README (raw tables missing); numbers are single trials the README itself calls unreliable; the disable flags are in `src/epa_kernel_so.c` | Fix the build command, restore or remove the raw-data references, label the numbers unreliable | Medium |
| V16 | `VMD/ELARA_ROADMAP.md` (2026-09-18) | 4-week plan | Overtaken by 2026-09-20 results; it is an AI weight-loading and step-runner roadmap with no OS-security or silicon roadmap | Add "superseded" note and pointers to the silicon status and checklist | Low |
| V17 | `VMD/EPA_OPCODES.md` control-flow table; `src/epa_sched_global_pool.h:7` | `JMP` etc. by short name | Table entries are `JMP_REL32` etc. with mnemonic `JMP` | None needed; add a one-line note | Low |

## 2. Repo-root `docs/` (including the `ELARA_OS_*` documents)

| ID | File (lines) | What it says | What the code/tests show (evidence) | Suggested fix | Pri |
|---|---|---|---|---|---|
| R1 | `docs/ELARA_MEMORY_INTEGRITY.md` (survey 2026-10-07, gap rows 1, 2, 4, 6, 11; `:11-12` calls it a snapshot); `docs/ELARA_VM_SECURITY_TEST_INVENTORY.md` ("Known Gaps" first bullets, coverage rows, "zeroing/scrubbing not implemented") | Lists as open: shared-memory (GHS) owner check, zeroed allocation, `L_ALLOC` overflow, wrapping four-byte local move, GSM handle re-pointing; says `make test` does not run the C tests | Code now has all of these checks: owner check (`src/epa_instruct_common.c:1005-1034`, verified), zero-on-allocate via `calloc` (`src/memory/epa_ghs.c:38-62`, verified), `L_ALLOC` overflow faults (`:7339-7399`), `RLB/LBR_MOV4` widened (`:3701,3723`), GSM handles name-bound (`src/memory/epa_gms.c:2636-2658`); `LPA/Makefile.in:155-167` runs `ctest_runner`. The remaining rows were not re-verified | Add a status column with date and commit per row; mark fixed rows fixed; state exactly what the zeroing covers; re-audit unticked rows | High |
| R2 | `docs/ELARA_VM_SECURITY_TEST_INVENTORY.md` probe counts | 76 probes (inventory 2026-10-07) | Test descriptions list IDs to 78; sanity has 391 fault + 146 normal probe files (+ `co_kernels/` subdirs) | Quote counts only with a date and the command that produced them | Low |
| R3 | `docs/ELARA_MEMORY_INTEGRITY.md` / inventory (call-depth fault gap) | A call-depth fault could halt the whole VM | `src/epa_kernel_so.c:852-858` marks only the faulting kernel `FAULTED`; the broader effect is not covered by a test | Reword to what is established; add a test; owner decides the public wording | Medium |
| R4 | `docs/ELARA_OS_OVERVIEW.md:132`; `docs/ELXPE001_FORMAT.md`; any doc mentioning a VM signature gate | ELXPE001 is a "standard signed executable container"; VM verifies signatures | The VM-boundary signature gate was removed (review 2026-09-09) and moved to software policy; the default policy accepts unsigned images | Say "signature enforcement depends on policy"; remove VM-gate mentions | High |
| R5 | `docs/ELARA_OS_PROCESS_MODEL.md:63-66` | The process authority checks `/etc/sudoers` and invokes the user authority | The check is in the `sudo` CLI app (`elara-os/epa/app/cli/sudo/entry.e`); the process authority applies its own gating (`process_authority.e:195-198,2599-2640`) | Reconcile the description with the code; owner to confirm intended design | High |
| R6 | `docs/ELARA_OS_OVERVIEW.md:116-124` (PID table); `docs/ELARA_OS_BOOT_MODES.md` (PID 2 as shell) | PID 2 shell, 3-999 singletons, 1000+ dynamic | `ELARA_OS_PROCESS_MODEL.md:9-18`, `src/epa_kernel_so.h:92-96` and `elara-os/epa/registry/process/process_protocol.em:1420-1449`: 2 = HID, 3 = shell router, 2000-3999 hypervised machines, 4000+ dynamic | Replace the table with the process-model one | Medium |
| R7 | `docs/ELARA_OS_OVERVIEW.md:9-19` | Layer diagram shows "Python external logic (IO chipset ...)" under the host | `vhdl/EPA_HOST_SERVICE_OWNERSHIP.md` assigns those services to a "C chipset"; only the Python chipset exists in the tree | Show Python as today's implementation and C chipset as planned | Medium |
| R8 | `docs/ELARA_OS_BOOT_MODES.md` (2026-07-13) | Mode 3 desktop "Reserved, not yet part of the firmware bundle" | A login screen, desktop and Start menu run in the EPA VM (`ELARA_PROJECT_CHECKLIST.md:5611-5625`) | Update modes and PID references | Medium |
| R9 | `docs/ELARA_OS_PROCESS_MODEL.md:14` | Shell router at `/elara/apps/shell_router.epa.bin` | Code hashes `/elara/system/shell_router.epa.bin` (`process_protocol.em:1564`) | Fix path | Low |

## 3. elara-os docs, OS comments and test docs

| ID | File (lines) | What it says | What the code/tests show (evidence) | Suggested fix | Pri |
|---|---|---|---|---|---|
| O1 | `elara-os/epa/app/security_centre/TEST_DESCRIPTIONS.md` (ID 12); `LPA/unittests/sanity/coverage/lb.md` ("NO CHECK IN THE VM", 12 invalid-register failures); `LPA/unittests/sanity/coverage/gm.md` rows | Shared-memory loads/stores have no owner check; register operands unchecked | Owner check present (9-10 sanity probes pin it, e.g. `sanity/fault/gm_*_not_owner.epaasm`); registers are checked (`src/epa_instruct_common.c:3650-3654`); `gm.md` already marks findings FIXED 2026-10-26/27 | Mark as fixed with date; add a Centre probe for the owner check | High |
| O2 | `elara-os/NODE_EPA_PORT.md:3,2713-2740` | "Status: design, nothing built yet" | About 66,192 lines of EJS engine in E, Node-style modules, 12 `ejs_*` unit tests, a 166-case oracle; the doc's own phase list has ticked items | Update status and phase list | Medium |
| O3 | `elara-os/SECURITY_FUZZING.md` (D20; section 3 dated 2026-11-02/03); `elara-os/epa/app/security_centre/README.md` | D20 says the Centre host harness fails; README says 73 expected-fault cases, 13 checks | It passed (14 of 14) in the research run; 70 executed denial subtests (archived probes skipped). Defect-list items were not re-verified against current code (517 commits since 11-03) | Fix D20; fix counts; add "status as of date" to each defect-list item | Medium |
| O4 | `src/epa_kernel_so.h:91` (constant) vs `process_protocol.em:1422` | `EPA_PROCESS_SHELL_DEFAULT_PID 2u` | The OS uses `process_shell_router_default_pid 3`; no VM use of the constant found | Fix or remove the constant | Low |
| O5 | `elara-os/epa/registry/process/process_protocol.em:1448` (comment) | "Pids are never recycled" | The VM allocator scans for the next free PID at or above 4000 and can wrap (`src/epa_kernel_so.c:1496-1513`); whether the OS always supplies the PID was not established | Confirm and reword the comment or the allocator contract | Medium |
| O6 | `docs/ELARA_OS_APP_FAULT_HANDLING.md` | Decision-acceptance and rewind semantics | Only timeouts, limits and defaults were cross-checked; the rest is the doc's word | Add test references or mark "design" | Low |

## 4. vhdl docs and silicon status

| ID | File (lines) | What it says | What the code/tests show (evidence) | Suggested fix | Pri |
|---|---|---|---|---|---|
| H1 | `vhdl/reports/VHDL_BACKEND_SUPPORTED_DEFAULTS.md` (2026-09-15); `notes/silicon-os-emulation-blockers.md:4` (2026-09-26) | "Direct real-image VHDL boot passed"; "real-image gate PASS" | `ELARA_PROJECT_CHECKLIST.md:2276` leaves "Run the first real-image VHDL boot" unchecked; frame milestones are "a mocked simulation result, not real rendered output". The TPM/NVRAM tail was read and hash-checked in simulation; the OS did not execute on the VHDL model | Define "real-image passed" once and use the checklist's meaning everywhere | High |
| H2 | `vhdl/CURRENT_SILICON_STATUS.md:3,62-130,67-68`; count tables | "Last reconciled: 2026-09-21"; tables labelled generation 21 | Body has entries through 2026-11-21; the toolchain is at generation 61; counts "not re-audited" | Update the date; re-audit or date-stamp the tables | Medium |
| H3 | `vhdl/components/elara_core/OPCODE_IMPLEMENTATION_STATUS.md` (header, `:48-56`, `:15-22`) | "105 slim + 41 full = 146"; per-page sum is 148; pre-v43 rows for retired opcodes | VM today has 184 entries / 169 runtime (115 slim + 54 full) | Regenerate against the current table | Medium |
| H4 | `vhdl/FPGA_CORE_LAYOUT.md:34-44` (2026-08-31) | "All hardware work to date is slim-core work; the full core will be a separate component" | `CURRENT_SILICON_STATUS.md:3050` and the opcode status report full pages executing through `elara_core` profiles; the scanner-to-scheduler full classification link is still listed as not connected | Update the layout doc and keep the open link visible | Medium |
| H5 | `vhdl/CURRENT_SILICON_STATUS.md:603-625`; `notes/silicon-os-emulation-blockers.md` | Describes the frontier at `HOST_SIGNAL` (pc 233) | Later frames added the scheduler, yields and rings | Mark the section historical | Medium |
| H6 | `vhdl/reports/elara_vhdl_static_report.latest.json` and other `vhdl/reports/*` (2026-09-09 to 09-15) | "latest" report records a failure (`kernel_lookup_router_verify`) | The review records closure in later segments; 448 commits touched `vhdl/` since 09-15 | Regenerate, or rename away from "latest" | Medium |
| H7 | `docs/PARITY_COMPLETION_PLAN.md:3` | "66 of 305" modules graded | Tracker lists 322 modules | Refresh the figures | Medium |
| H8 | `vhdl/EPA_HOST_SERVICE_OWNERSHIP.md:21-50` | "C chipset" owns block devices, networking, HID queue, timer | No C chipset source in the tree; the Python chipset (`elara-os/python/elara_io/virtual_chipset.py`) is the implementation | Mark "C chipset" as planned, or point to the real code | Medium |
| H9 | `vhdl/integration/elara_os_boot/README.md:~136-141` | EPA producer live-verifies "7 of 8" milestones; `FIRST_APP_LAUNCH` not reached | `ELARA_PROJECT_CHECKLIST.md:5611-5625` says all 8 fire (the VHDL side is still a mock) | Update to the later account | Low |
| H10 | `ELARA_PROJECT_CHECKLIST.md:~2529` | "143 of 145 runtime opcodes" | Historical; 169 runtime today | Date the figure | Low |

## 5. E language and toolchain docs

| ID | File (lines) | What it says | What the code/tests show (evidence) | Suggested fix | Pri |
|---|---|---|---|---|---|
| E1 | `LPA/e/CURRENT_E_LANGUAGE.md:1583-1603` | `kernel(SystemOperation system_op)` is required; old `kernel()` is rejected | Reversed: a kernel with parameters is rejected (`LPA/e/e_semantic.c:2101-2103`); all examples and tests use `kernel()`; verified by compiling | Rewrite the section | Medium |
| E2 | `LPA/e/CURRENT_E_LANGUAGE.md:297-299,375-377` | A type's bare body is the validator | Compile error; named blocks required (`e_semantic.c:1895-1910`, commit `92e935cc3`) | Update the examples | Medium |
| E3 | `LPA/e/CURRENT_E_LANGUAGE.md:184` | Type reflection "Not yet in the native compiler" | `reflect_generic.e` passed in the sample run; ambiguity over which compiler is meant | Clarify or update | Low |
| E4 | `E_STATUS.md:1-62` (repo root) | Compiler fixes of 2026-05-21; `test.e` has no output; `dynamic_memory.e` not yet run | Both compile; `dynamic_memory.e` passes the unit runner | Delete, or replace with a pointer to `CURRENT_E_LANGUAGE.md` | Medium |
| E5 | `LPA/e/examples/README.md:3-4` | Examples compile against the current compiler | 2 of 9 fail at HEAD (`sizeof_memset.e`, `type_validate.e`: "virtual expression stack underflow") | Fix the examples or the claim | Medium |
| E6 | `demos/e_examples/README.md` | Dynamic Memory demo with a build command | `epa/dynamic_memory.e` fails: "dynamic pool 'cells' must be declared directly inside a worker body" | Fix the demo | Medium |
| E7 | `LPA/e/stdtools/README.md` | Put checks in `kernel()` because the runner does not deliver worker ingress | Since 2026-09-20 the runner delivers a default message (`LPA/unittests/epa_unit_runner.c:8-10`) | Remove the workaround advice | Low |
| E8 | `LPA/e/e_emit_epa.c:15626` (header comment) | "Some operations remain comments/placeholders" | Most are now hard compile errors (`CURRENT_E_LANGUAGE.md:1370-1380`) | Drop the stale boilerplate | Low |

## 6. README, status, plan and housekeeping files

| ID | File (lines) | What it says | What the code/tests show (evidence) | Suggested fix | Pri |
|---|---|---|---|---|---|
| S1 | `ELARA_PRIORITY_TASKS.md` (tasks 3-6; closing sentence) | Boxes `[ ]` with extensive "Done" text; "Milestone achieved" | Five alpha gates remain unticked | Reconcile boxes and the closing sentence | High |
| S2 | `ELARA_AGENT_API.md` (10 copies) | Same document in 10 places | 5 distinct versions (`md5sum`) | Keep one source and generate or symlink the rest | Medium |
| S3 | `standalone-apps/epadbg/PLAN.md:1623`; F15 | "all 1,107 unit tests"; worker privilege is self-declared | 1,273 `.e` tests now; the privilege model was replaced 2026-10-18 | Update both, or mark the plan superseded | Medium |
| S4 | `epa-dbg/` | Looks like a debugger project | Only build output; source is `epavm/src/EpaDbg*` (`git ls-files epa-dbg` empty) | Remove or add a README pointer | Low |
| S5 | `unresolved_bugs.md` header | Remove an entry when fixed | 28 of 46 resolved entries are kept with dates | Reword the header | Low |
| S6 | `valgrind-logs/20260428-124501-unit-tests.log` | Path names `spirit.cpp` | Legacy C++ unit-test binary, interrupted run, not the VM | Add a README line saying so | Low |
| S7 | Counts across docs | Fault probes 392 / normal 147 in some notes; ctests 228 vs 218/219 | 391 + 146 files (392/147 include `co_kernels/`); 228 `CTEST(` declarations vs 218 or 219 passes from an older prebuilt binary | Record counts with date, command and binary build | Low |

## 7. `Agents.md` (repo root)

| ID | File (lines) | What it says | What the code/tests show (evidence) | Suggested fix | Pri |
|---|---|---|---|---|---|
| A1 | `Agents.md:473-474` | "2026-08-29, all 127 runtime opcodes have isolated execution evidence and 62 verified through integrated `elara_core` profiles" | Runtime opcodes are 169 today; silicon status tables are generation 21 | Date the sentence or replace with a pointer to the generated status | Medium |
| A2 | `Agents.md:480` | "Real per-call stack frames via a new `PREP_CALL` opcode" | `PREP_CALL` was retired in v45; `0x20` is unassigned; `CALL` is v47 form (see V9) | Update to the current call form | Medium |

---

## Where two notes disagreed (verified against source)

| Topic | Note A | Note B | Verdict (evidence) |
|---|---|---|---|
| GHS owner check and zeroing | `infomercials/research/02-workers-ipc-and-privilege.md` section 7-8 repeats inventory text: no owner check, zeroing absent | Notes 01 (infomercials), 03, 04, `02-security-claims-and-evidence.md` and architecture 02: both present | B is right. `src/epa_instruct_common.c:1008-1033` enforces owner on raw GHS moves; `src/memory/epa_ghs.c:38-58` uses `calloc`. The note 02 passages are stale and should not feed any claim. |
| Global pool default thread count | `src/epa_sched_global_pool.h:17,48` and the infomercial note: "4 x CPUs" | Architecture 01: online CPUs, minimum 4 | Architecture 01 is right (`src/epa_sched_global_pool.c:767-772`). |
| Fault code for ACL denial | Doc: `ACL_REMOTE_NOT_ALLOWED` | Architecture 02: that code is only the implicit-worker case; explicit worker gives `ACL_ROUTE_DENIED` | Architecture 02 is right (`src/epa_kernel_so.c:3189-3222`). |
| Local-slot bounds scope | `EPA_MEMORY_MODEL.md:69`: relative to the frame | Notes 01/02: worker-wide | Notes are right (`epa_vm_local_abs_checked` adds frame base and compares to the worker-wide max). Listed as "reword", not detailed. |
| Probe file counts | Architecture 02: 392 fault, 147 normal | Architecture 05: 391 fault files | Both correct: 391 / 146 files plus a `co_kernels/` subdirectory in each (392 / 147 directory entries). |
| ctest count | Architecture 03: 219 pass | Architecture 05: 218 run | Not resolvable without rebuilding; both come from an older prebuilt binary and I did not run it. |

## Not included on purpose

Open security weaknesses and the owner's open questions (identity strength of kernel names, default-open access lists, call-depth blast radius, silicon route ACLs, and similar) are in `infomercials/02-security-claims-and-evidence.md` and are not repeated. Entries R3 and R5 are intentionally phrased as "reconcile with the code" for that reason.

## Addendum (2026-11-22): full-inbox behavior

Found by running a pipeline on the VM. A `next` (`G_XFER`) hand-over into a worker whose inbox ring is full raises a RESETTABLE fault in the sender at once (`epa_instruct_common.c:6667-6676`), with no wait and no `signal_full_policy` check. Only the cross-kernel signal path waits (about 200 ms) or follows `signal_full_policy` (`epa_kernel_so.c:3343-3362`). Architecture note 02 said a full worker ring backpressures; that is true only for the drain from the pending queue, not for `next`. The site pages were corrected and redeployed. A doc that describes full-queue behavior should say which path it means. Priority: Medium.

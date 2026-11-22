# 05 - Testing, performance, quality process and governance

Source repo: `/home/nyhl/workspace/elara.cpp` (HEAD `72c1a9db`, 2026-11-22; 4,094 commits, first commit 2026-04-28). Read-only research, 2026-11-22. Paths are relative to the repo root unless prefixed `LEPA/` (= `libElaraParallelAssembly/`). The security-test material (Security Test Centre, fault-probe semantics, limits) is in `/home/nyhl/workspace/elara-silicon/infomercials/research/03-faults-tests-and-limitations.md` and is not repeated here beyond counts I re-verified.

What I ran (all in a scratch dir, nothing written to the repo; `git status --short` was empty before and after): `build/unittests/ctest_runner`, the three lint scripts, a 6-file subset of the sanity fault probes and 5 normal probes through the prebuilt `epa_unit_runner`, and three VM benchmark kernels through `vm_bench` compiled into scratch. Prebuilt binaries are dated 2026-11-17 (kernel lib, unit runner) and 2026-11-01 (`ctest_runner`); sources are newer (11 commits since 2026-11-17), so build skew is possible.

---

## Test inventory

### Counts (verified by listing/counting)

| Layer | Count | Command | What it covers |
|---|---|---|---|
| Files under `LEPA/unittests/` | 1,877 (1,306 `.e`, 516 `.epaasm`, 41 `.c`, 3 `.h`, 1 `.py`) | `find unittests -type f \| wc -l` and per extension | everything below |
| C unit tests ("ctests") | 228 `CTEST(` definitions in 34 files (`unittests/ctests/`); prebuilt runner (older build) ran **218 PASS, 0 FAIL** | `grep -h '^CTEST(' unittests/ctests/*.c \| wc -l`; `build/unittests/ctest_runner` | ring buffer, GHS, stack, 12 Atomic-Task kernels (flash attention, MLP, RMSNorm, ...), dynamic pool (+ differential fuzz vs a reference model), F32/F64/F128 opcodes, E peephole, GSM/TPM, video controller |
| E-language and assembly tests (`unittests/tests/`) | 1,274 files (1,273 `.e`) | `ls tests \| wc -l` | self-hosted compiler/builder/CLI/bundle (1,014 files start `dev_`: 890 compiler, 44 builder, 41 cli, 22 bundle, 14 assembler), 73 `nn_` (neural-net runtime), 12 `ejs_` (JS engine), plus gfx3d, TLS, signals, heap, git, etc. Mostly conformance, not security |
| Sanity: designed-to-fail ("fault") probes | 391 files (+3 co-kernel helpers); 198 are fuzz templates (`FUZZ-VAR`) | `ls -p sanity/fault \| grep -v / \| wc -l`; `grep -rl FUZZ-VAR sanity \| wc -l` | by prefix: `lb_` 138, `ctl_` 103, `sys_` 62, `gm_` 48, `cs_` 35, other 5 |
| Sanity: normal (must succeed) | 146 files | `ls -p sanity/normal \| grep -v / \| wc -l` | `sys_` 43, `lb_` 32, `gm_` 25, `ctl_` 25, `cs_` 20, other 2 |
| Sanity coverage notes | 5 files (`cs_`, `ctl`, `gm`, `lb`, `sys`) with explicit GAP and FIXED entries | `ls sanity/coverage` | per-opcode check lists |
| Fuzz runners (C) | `dynamic_fuzz_runner.c`, `e_fuzz_runner.c` + `e_fuzz_pump.c` | `ls unittests/*.c` | allocator differential fuzz; E-source fuzz |
| Native-toolchain oracles | 8 oracle directories (`tools/native_{asm,audit,builder,bundle,cli,cpp,emit,multi}_oracle`) | `ls LEPA/tools` | the self-hosted E compiler (written in E) is checked against the C compiler: per `tools/native_perf/README.md`, every native run "is first CHECKED against the real build/e/e2epabin ... a run that differs is marked INVALID" |
| Elara OS host/live checks | 133 files in `elara-os/tests/` (103 `.py`, 22 `.sh`); 51 `.e` files and 11 subdirectories under `elara-os/epa/app/system/tests` (e.g. `fault_park_cascade`, `gsm_acl`, `isa_fuzz`, `tcp_fuzz`, `tls`, `security_integrity`) | `ls elara-os/tests`; `find elara-os -path '*tests*' -name '*.e' \| wc -l` | most live checks boot the OS; I did not run them |
| Security Test Centre | 78 catalogue entries (76 probes + 2 scans) | see doc 03 | host harness `python3 -m unittest elara-os/tests/security_centre_check.py` (14 tests, 136 s in doc 03's run) |
| Legacy C++ library tests (`ElaraUnitTests/`) | 5 source files (`main.cpp`, `runtime/RuntimeTests.*`, `UnitTests.*`) | `find ElaraUnitTests/tests -type f` | the host C++ base libraries, not the VM. Small |

Not counted as one number on purpose: "1,877 files" mixes fixtures, generated cases and helpers. The safe public figures are the per-layer counts above.

### Real output I produced

1. **ctests** (`ctest_runner`, 15 s wall, rc 0): `grep -c '^\[PASS\]'` = 218, ends `==== ALL TESTS PASSED ====`. Source now holds 228 `CTEST(`, so about 10 tests postdate the 2026-11-01 binary and were not run.
2. **Lint scripts** (0.06 s): `isa_lint.py` -> `ISA lint passed`; `peephole_slot_lint.py` -> `106 register-only opcodes, 19 slot-touching VM handlers`; `emit_operand_order_lint.py` -> `emit operand-order lint: ok`. All rc 0.
3. **Sanity subset** (1.5 s). Six fault-probe files (`cs_call_depth_overflow`, `cs_ret_underflow`, `ctl_entry_privilege_after_lock`, `gm_gr_mov4_not_owner`, `lb_l_alloc_size_fuzz`, `sys_process_spawn_unprivileged`) expanded to **53 instances: 53 passed, 0 failed**. Example fault line: `EPA_FAULT_ACL_PRIVILEGE_DENIED code=0xe4ac0004: PROCESS_SPAWN requires worker privilege 100`. Five normal probes: 5 passed, 0 failed. The full-directory run in doc 03 (11,098 fault instances, 11,083 passed, 15 failed, with 3 of 146 normal probes also failing) is the better summary of the whole suite; I did not repeat it.

### How to run (from the repo's Makefiles and READMEs)

| Goal | Command (from `LEPA/`, via the root `Makefile.in` targets) | Source |
|---|---|---|
| C unit tests | `make test` (runs `ctest_runner`, then the non-`dev_` E tests) | `Makefile.in:155-160` |
| Self-hosted toolchain tests | `make test-toolchain` (prefix `dev_` only) | `Makefile.in:161` |
| Everything | `make test-all` | `Makefile.in:165` |
| Sanity suite (normal + fault probes) | `make sanity`, optional `FUZZ_BUDGET=` / `FUZZ_SEED=`; each probe runs in its own child process, 120 s timeout | `Makefile.in:171-188`, `unittests/sanity/README.md` |
| ISA / operand lints | `make isa-lint` (runs `scripts/isa_lint.py`, `peephole_slot_lint.py`; the unit Makefile also runs `emit_operand_order_lint.py`) | `Makefile.in:68`, `unittests/Makefile` |
| Build profiles | `BUILD_PROFILE=debug\|asan` (ASan + UBSan: `-O1 -g3 -fsanitize=address,undefined`); default is release (`-O3 -DNDEBUG`) | `LEPA/Makefile.in:33-35`; root `build.sh` lists `release`, `debug`, `asan` |
| Memory-leak run (legacy C++ tests) | `run_valgrind_unit_tests.sh` (memcheck, `--leak-check=full`, `--track-origins=yes`) | script at repo root |

---

## Benchmarks

Harness: `LEPA/benchmarks/vm/run_vm_benchmarks.sh` builds the release VM, the E compiler library and `vm_bench.c`, then prints wall seconds "from ingress push to the worker's `host_signal()`" for each `benchmarks/vm/*.e` kernel under the global-pool scheduler (the one Elara OS uses). 32 files in the directory (12 core kernels + 6 `at_*` + `ejs_*` + `ext4_copy_path` + `tcp_segment_path`). The doc says "Only compare runs from the same machine."

### Table: what / conditions / result / source / date

| What | Conditions | Result | Source | Date |
|---|---|---|---|---|
| VM loop kernel (1M scalar `while` iterations, ~20 VM instr each originally) | 8-thread host; global pool. Machine named only in `AT_COMPETITIVE_PLAN.md`: "4-core/8-thread i7-3615QM" (an old laptop-class x86 part) | `-O0` debug sched 3.85 s -> `-O3` 0.73 s -> all changes 0.64 s; later E compiler `-O0` 0.66 s vs `-O2` 0.46 s | `LEPA/docs/HOST_INTERPRETER_PERFORMANCE.md` "Results (2026-09-19...)" and "E compiler optimisation levels" | 2026-09-19 |
| `call`, `mac`, `crc`, `manyfuncs`, `ghs` kernels (same tables) | same | call 10.3 -> 1.31 s; mac 50.1 -> 6.15 s; crc 15.1 -> 2.18 s; manyfuncs 2.57 -> 1.39 s; ghs 1.10 -> 0.92 s (original -> after changes). `-O2` column: loop 0.46, call 1.07, mac 4.97, crc 1.61, manyfuncs 1.09, ghs 0.69 s | same | 2026-09-19 |
| Interpreter cost per VM instruction | same machine | "roughly 30 ns (about 100 host instructions)", down from "roughly 190 ns" | same | 2026-09-19 |
| Executed-instruction counts vs x86 `-O2` | counts from `EPA_VM_PROFILE=1`, `-O2`, toolchain v48-v52. This compares instruction counts, **not time** | mac 11,534,365 EPA vs 14,680,070 x86 (0.79); call 0.89; manyfuncs 1.00; loop 1.50 against gcc's closed-form (0.75 against the loop gcc actually emits). "Every kernel with an x86 counterpart is now at or below x86 -O2's instruction count except the plain counted `loop`" | same, sections "Toolchain v50", "v51", "v52" | 2026-10-23/24 |
| Static code density | static instruction count over ten OS targets (`tools/epaasm_census`) | 7.86M (the doc's starting figure, toolchain before v43) -> 2,809,559 at v52 (the v51 row is 2,909,380; v50 is 3,085,136). Note the doc itself warns the totals are not always comparable across merges | same | 2026-10-22/24 |
| One-instruction `CALL` | toolchain v45 | `call` kernel 15,728,665 -> 12,582,936 executed instructions; static -9.5% | same | 2026-10-23 |
| Neural-net token, 32-layer Phi-3-sized model, 8 AT threads | one token (~3.7G MACs); i7-3615QM, 4C/8T | token phase 260 s -> 133 s -> 88 s -> 11.0 s -> 4.4 s -> 3.4 s -> 2.7 s; whole one-token dev loop 525 s -> 18.9 s (of which 9.1 s is the harness preloading 7.2 GB of weights) | `HOST_INTERPRETER_PERFORMANCE.md` M0-M6 sections; `AT_COMPETITIVE_PLAN.md` score card | 2026-09-20 |
| NN step-0 logits deviation vs oracle | same | 3.1e-3 -> 1.6e-4 (max deviation) | same, M1/M2, M3 | 2026-09-20 |
| Atomic-Task fixed cost per item | `at_launch` / `at_launch_blocks`, 65,536 near-empty items, 8 threads | 9.8 us/item (0.634 s) vs 0.2 us/item in blocks of 64 (0.014 s) | same, "What blocks are worth" | 2026-09-20 |
| Span arithmetic | `at_span`, `at_reduce` | 8.4M MACs in 6 ms (about 1.4 G MAC/s over 8 threads); `at_reduce` 25M MACs in 13 ms | same | 2026-09-20 |
| Block CRC | SSE4.2 CRC32 instruction vs table | 7.8 GB/s vs 0.37 GB/s (366 MB/s) | same, M3b | 2026-09-20 |
| TCP receive path | `tcp_segment_path.e`, one 1,460-byte segment | 248,250 -> 43,545 VM steps (5.7x) | same, M7 | 2026-09-20 |
| ext4 driver bulk move | `ext4_copy_path.e`, 64 KB transfer | 655,381 -> 1,131 VM steps | same, M8 | 2026-09-20 |
| ACL A/B boot benchmark | three build variants booted to login; single trial each, shared dev machine, load average 2 to 9.5 | No ACL ~40.6 s, kernel-ACL only ~40.6 s, Full ACL ~34.0 s, 0 faults each. **The README itself says these are "not reliable performance numbers yet"** (Full ACL, which should never be faster, was fastest) | `LEPA/docs/acl_benchmark_results/README.md`, method in `docs/ACL_BENCHMARK.md` | git date 2026-07-25 |
| **My run, this machine** (cheap re-measure, scratch build of `vm_bench`) | Raspberry Pi-class `Cortex-A76`, 4 cores, load average 4.5-6.3 on a 4-core box (contended); kernel lib built 2026-11-17; `E_OPT_LEVEL` 0 vs 2 | loop: `-O0` 0.640 s, `-O2` 0.112-0.138 s (3 runs); call: 1.273 s -> 0.343-0.480 s; ghs: 1.214 s -> 0.477-0.588 s; mac: 2.522 s -> 0.704-0.951 s; manyfuncs `-O2` 0.375-0.614 s | commands: `gcc ... vm_bench.c epa_asm_compiler.c -Lbuild/lib -lelara_e`; `E_OPT_LEVEL=2 vm_bench build/libepa_kernel.so global_pool 600 benchmarks/vm/<k>.e` | 2026-11-22 |

Real-number sanity check: the doc's v50 `loop` count is 3,145,748 executed instructions; my 0.112-0.138 s `-O2` run implies about 23-28 M VM instructions per second, i.e. 35-45 ns per VM instruction on a loaded Cortex-A76. That is the same order as the doc's "roughly 30 ns", on very different hardware. It is one data point and the machine was busy.

### Flags: stale, lacking context, or not publishable as-is

- **Machine is unnamed in the performance doc.** Only "8-thread host" appears in `HOST_INTERPRETER_PERFORMANCE.md`; the i7-3615QM appears in `AT_COMPETITIVE_PLAN.md`. Any public number needs that named, and needs to say it is a software interpreter on a host CPU.
- **Dates are mostly 2026-09-19/20 for wall-clock numbers.** The compiler has moved a lot since (toolchain 22 -> 61, `TOOLCHAIN_BUILD_VERSION` = 61). My `-O2` loop of 0.11-0.14 s on a slower, busy CPU is faster than the doc's 0.46 s on the i7, which shows the wall-clock table is out of date. The later sections (v45-v59) switched to executed-instruction counts and are still internally consistent.
- **Instruction counts are not time**, and "at or below x86 -O2" is about VM instruction count for six micro-kernels, not speed against native code. Do not publish it as "faster than x86". An interpreted VM instruction is about 100 host instructions by the doc's own figure.
- **ACL benchmark**: the README lists `full_acl.txt`, `kernel_acl_only.txt`, `no_acl.txt` and `screenshots/*.png`, but the results directory holds only `README.md` (verified: `ls -la docs/acl_benchmark_results`). The raw tables are missing. The numbers are single trials and self-declared unreliable. Do not publish. The note about screenshot MD5 `96900e90...` (byte-identical boot screens) cannot be re-checked here.
- **NN token numbers** (2.7 s, 525 s -> 18.9 s) depend on an 8-thread host, a 7.2 GB weight preload, and a Phi-3-sized checkpoint. The model is described as "a fork of the Microsoft Phi-3 model architecture" (`LEPA/docs/ELARA_ROADMAP.md`); a public page must credit that rather than imply an original model. I found no end-to-end quality benchmark (no accuracy, perplexity or tokens/s on a standard prompt set), only deviation-from-oracle numbers.
- **`HOST_INTERPRETER_PERFORMANCE.md` internal inconsistency**: the "Measuring" table lists the benchmark kernels, but the opcode-lookup paragraph says "all 161 entries" (the table now has 184); the doc is a dated log, not a current spec.
- The doc says M7 "wall-clock timings were not usable this afternoon: the machine was thermally throttling". The authors discard noisy runs; the ACL README is the exception.
- No silicon performance number exists anywhere (silicon status is a VHDL simulation effort). Do not present any host number as a silicon number.

---

## Quality process

### Bug ledgers
- **`LEPA/docs/AT_BUG_LEDGER.md`** (git date 2026-09-22): scope is Atomic-Task (the parallel-compute path) correctness bugs found while bringing up the `nn` framework. **7 closed issues (AT-0001 to AT-0007)** and **3 open watch items (AT-W001 to AT-W003)**; the watch items are future work (no CUDA plugin exists; executor pipelining; the VHDL AT unit), not known defects. Stated rule: "Close an issue only when the fix has a named regression test, C test, benchmark assertion, or real-model probe." Each closed row has a Fix and a Regression-evidence column. Worth quoting: AT-0002, a test-harness bug where worker tests "could pass vacuously" because no message woke the worker; fixed so the runner pushes a default message. That is evidence of testing the tests.
- **`unresolved_bugs.md`** (repo root, last commit 2026-11-22): 46 entries (`##` headings). By the heading markers I count 28 marked RESOLVED/FIXED/STALE (entries are kept after the fix) and 18 without a closing marker, one of which is partly done ("VM DONE 2026-10-28; silicon open"). Rough area split of the 18: VHDL/silicon parity 4, ext4 (guest filesystem driver) 3, E compiler / e2epa 3, plus boot, apps/desktop, fonts, a stdlib item, a secure-devices item, a browser item and 2 VM-level items. One heading is tagged SECURITY and is marked resolved (2026-10-29). Process, per its own header: "Each entry records where the bug lives, how it was observed, and what a fix needs. Remove an entry when the fix lands with a regression test." (In practice resolved entries are retained with a date, so the header text and the file differ.) I am not listing the content of the open security-relevant entries.
- **Sanity `coverage/*.md`**: per-opcode check lists with explicit GAP entries (36 lines mentioning GAP across 5 files) and FIXED entries (30 lines across 5 files, by `grep -ci`/`grep -c`; these are text matches, not a measured defect count). Per doc 03, these records document defects the suite found and that were fixed (handle-table crash, unzeroed GHS memory, privilege escapes), in Oct 2026.

### Tooling and sanitizers
- **ASan + UBSan** is a first-class build profile (`BUILD_PROFILE=asan`, root `build.sh` option 3). I found no CI log or recorded sanitizer run of the VM; no sanitizer results are checked into the repo.
- **Valgrind**: one log, `valgrind-logs/20260428-124501-unit-tests.log` (27 KB). It is for the legacy C++ `elara-unit-tests` binary (path `.../spirit.cpp/build/bin/elara-unit-tests`, the base libraries, not the VM), the run was interrupted by SIGINT (`Process terminating with default action of signal 2`), and the summary reads: definitely lost 0, indirectly lost 0, possibly lost 4,864 bytes in 16 blocks, still reachable 82,976 bytes, `ERROR SUMMARY: 1 errors from 1 contexts`; heap use 2,385,649 allocs / 2,385,551 frees. Dated 2026-04-28, the first day of the repo. It supports at most "the base-library stress test ran under memcheck once with no definite leaks". It says nothing about the VM.
- **`ElaraCppLint`**: a small custom tool (841 lines in `src/cpplint/CppLint.{cpp,h}`) for the C++ host libraries. Its usage text: "Flags non-primitive declarations unless they use Ref, RefArray, or elara::threading::memory::Ref." That is a project-specific ownership-style rule, not a general static analyzer. Output format `elara.cpp-lint: clean (N file(s) checked)`. I did not build or run it.
- **ISA/operand lints** run as part of the unit build (`isa-lint`): the opcode table, the assembler descriptors, operand sizes and emit operand order are cross-checked; `peephole_slot_lint.py` cross-checks the optimiser's register model against VM handlers. I ran all three (pass).
- **Toolchain build version** is a mandatory gate: the root file `TOOLCHAIN_BUILD_VERSION` (now 61) must be incremented for any ISA/encoding/compiler change; tools refuse to run on a stale version, and a toolchain build deletes generated EPA binaries "so old opcode streams cannot survive a compiler/ISA change" (`Agents.md` section 3).
- **Differential and oracle testing**: self-hosted compiler vs C compiler (8 oracle dirs, byte/CRC comparison); allocator vs a reference model; VM vs silicon "parity" fixtures (VHDL status doc); peephole optimiser "mirrored byte for byte" in a native E version with pinned test cases (`HOST_INTERPRETER_PERFORMANCE.md`).
- **Behaviour-neutral optimisation rule**: "every change is proved behaviour-neutral by the full unit runner, `ctest_runner`, and the executed NN E tests before and after" (`ELARA_PROJECT_CHECKLIST.md`, Host VM Interpreter Efficiency).
- **Change tracking**: `tools/repo/elara_repo.py` enforces repository workflow (never checks out over a dirty tree; `commit` requires explicit `--path`; sync is merge not rebase; never force-pushes); `tools/module_tracker/` records per-module audit date, measured CPU cost (not wall time) and VM-vs-silicon observations per "frame", with verdicts `matches`, `diverges`, `blocked`, `unknown`; "Say `blocked` rather than `matches` when the run never reached the comparison point -- claiming parity you did not test is the one thing this record cannot survive." Energy is `n/a` everywhere on purpose ("There is no power model in this project").
- **Rule: VM is the source of truth for silicon**: "Fixes at that layer must be real, hardware-realizable design -- not host-side or compiler-side workarounds" and "Never put new functionality into the C++ host without explicit permission" (`Agents.md` section 3).

### "No silent drops" and fault handling
- **No silent drops** (`docs/ELARA_OS_NO_SILENT_DROPS.md`): "a worker that receives a message and does not act on it must say so." Two obligations at every refusing branch: reply with an error status when there is a reply route, and report via `os_drop` (a RECOVERABLE fault recorded in the fault history and logged). Motivation recorded in the doc: "every serious hang found on 2026-10-05 had the same shape" (a message delivered, handler found nothing to do, no reply, no fault, caller waits forever). Checker: `tools/os_drop_check.sh`, which needs a booted OS. This is an OS coding convention, not a VM guarantee (doc 03).
- **Fault handling**: classified faults with per-fault policy (RECOVERABLE, RESETTABLE, HALT_SYSTEM), a per-process registered handler, a deadline default (5000 ms) so a silent handler cannot park a worker forever. Covered in detail in doc 03, which also lists what is only documented and not tested.
- A related VM-level correction recorded in `unresolved_bugs.md`: "a worker's local arena overflows silently instead of faulting [RESOLVED 2026-10-29]". Good proof of the "fault, don't carry on" direction.

### Honesty notes for the public page
No third-party audit, certification, coverage percentage or CI badge exists in the repo. I looked for CI configuration (`.github`, `.gitlab-ci.yml`, `Jenkinsfile`, `.circleci`, `.travis`) at the repo root and one level down and found none; the test runs are manual `make` targets. (The repo does contain `.claude` and `.codex` agent-tooling directories.) The suite finds real bugs and the repo records them; that is the defensible story.

---

## Licensing and governance

### Licence model (exact)
- `LICENSE` (2026-09-23): "Elara -- All Rights Reserved. Copyright (c) 2026 Nyhl Rawlings. All rights reserved. This is a private, internal repository. It is NOT open source and NOT free software. No licence of any kind is granted." It denies permission to "use, copy, modify, merge, publish, distribute, sublicense, sell, disclose, or create derivative works from this software, its documentation, its hardware description sources, its instruction set architecture, or any other material in this repository". Any licence "must be granted in writing and signed by the copyright holder." Future differently-licensed releases "will be published in a separate repository carrying its own licence. That has not happened."
- `LICENSING.md` (2026-09-23) is explicitly subordinate: "Where it and LICENSE differ, LICENSE governs." It says: "This repository is private and proprietary. Nothing in it is open source and nothing in it is free software." The whole repository is closed (runtime, libraries, tooling, HDL sources, docs, tests, fixtures). An earlier dual-licence draft (open software layer plus protected architecture) "did not reflect a decision and does not apply" and was removed.
- **Protected Architecture**: ISA, opcode specs, instruction/execution semantics, binary encodings, bytecode standards, compatibility specs, execution model, runtime guarantees, ISA extension mechanisms, hardware execution mappings, compatibility certification standards, VM architectural specs, protocol layers tied to ISA compatibility. "No rights are granted to reproduce, reimplement, emulate, synthesize, manufacture, commercially host, or create derivative compatible execution systems implementing the Protected Architecture." "The distinction matters even while everything is closed: a future release of implementation code would not carry the Protected Architecture with it."
- Third-party material (for example `hdl-util/hdmi` as a cross-check) is attribution only and grants nothing.
- The licensing doc is labelled "Not legal advice ... states intent for review by qualified counsel."
- **Public-site consequence**: do not say open source, free, source-available or "open ISA". Say proprietary / all rights reserved. Do not publish the licence holder's personal name unless the owner wants it; it is in `LICENSE` only.

### Training and contributions (`TRAINING_AND_CONTRIBUTIONS.md`, 2026-09-23)
- Marked "**DRAFT -- subject to revision**". "This document is a plan for a programme that does not yet run. It grants no rights to anyone and describes none."
- Training: commercial seminars by game class (Real-Time Strategy, Role-Playing, Platformer/Action, Puzzle, Simulation/Management, Multiplayer/Online); 2-3 days per class; "Current and planned classes include" - none stated as delivered. Reference frameworks are proprietary.
- Contributions: "Elara is proprietary. There is no public contribution process, because there is no public release: this repository is internal." Outside contributions need a written agreement before work starts. Contributions touching the Protected Architecture need separate terms. Linked conventions: `ELARA_AGENT_API.md` (coding conventions and linter policy).
- Closing line: "The training programme is a commercial service. The platform it trains you on is not." (i.e. the platform is not free.)

### `Agents.md` (2026-11-11)
A bootstrap file for AI coding agents and contributors: read order, repo map, how to test and debug (use the on-demand diagnostics bridge rather than printf-rebuild loops), "Extremely strict rules" (repo tool instead of raw git; module tracker frames; mandatory toolchain build version; no new functionality in the C++ host; layer boundaries; VM/ISA is silicon source of truth; "Ext4 filesystem bugs, when found, override other in-flight work"), and "Where things stand right now". Governance is single-owner and agent-assisted; frames and observations are the audit trail. Note section 4 is stale (see disagreements).

---

## Roadmap as stated by the project

Important: there is **no single current roadmap document**. The file named `ELARA_ROADMAP.md` is an early NN-port snapshot; the live "stages" are spread across the priority list, the checklist, the silicon handoff, the NN milestones and the AT plan. What each says, with dates:

### Stage list the project itself uses
1. **`LEPA/docs/ELARA_ROADMAP.md`** (git date 2026-09-18, title "EPA + Elara Port -- Status, Layouts, and Full Roadmap"): a "handoff-quality snapshot" with a 4-week plan (Week 1 loader/safetensors, Week 2 StepFrame + CPU step runner, Week 3 parity + KV correctness, Week 4 EPA glue). **Superseded in practice**: `AT_COMPETITIVE_PLAN.md` (2026-09-20) says G4 (the 32-layer model generating "Paris." in E) was already reached. Its "explicitly deferred" list: CUDA implementations of AT, weight packing, an OUT opcode, multi-expert container, bank emulator, "Elara silicon lane-junction switcher concepts (not designed now; notes only)". Do not use as a current roadmap.
2. **`ELARA_PRIORITY_TASKS.md`** ("Codex & Claude Weekly Checklist, 14-20 October 2026", last commit 2026-11-08). Tasks 1 and 2 are ticked at top level; tasks 3-6 are `[ ]` although their sub-items say "Done" for parts; task 8 is deferred. Status text per task:
   - Task 1 non-faulting queue-full dispatch: **`[x]` done 2026-10-14**.
   - Task 2 power-panel forced termination: **`[x]` done 2026-10-15**.
   - Tasks 3 (developer certificates, ELXPE signatures), 4 (Software Centre), 5 (IDE REST publishing), 6 (developer workflow): partly done, each with an explicit "Open:" list (e.g. "a real CA / key ceremony"; "the Elara Office (Word) lifecycle ... was not run"; "a live publish to a running provisioning service from the IDE"). Certificates use a **MOCK** root.
   - Section 7 "Secure system-wide updates -- public alpha prerequisite", "**Status: In progress**", "Milestone: Alpha release readiness". Done 2026-10-15/17: release format `elara-system-release-1`, atomic rename-over install, anti-rollback, the provisioning server's system channel, live tests PASS. Open: kernel next/prev with firmware fallback, delta releases, key rotation and revocation, real signing authority, power-loss/interruption tests.
   - "Deferred / optional": task 8 publishing 2FA.
   - **"Public alpha release gate": all five boxes unticked** (updates validated, trusted recovery, signing enforced, alpha provisioning channel operational, clean-install-to-updated-system test). The file then ends with "Milestone achieved: Elara OS is technically prepared for continued development through securely distributed public alpha releases." That sentence reads as aspirational given the five unticked gates above. Treat as **planned**, not done.
3. **`ELARA_PROJECT_CHECKLIST.md`** (canonical consolidated checklist, "consolidated on 2026-09-14", last commit 2026-11-08, 8,881 lines). By my count of `- [x]` / `- [ ]` lines per section (script over the file): total **748 done, 156 open**. By section: AI/neural-network work 167 done / 12 open; VHDL OS emulation 192 / 8; VHDL backend parity 115 / 30; multi-port VRAM and video modes 114 / 8; fonts and typography 55 / 11; VHDL static-report gate 27 / 3; UTF-8 and i18n 16 / 9 (the section says "Every box below that is ticked means 'written'; none has been run yet"); host VM interpreter efficiency 16 / 5; Security Test Centre and VM integrity 10 / 10; live theme infrastructure 6 / 9; OS permissions system 6 / 40; ext4 compatibility 0 / 1 (that section is a separate compat table); IDE 2 / 4; native E toolchain 5 / 3. The `Current Priority: VHDL Offline Static Report Gate` section says the first 64 GiB static VHDL report overrides other work until produced and reviewed.
4. **`vhdl/CURRENT_SILICON_STATUS.md`** (the silicon handoff; "Last reconciled: 2026-09-21", later dated flags to 2026-11-17, file last committed 2026-11-22). Its "frame-0010 closed 2026-11-17 (silicon sync to the VM state)" says silicon gained the v54-v56 display and copy ops, name-bound GSM handles, `ENTRY_RETIRE`, and the process path (`PROCESS_SPAWN`, `ACTIVATE`, `PROCESS_KILL`). Its quantitative table is explicitly "generation 21" and "has not been re-audited": 146 runtime opcodes, 144/146 with isolated execution-unit evidence, **98/146 verified through integrated `elara_core`**, 145 registered VHDL components (136 verified, 5 verification, 4 rtl-draft, 0 planned). Those are VHDL simulation statuses, not silicon in hand. I found no tape-out, board bring-up or silicon measurement.
5. **`LEPA/docs/NN_BACKEND_MILESTONES.md`** (2026-09-23 era): B1 EPA Atomic-Task lowering; B2 GPU-style fused execution; B3 EUCI daisy-chain coprocessor; B4 VHDL acceleration experiments; B5 OS service packaging. Gated by a "Stability Gate" (model format versioned, real Phi-3-compatible checkpoint pinned prompt/output probe, AT ledger with no open correctness blocker). Status per `AT_BUG_LEDGER.md`: no CUDA plugin loaded yet (AT-W001), VHDL AT unit "still future work" (AT-W003). All five are **planned**.
6. **`LEPA/docs/AT_COMPETITIVE_PLAN.md`** (2026-09-20): milestones M0-M9 for Atomic-Task speed, six work packages. Score-card result: token phase target 30 s and stretch 10 s "met" (2.7 s after M6). Stated target "process CPU use during the token phase > 500%" was 111% at baseline; later value not recorded in what I read.
7. Other dated plans in `docs/`: `ELARA_SYSTEM_UPDATE_DESIGN.md`, `ELARA_EXT4_JOURNAL_DESIGN.md` (milestones "each one lands only with its tests green on the same commit"), `ELARA_CLOUD_INSTANCE_PLAN.md`, `ELARA_3D_IR_AND_STUDIO_PLAN.md`, `ISA_PARITY_PLAN.md`, `PARITY_COMPLETION_PLAN.md`. I did not read these; list as candidates for the roadmap page's sources.

### Done vs in progress vs planned (as the project states it; I verified only where noted)
- **Done** (project-stated, partly verified in docs): software EPA VM with 184 opcodes (counted), optimised interpreter and compiler optimisation levels (2026-09 to 11), Atomic-Task blocks/async/span arithmetic (AT-0001..0007 closed), signal-queue-full policy (2026-10-14), signed bundles and executables with a MOCK root (2026-10-14/15), atomic system-update install on the guest (2026-10-15/17), security test suites (counts above).
- **In progress** (project's word): secure system-wide updates ("In progress"), VHDL silicon integration ("component-first production-core integration toward Elara OS hardware-model emulation", `Agents.md`), VHDL offline static report gate, VHDL parity for VM behaviours (4 open silicon entries in `unresolved_bugs.md`), i18n (written, not run), permissions system (6 of 46 boxes ticked).
- **Planned / not started**: public alpha release (gate unticked), real signing authority and key ceremony, kernel update with firmware fallback, CUDA AT plugin, VHDL AT unit, coprocessor placement, training programme ("a programme that does not yet run").
- Dates: the repo spans 2026-04-28 to 2026-11-22; most roadmap-ish documents are dated Sep-Nov 2026. Do not publish target dates; the repo contains no release dates or ship dates for alpha.

---

## Verifiable facts for a stats strip

Each is measured by me on the working tree (clean) unless noted. Prefer "software VM" wording; none of these are silicon facts.

| Fact | Value | Proof |
|---|---|---|
| ISA opcodes defined | **184** (115 compact "slim" below 0x80, 69 full-core) | `grep -c '^X(' LEPA/src/opcodes/epa_opcodes.x` -> 184; split by value < 0x80 via a small script |
| C unit tests (ctests) | **228** definitions in 34 files; 218 passed on the prebuilt (older) runner, 0 failed | `grep -h '^CTEST(' LEPA/unittests/ctests/*.c \| wc -l`; `LEPA/build/unittests/ctest_runner` |
| Designed-to-fail VM probes | **391** files (198 boundary-value fuzz templates) + **146** must-succeed controls | `ls -p LEPA/unittests/sanity/fault \| grep -v / \| wc -l`; same for `normal`; `grep -rl FUZZ-VAR LEPA/unittests/sanity \| wc -l` |
| Fuzz-expanded fault instances in one full run | **11,098** instances, 11,083 passed (doc 03's run; 15 failures logged there) | doc 03; command: `epa_unit_runner ... sanity/fault` with `EPA_UNIT_ISOLATE=1 EPA_SANITY_FUZZ_SEED=1` |
| E-language and assembly test programs | **1,274** in `unittests/tests` (1,014 self-hosted-toolchain tests) | `ls LEPA/unittests/tests \| wc -l` |
| Elara OS test scripts | **133** host/live checks (103 Python, 22 shell) + 51 in-OS `.e` test programs | `ls elara-os/tests \| wc -l`; `find elara-os -path '*tests*' -name '*.e' \| wc -l` |
| Security Test Centre | **76** probes + 2 scans (78 entries) | doc 03 (`security_tests.json`) |
| VM C source size | **43,879** lines in 91 files (excluding vendored `mongoose`) | `git ls-files LEPA/src \| grep -E '\.(c\|h)$' \| grep -v mongoose \| xargs cat \| wc -l` |
| Elara OS in E | **815** `.e`/`.em` files, **1,003,563** lines | `git ls-files elara-os \| grep -E '\.(e\|em)$' \| xargs cat \| wc -l` |
| E standard library | **155** files, **164,020** lines (working tree; includes untracked/generated risk, recount with `git ls-files` before publishing) | `find LEPA/e/stdlib \( -name '*.e' -o -name '*.em' \) \| xargs cat \| wc -l` |
| E compiler (C) | **43,374** lines | `find LEPA/e -maxdepth 1 -name '*.[ch]' \| xargs cat \| wc -l` |
| VHDL | **559** tracked `.vhd` files, **292,541** lines (includes testbenches); 160 component directories; the largest, `elara_core.vhd`, is 12,216 lines | `git ls-files 'vhdl/*.vhd' \| xargs cat \| wc -l`; `ls vhdl/components \| wc -l` |
| Toolchain build generation | **61** | `cat TOOLCHAIN_BUILD_VERSION` |
| Project history | **4,094** commits since 2026-04-28 (190 distinct commit days) | `git rev-list --count HEAD`; `git log --format=%ad --date=short \| sort -u \| wc -l` |
| VM change log | **111** dated entries in `VM_FEATURE_CHANGELOG.md` (3,563 lines) | `grep -c '^## ' LEPA/src/opcodes/VM_FEATURE_CHANGELOG.md` |
| Lint gates | 3 ISA/emit lints, all passing | ran `scripts/isa_lint.py`, `peephole_slot_lint.py`, `emit_operand_order_lint.py` |
| Interpreter speed-up documented | 3-5x from enabling optimisation alone; ~190 ns -> ~30 ns per VM instruction on the i7 laptop; E compiler `-O2` takes 15% off static instruction count on the ext4 driver | `HOST_INTERPRETER_PERFORMANCE.md` (dated 2026-09-19 and 2026-09-xx) |
| NN token time | 260 s -> 2.7 s per 32-layer Phi-3-sized token, over the AT work | same doc (2026-09-20); give hardware, say "software VM, 8 threads" |
| Checklist progress (project's own) | 748 boxes ticked / 156 open in `ELARA_PROJECT_CHECKLIST.md` | script over the file; note i18n boxes mean "written", not "run" |

Avoid: "1,877 tests", "1,270 security tests", "faster than x86", any silicon speed/area/power figure, "continuously fuzzed", "audited".

---

## Doc/code disagreements

1. **Opcode count appears at four values.** Code: 184 (`epa_opcodes.x`). `Agents.md` section 4: "all 127 runtime opcodes have isolated execution evidence" (as of 2026-08-29). `vhdl/CURRENT_SILICON_STATUS.md` table: 146 runtime opcodes, "generation 21". `HOST_INTERPRETER_PERFORMANCE.md`: "all 161 entries" in the lookup paragraph. Use only the counted 184.
2. **Silicon status table vs toolchain.** The silicon doc says canonical toolchain generation **21**; the repo is at **61**. The same file's flags show later silicon syncs to v58, so the table is behind its own header notes.
3. **Retired opcode named in `Agents.md`**: section 4 still says "Real per-call stack frames via a new `PREP_CALL` opcode"; `PREP_CALL` was retired in toolchain v45 (2026-10-23) in favour of one `CALL <func_id> <argc>`; the silicon doc confirms `0x20` is unassigned.
4. **`unresolved_bugs.md` header vs content**: header says remove an entry when fixed; 28 resolved entries are retained, dated.
5. **ACL results README vs directory**: lists raw tables and screenshots that are not in the directory.
6. **ELARA_PRIORITY_TASKS**: top-level boxes for tasks 3-6 are `[ ]` with extensive "Done" sub-text; the "Milestone achieved" closing sentence contradicts five unticked alpha gates.
7. **Stale or superseded docs**: `E_STATUS.md` (2026-08-04, compiler "pending" notes from 2026-05-21); `ELARA_STACK_OVERVIEW.md` (2026-06-07; describes EPA as a "GPU-Resident AI Kernel", "optimized to live 100% on the GPU", and lists "ElaraScript (Host)"; the current docs describe a software VM and VHDL silicon, with GPU/CUDA only as a deferred AT backing); `ELARA_ROADMAP.md` (2026-09-18, 4-week plan overtaken by 2026-09-20 results). Do not source public architecture claims from them.
8. **`docs/EPA_MEMORY_MODEL`-era claims** (memory integrity inventory says unzeroed GHS, no ownership check, silent L_ALLOC failure): code now differs; see doc 03's list. Not re-checked here.
9. **Valgrind log path** names `spirit.cpp`, an earlier project name; the log is not for this repo's VM.
10. **ctest count**: 228 in source vs 218 run; older prebuilt binary (2026-11-01). `HOST_INTERPRETER_PERFORMANCE.md` verification lines cite "ctest_runner (145/145)" then "(150)" at earlier dates; counts grow over time and are not wrong, just dated.
11. **Test-count wording in docs**: doc 03 notes the Security Test Centre README says 73 expected-fault cases and 13 checks; measured 70 and 14.

---

## Unverified / open

- Whether any **CI** exists. I saw no CI configuration, only manual `make` targets; confirm with the owner before saying "continuous integration" anywhere.
- **Current full-suite pass rate**: I did not run `make test-all` (long) or the full `unittests/tests` main suite, nor the full sanity run. Doc 03's 11,083/11,098 run used the same prebuilt binaries I did, so it carries the same build-skew caveat. Re-run both after rebuilding before publishing a pass rate.
- **Whether `ctest_runner` currently passes all 228**: only 218 were in the prebuilt binary. Rebuild in a scratch copy to confirm.
- **`ElaraCppLint`** was not run; its scope (C++ host ownership types) is from its source text only.
- **Sanitizer runs of the VM**: the profile exists; no recorded results. Ask whether ASan/UBSan runs are done regularly.
- **ACL overhead**: no usable number exists. If ACL cost is to appear on the page, re-run the three variants 3-5 times on an idle machine as the README itself says.
- **Performance on current hardware**: the wall-clock table (2026-09-19) predates 40+ toolchain generations; my scratch measurement was on a loaded Cortex-A76 (4 cores, load 4.5-6.3), so it supports order of magnitude only.
- **NN quality**: no end-to-end quality metric found; model is a Phi-3-architecture fork (credit required); the Phi-3 checkpoint's licence is not discussed in the repo docs I read.
- **Roadmap sources not read in full**: `ISA_PARITY_PLAN.md`, `PARITY_COMPLETION_PLAN.md`, `ELARA_CLOUD_INSTANCE_PLAN.md`, `ELARA_SYSTEM_UPDATE_DESIGN.md`, the 3,416-line silicon status body, and the 8,881-line checklist beyond section headings and counts. A public roadmap needs the owner to pick which stages are public.
- **Open security items** were deliberately not enumerated; counts only. `unresolved_bugs.md` is a live working file (committed 2026-11-22) and changes daily; any published count must be re-taken at publish time.
- **Release dates**: none stated for alpha, silicon, or the training programme.

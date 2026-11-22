# 03 - The E language and the Elara toolchain

Research notes for the public site's Architecture section.
Source repo: `/home/nyhl/workspace/elara.cpp` (read-only; HEAD `72c1a9dbf`, commit date 2026-11-22; working tree clean when checked).
Toolchain build version: `TOOLCHAIN_BUILD_VERSION` = 61 (`/home/nyhl/workspace/elara.cpp/TOOLCHAIN_BUILD_VERSION`).
Notes written 2026-11-22.

Conventions used below:
- Status labels: **IMPL+TESTED** (code exists and I saw a test or a run that exercises it), **IMPL** (code exists, I did not see it exercised), **PARTIAL**, **PLANNED/DOC-ONLY**.
- Paths are relative to `/home/nyhl/workspace/elara.cpp` unless they start with `/`. `LPA` = `libElaraParallelAssembly`.
- "Verified by run" means I ran it myself on 2026-11-22 (details in "How I verified"). Everything else is read from code or docs.
- Repo licensing: `TRAINING_AND_CONTRIBUTIONS.md:9-11` says Elara "is proprietary and this repository is private. Nothing in it is open source". Site copy must not imply open source.

---

## How I verified (so the claims below can be weighed)

1. Built the E compiler from HEAD sources into a scratch directory (copy of `LPA/e` and `LPA/src`, then `make` in `LPA/e`): `ec`, `e2epa`, `e2epabin`, `e_audit_gen`, `libelara_e.a` all built. `e2epa --toolchain-build-version` printed `61`. No file in the repo was touched; `git status` in the repo stayed clean.
2. Compiled every file in `LPA/e/examples/`, `demos/orange-fortress/epa/`, `demos/e_examples/epa/`, `demos/epa-signal-lab/epa/` with that fresh `e2epa` (default `-O0`). Results in "What the compiler can and cannot yet lower".
3. Ran `e2epabin --out x.elxpe entry.e` on `ingress_hello.e` copied to a scratch file named `entry.e`: produced a 2331-byte file starting with magic `ELXPE001`, version 1, 7 sections.
4. Ran the **prebuilt** (not rebuilt) `LPA/build/unittests/ctest_runner` (binary dated 2026-11-01): 219 `[PASS]`, 0 `[FAIL]`, "ALL TESTS PASSED".
5. Ran the **prebuilt** `LPA/build/unittests/epa_unit_runner` (binary dated 2026-11-17, older than HEAD) on a sample of 10 E test files copied from `LPA/unittests/tests/` (reflect_generic, signal_requeue_next, validate_places, string_switch_default, narrow_fields, dynamic_memory, validate_local, packed_byte_unpack_negative, wide_int_vectors, f128_ops_smoke) at `max_ticks` 1e9, from the repo root: all 10 passed (the runner also runs 22 built-in C-embedded checks; "Summary: 32 passed, 0 failed").
6. Ran the prebuilt `ElaraUnitTests/build/elara-unit-tests`: 14 validator tests printed "succeeded", none failed.
7. Ran `ElaraCppLint/build/elara.cpp-lint ElaraReplClient/src`: "clean (1 file(s) checked)".
8. Compiled all 170 OS `.e` units standalone, and attempted a full unit sweep: see "Unverified/open".
9. While I worked, `git status` in the repo began showing uncommitted modifications under `vhdl/` (10 modified files, 2 untracked fixtures). They are not mine: my processes wrote only to a scratch directory and `/tmp`, and I never ran anything in `vhdl/`. Presumably concurrent silicon work.

---

## Language

### Purpose and shape

- E is a C-like, statically typed language that compiles to EPA assembly (`.epaasm`), the text form of the Elara Parallel Assembly instruction set. Compile flow: `LPA/e/e_compiler.c:27-39` (ELARA_NOTE "E compiler pipeline"). **IMPL+TESTED** (verified by run).
- The unit of structure is the **kernel + workers** actor model, not threads and locks: one `kernel` block per translation unit starts workers; workers receive typed messages ("ingress") and send typed messages to other workers/kernels. Best-practice doc: `LPA/e/E_BEST_PRACTICES.md:58` "Prefer Worker Ownership Over Shared Memory"; `:854-862` "Current Limits": dynamic pools are fixed-element-size, slices copy, worker boundaries are data-copy boundaries. **IMPL**.
- E is "strict on purpose" about where data lives (`LPA/e/GHS_STORAGE_MODEL.md:9`). Storage classes: `reg` (tiny scratch), default scalar locals, `local` (typed byte-arena objects), `static` (per-worker persistent, zero-initialised once before the wait loop) (`GHS_STORAGE_MODEL.md:14-27, 52-70`). **IMPL**.
- Reference docs: `LPA/e/CURRENT_E_LANGUAGE.md` (2256 lines), `LPA/e/E_BEST_PRACTICES.md` (880), `LPA/e/GHS_STORAGE_MODEL.md` (243), `LPA/e/DEBUGGING_FAULTS.md` (273). Two statements in `CURRENT_E_LANGUAGE.md` are wrong at HEAD (see disagreements 1 and 2).

### Keywords and top-level declarations (from code)

- Lexer keywords: `return struct type enum kernel worker function at_entry if else while for switch case default break continue declare dynamic acl gsm_acl kernalId next reg local shared static inline`, plus raw EPA blocks (`LPA/e/e_lexer.h:6-39`). `router`, `pipeline`, `map` and `foreach` (as `while (T x = dynamic_next(it))`) are parsed contextually (`e_parser.c:781`, `e_parser.c:2085-2091`). Top-level AST kinds: kernel, worker, function, at_entry, type, struct, declare, dynamic, pipeline, router (`ec.c:48-57`).
- Expression kinds are only ident, int literal, string literal, binary, unary, slice, assign, call, field, index (`e_ast.h:95-104`). There is no float literal kind: binary32 values are bit patterns manipulated by `f32_*_bits` builtins (`CURRENT_E_LANGUAGE.md:17-21, 1190-1200`); binary64 / binary128 are 8/16-byte local-buffer slots operated through `f64_*_local` / `f128_*_local` builtins (`:22-27`).
- Statements: decl, return, expr, block, if, while, for, switch, break, continue, next, raw EPA, foreach, dynamic, static block, kernalId (`e_ast.h:172-187`).

### Type system

- Primitive names accepted by the semantic pass: `int i8 u8 i16 u16 i32 u32 i64 u64 long short byte char float double void`, plus handle types `dynamic_pool_ref dynamic_element_ref local_ref gsm_ref ref string` (`e_semantic.c:207-232`). Sizes 1/2/4/8 bytes as named; handles are 8 bytes (two words) (`e_semantic.c:262-281`).
- A declared `type` is a structured message/object layout stored in the **GHS** (global handle space; a handle is `(idx, generation)`, `LPA/docs/EPA_MEMORY_MODEL.md:106-125`). The compiler assigns a stable type id (`typeid(T)`), emits layout (`ghs_span`, per-field offset/size, visible in the emitted `.epaasm` header comments) and a generated validator (`CURRENT_E_LANGUAGE.md:291-324`). **IMPL+TESTED** (`validate_local.e`, `validate_places.e`, `narrow_fields.e` passed in my sample run).
- Narrow fields (`u8/i8/u16/i16`) read/write correctly in local, static, nested, pool and ingress objects (`CURRENT_E_LANGUAGE.md:276-289`; `narrow_fields.e` passed).
- Field decorators: `fixed byte[N]` / `fixed byte[]` (inline; flexible tail must be last), `preferred ...[N]` (ref-shaped with capacity hint), bare `string`/`byte[]`/`int[]`/`ref` are two-word ref fields (`CURRENT_E_LANGUAGE.md:1384-1410`). `@attributes internal_only` on a type keeps it from ever being an ingress payload (`:1291-1327`; `e_ast.h` `EEntryAttributes.internal_only`).
- Handle types and rules: `dynamic_pool_ref` (ownership), `dynamic_element_ref<T>`, `local_ref`, `gsm_ref<T>`, generic `ref`; dynamic handles cannot cross ingress boundaries (`CURRENT_E_LANGUAGE.md:1218-1289`).
- Per-type blocks: `validation { }`, `id { }`, `audit { }` (raw JSON ranges). **A bare top-level type body is a compile error at HEAD** (disagreement 2). The `audit` ranges are compiled into an audit section of every executable, and `e2epabin --production` refuses types with validation/audit gaps (`CURRENT_E_LANGUAGE.md:349-440`; `e_semantic.c:1895-1910`; `e_audit.c`, 2239 lines). **IMPL** (check scripts: `elara-os/tools/audit_gap_check.py`, `elara-os/tests/audit_gap_tooling_check.py`; not run).
- Integer semantics worth stating accurately: `/` truncates toward zero, `%` is floored (sign of divisor), `x % 0` is 0; `&&`/`||` short-circuit; there is **no** bitwise `&`/`|`/`^`/`~` operator (single `&` is deliberately not a token; use `bit_and_i32` etc. from `common/bytes.em`) (`CURRENT_E_LANGUAGE.md:29-81, 103-106`). The doc says `elara-os/tests/e_logical_ops_check.py` proves the logical-operator behaviour (`:55-59`); I did not run it.
- Type reflection (list types/fields, set/get by name, build and send a typed object chosen at run time) is generated on demand by the compiler (`CURRENT_E_LANGUAGE.md:136-214`; `e_reflect.c`, 472 lines). `reflect_generic.e` passed in my sample run. The doc says it is "Not yet in the native compiler" (`:184`).
- Other documented features: variadic functions (`:686-709`), UTF-8 source and string conventions (`:711-735`), static string `map {}` classifier and string `switch` (`:216-274`; `string_switch_default.e` passed), `sizeof`/`memset`/`memcpy` builtins (`:938-980`), `inline function` expansion (`e_inline.c`, 849 lines; `:1140-1190`), compile-time `#[NAME]` / `#debug` line gating (`:811-826`), `ELARA_GENERATION` predefine for gen1/gen2 targets (`:758-775`).

### Workers, kernels, ENTRY, signals, GHS fields

- **Kernel block**: exactly one per translation unit; declares identity with `kernalId("name")` (FNV-1a hashed to a 64-bit uid split into two u32), starts workers with `start_worker(w)` / `start_worker(w, max_ingress)`, may stop/retire workers, and typically ends in a `kernel_wait_signal()` loop (`CURRENT_E_LANGUAGE.md:1605-1624, 1720-1760`; `demos/orange-fortress/epa/player_avatar.e:9-20`). The compiler warns when `kernel()` has no wait loop (`e_semantic.c:2112`; seen in my compile runs).
- **Worker**: a message handler with one typed ingress parameter (a declared type, or a union `A|B`): `worker name(IngressType msg) { ... }`. Workers are resumed per message (the `WAIT_FOR_DATA` loop is compiler-generated); `static` locals persist across messages (`GHS_STORAGE_MODEL.md:52-70`). Worker attributes via `@attributes in_words / out_words / signal_mail_box_size / local_memory_size / pipeline:Name,Pos` (`e_ast.h:61-90`).
- **ENTRY** is the EPA-level name for a worker's code block: the emitted assembly has `ENTRY_START <id> <in_words> <out_words> <signal_mail_box_size> <frame_words> <local_memory_size>` (`LPA/src/epa_asm_compiler.c:1240`), and ordinal-to-name maps are embedded so workers can be resolved by name at run time (`CURRENT_E_LANGUAGE.md:777-786`).
- **GHS fields**: a worker reads fields of its received object as `msg.field`; the compiler lowers that to GHS reads at the type's field offsets (the compiled `ingress_hello` shows `field day_phase offset=0 size=4`). **Writes to an ingress/GHS object's fields are dropped** by design (`CURRENT_E_LANGUAGE.md:285-286`); build an outbound `local T` and send it instead.
- **Signals**: `far_signal("kernel.id", worker, payload)` sends a typed copy to a worker in another kernel (optional process selector: `far_signal(pid, "k", w, p)`, `-1` = current process); `far_next(...)` forwards the caller's own ingress handle with no copy; `next worker;` hands the current message to a worker in the same kernel; `blocking_signal` / `blocking_call` / `blocking_kernel_call` + `signal_reply` / `return_ghs` give request/reply; `far_signal_by_uid` takes a run-time kernel uid; `immediate` is a scheduler hint (`CURRENT_E_LANGUAGE.md:1826-1937, 2148-2184`). Queue-full behaviour is selectable per worker (`signal_full_policy`: fault/try/drop) (`:630-673`; `signal_requeue_next.e` passed in my sample run). **IMPL+TESTED**.
- **ACL**: `acl { "remote.kernel" -> local_worker; }` whitelists who may signal which worker; the compiler warns when a kernel has no `acl` block (`e_semantic.c:2105-2108`; seen in my runs). `gsm_acl { ... }` declares named global shared-memory blocks and their r/w grants (`CURRENT_E_LANGUAGE.md:1624-1718`). **IMPL**.
- **Routers and pipelines** are compile-time-only checking aids: `router r { Type => worker_or_function }` + `dispatch(r, msg)`; `pipeline P { "kernel": worker => Type, ... }` makes every `far_signal` call site to a listed target type-checked (`:1939-2084`). **IMPL** (`demos/e_examples/tests/pipeline_check/`, `run_pipeline_check_tests.sh`; `router_dispatch_context.e` compiled in my run).
- **Faults**: `fault(code, "msg", policy)` with `fault_recoverable()` / `fault_resettable()` / `fault_halt_system()`; per-process fault handlers; fault history builtins (`:481-684`). **IMPL**.
- **Dynamic memory and code**: `dynamic pool(Type, ...)` declared inside the owning worker, `dyn_alloc` / `dyn_free` / `pool[id]`, `new_dynamic(T)`; `dynamic_import_*` loads code at run time (`:1461-1580, 2086-2146`). **IMPL**.

### How E programs are structured for the parallel model

- Two levels of parallelism are visible in source:
  1. **Message-passing actors**: many kernels, each with workers; scheduling is by the VM/silicon, with `request_threads(n)` in a kernel block (`player_avatar.e:11`) and `immediate` hand-offs (`CURRENT_E_LANGUAGE.md:1916-1937`).
  2. **Atomic Tasks (AT)** for data-parallel bulk work: an `at_entry name(u32 idx, Payload body) { ... }` function is launched over N virtual items striped across M real threads with `request_at(entry, ghs_obj, N, M)`, or asynchronously with `request_at_async` + `at_wait(id)`; blocks with prologue/epilogue and `shared byte[N]` regions via `request_at_blocks` (`CURRENT_E_LANGUAGE.md:1149-1170`). Inside an `at_entry` the GHS table is frozen (alloc/free fault) (`:1155-1157`). Used in production code at `elara-os/epa/lib/crypto/tree_hash_parallel.em:74,111` (leaves of a tree hash hashed in parallel) and across `LPA/e/stdlib/nn/*_executor.em`. Test `at_async_smoke.e` exists (`LPA/unittests/tests/at_async_smoke.e:54-83`); I did not run that one individually.
- Message design: typed, copy-at-boundary payloads; large data moves as blobs / GHS handles rather than being shared (`E_BEST_PRACTICES.md:424`, `:58-75`).

### Real code snippets (copied verbatim; path:lines)

S1 - a declared type with validation and audit ranges. `LPA/e/examples/far_signal_helper.e:1-13`
```e
type HelperSignal(int value) {
  validation {
      return value;

  }

  audit {
      "value": {
          "min": -2147483648,
          "max": 2147483647
      }
  }
}
```

S2 - ACL, a typed outbound message, `far_signal`, and a worker. `LPA/e/examples/far_signal_helper.e:21-34`
```e
acl {
  "example.far_signal_helper" -> target;
}

function forward_signal(int value) => int {
  local HelperSignal outbound;
  outbound.value = value;
  far_signal("example.far_signal_helper", target, outbound);
  return value;
}

worker entry(HelperSignal ingress) {
  forward_signal(ingress.value);
}
```

S3 - a stateful worker: mailbox attribute, `static` state that survives messages, typed ingress fields. `demos/orange-fortress/epa/player_avatar.e:22-35` (an excerpt; the worker continues to line 73). The kernel that starts it is `player_avatar.e:9-20`: `kernel() { kernalId("orange.fortress.player_avatar"); request_threads(2); start_worker(player_intent_ingress); ... while (wid = kernel_wait_signal()) { } }`.
```e
@attributes signal_mail_box_size:16384
worker player_intent_ingress(KeyInput input) {
  static int x;
  static int y;
  static int size;
  int key_code = input.key_code;
  int pressed = input.pressed;

  if (size) {
  } else {
    x = 640;
    y = 360;
    size = 48;
  }
```

S4 - an Atomic Task entry (the data-parallel item function). `LPA/unittests/tests/at_async_smoke.e:54-65`; launched at `:82-83` as `launch_a = request_at_async(double_it, a, 4, 2);`
```e
at_entry double_it(u32 idx, AtBody body) {
  int i = 0;
  int acc = 0;
  // Enough work that a launch is still running when the issuer reaches its wait.
  while (i < 20000) {
    acc = acc + i;
    i = i + 1;
  }
  if (idx == 0) {
    ghs_store_i32(body, 4, ghs_load_i32(body, 0) * 2);
  }
}
```
Production-code alternative for S4: `elara-os/epa/lib/crypto/tree_hash_parallel.em:74-85` (`at_entry th_leaf_entry(u32 index, ThJob job)`; launched at `:111` as `request_at(th_leaf_entry, job, n, threads);`).

### Standard library (E code shipped with the compiler)

Counts by `find`/`wc` on 2026-11-22: `LPA/e/stdlib/common` 24 `.em` files (8,603 lines: bytes, hash, hashmap, string, string_builder, template, signals, egress/log, reflect, fault_handler, indexed_records, relational_sql, rng, crc32c, ...); `stdlib/nn` 55 files (42,997 lines); `stdlib/dev` 65 files (108,409 lines; the native toolchain and the form-UI framework); `stdlib/gfx3d` 5; `stdlib/num` 3 (f64, f128, wide ints); `stdlib/pjson` 3. All of `elara-os/epa` (the OS written in E): 602 `.em` + 170 `.e` files, about 994k lines. The installed stdlib is searched at `/usr/local/e/include` after project-local paths (`CURRENT_E_LANGUAGE.md:732-735`; `e_preprocess.c:780-781`).

---

## Compiler pipeline

Stages in order (single source `LPA/e/e_compiler.c:521-570`; multi-file builds `:590-790`):

| Stage | File (lines) | What it does | Status |
|---|---|---|---|
| Preprocess | `e_preprocess.c` (1733) | Runs the host `cc -E` (execvp "cc", `e_preprocess.c:1126, 1313`) over `.e`/`.em` for `#include`/`#define`/`#if`; builds a per-line source map; `-D` defines, `{{NAME}}`/`@NAME@` placeholders, `#[NAME]` line guards; `--emit-deps` prints the include closure. Needs a host C compiler on the build machine. | IMPL+TESTED |
| Lex | `e_lexer.c` (447) | Tokens, UTF-8 validation (malformed UTF-8 is a compile error), raw EPA blocks. | IMPL+TESTED |
| Parse | `e_parser.c` (2192), `e_ast.c` (787) | AST: types, kernel, workers, functions, at_entry, router/pipeline/map. | IMPL+TESTED |
| Semantic | `e_semantic.c` (8436), `e_inline.c` (849; invoked at `e_semantic.c:7917`), `e_reflect.c` (472; model built at `e_compiler.c:536`), `e_audit.c` (2239) | Type layouts, GHS field offsets, ACL / GSM-ACL checks, handle-kind rules, kernel identity, pipeline/router checks, `inline function` expansion, reflection-table generation (generated E source is re-parsed), audit-range inference. | IMPL+TESTED |
| Emit | `e_emit_epa.c` (16,155) | Walks AST + model and writes `.epaasm` text (stack-style mnemonics; manifest records `KERNEL_ID`, `ACL_ALLOW`, `GSM_ACL_*`, `DYNAMIC_POOL`, per-worker `ENTRY_START`; `!LINE` source markers). | IMPL+TESTED |
| Stackless lowering | `e_stackless_lower.c` (1059) | Rewrites the emitted stack-style text into local-word instructions (`SET_LW/ALU_LW/LOAD_RL/...`; the slim-core ISA has no operand stack, `CURRENT_E_LANGUAGE.md:10-16`). The error `virtual expression stack underflow` is the compiler's "could not lower this" signal. | IMPL+TESTED |
| Peephole | `e_peephole.c` (2183) | Optional, `-O1` and above only: copy-forward, result-forward and dead-store passes over basic blocks (up to 64 rounds). Level from `-O0/-O1/-O2` or env `E_OPT_LEVEL` 0..3 (`e_peephole.c:124-135`). In my run a 6-line test went from 87 lines at `-O0` to 70 at `-O1`. | IMPL+TESTED |
| Pack | `e2epabin.c` (2757) | Assembles `.epaasm` with the assembler, bundles kernels (`EPABNDL1`) and wraps them in a signed `ELXPE001` executable (below). | IMPL+TESTED |

Driver binaries (`LPA/e/Makefile`): `ec` (parse-only dump tool, `ec.c`), `e2epa` (E -> `.epaasm` [+ `.epamap`]; options `-O0/-O1/-O2`, `--gsm-acl-static`, `--generation 1|2`, `--ref`, `-D`, `--emit-deps`, `--audit-json3`; usage `e2epa.c:30-32`), `e2epabin` (E -> executable; usage `e2epabin.c:1805`), `e_audit_gen` (inserts missing validation guards from audit ranges, `CURRENT_E_LANGUAGE.md:436-438`), and `libelara_e.a` (the whole pipeline as a library, used in-process by the unit runner and the IDE).

### E -> .epaasm -> loadable program

1. `e2epa file.e out.epaasm` writes assembly text (verified by run, see the table below).
2. `e2epabin --out out.elxpe entry.e [child.e ...]` requires **exactly one root compile unit named `entry.e`** (`e2epabin.c:2244, 2253`), assembles each kernel with `epa_asm_compile_file` (`:988`), bundles, and writes a packed `ELXPE001` executable (default) or a raw `EPABNDL1` flat bundle with `--flatbin` (gen1/firmware only, `:2258-2264`). Verified by run: the output begins `ELXPE001`, 7 sections.
3. `ELXPE001` layout (index, target/generation section, JSON attributes, kernel binary, build metadata, PNG/EVC/i18n asset sections, optional developer certificate and signature list, final Ed25519 signature over a tree hash): `docs/ELXPE001_FORMAT.md:1-80`. **IMPL** (signing/format vectors: `unittests/tests/bundle_sign_vectors.e`; not run).
4. Project-level builds use `LPA/e/epa_builder.py` (721 lines) driven by `elara-os/epa_config.json` (127 targets by `json.load`; top-level keys `generation`, `targets`) and `elara-os/build_epa.sh` (376 lines; `--target NAME`; parallel jobs default cores-1, cap 6) (`build_epa.sh:1-40`).

### Modules and includes (`.em`)

- `.e` = a compile unit with exactly one `kernel`; `.em` = an include-only module (functions, types, `#define`s, `inline function`s) pulled in with `#include "common/bytes.em"`. `e2epabin` only takes `.e` files as roots/children (`e2epabin.c:876`); the native checklist also lists ".em rejection" (`elara-os/NATIVE_E_TOOLCHAIN_CHECKLIST.md:8633-8634`). **IMPL**.
- Include search: project-local roots first, then `/usr/local/e/include/stdlib` and `/usr/local/e/include` (`e_preprocess.c:780-781, 1139-1155`). Cross-kernel worker names resolve at compile time through a shared index over all files of one build, and from already-compiled binaries through `--ref other.elxpe|other.bin|other.e` (`e_compiler.h:41-70`; `CURRENT_E_LANGUAGE.md:777-793`). Source-level `#define` constants are carried across all files of one target (`CURRENT_E_LANGUAGE.md:1196-1200`).

### ELARA_NOTE comment metadata convention

- A structured comment block in source, in any language the repo uses (`//` in E/C/C++, `#` in Python, `--` in VHDL): `ELARA_NOTE` / `title:` / `categories:` / `keywords:` / `flow:` (ordering number) / `snippet:` (which code span the note describes: `file`, `to-next-note`, `next`, `symbol NAME`, `only NAME`, `marker`, `lines N`, `none`) / `task:` (a one-line "write X" request, repeatable) / `notes:` (free prose) / `END_ELARA_NOTE`. Spec: `tools/comment_search/README.md:60-150`; generator helper: `elara-os/tools/elara_note.py:1-50`; example: `LPA/e/e_compiler.c:27-39`.
- It does two jobs. (1) A searchable documentation index (`tools/comment_search/comment_search.py`: Tk UI plus `--print` / `--list-keywords` CLI). (2) A source of task-to-code **training/eval pairs**: `snippet_spans.py --out train.jsonl` emits `implement` (task -> code) and `explain` (code -> prose) records with the declarations the code depends on attached as `context`; `eval_harness.py` grades model completions by splicing them into a scratch checkout and running the repo's own check (`README.md:85-160`). **IMPL** (not run).
- Prevalence, counted 2026-11-22: 1157 `.e/.em/.c/.py/.cpp/.h` files contain an ELARA_NOTE block start; 4672 `// task:` lines exist in `.e/.em/.c` files.
- Not found in the repo: any trained model or published dataset built from these pairs. The tooling exists; its use for training is **unverified**.

### What the compiler can and cannot yet lower (honest)

Evidence is a run of the HEAD-built `e2epa` (default `-O0`):

| Input set | Files | Compiled OK | Failed |
|---|---|---|---|
| `LPA/e/examples/*.e` | 9 | 7 | `sizeof_memset.e`, `type_validate.e`: `lower: stackless lower line ~1937: virtual expression stack underflow at raw '  POP 0'` |
| `demos/orange-fortress/epa/*.e` | 12 | 12 | - |
| `demos/e_examples/epa/*.e` | 6 | 5 | `dynamic_memory.e`: `semantic: dynamic pool 'cells' must be declared directly inside a worker body` |
| `demos/epa-signal-lab/epa/*.e` | 3 | 3 | - |
| `elara-os/epa/**/*.e` (single-file `e2epa`, 120 s cap) | 170 | 162 | 3 cross-file resolution errors (expected standalone), 5 timeouts under load; see Unverified/open |

Observations:
- The two failing `examples/` files are among those `make epa-build` in `LPA/e` builds (`LPA/e/Makefile:112-113, 185-187`: `EXAMPLES := $(wildcard examples/*.e)`), so that target fails at HEAD. `examples/README.md` says the examples "are intended to compile against the current E compiler".
- The compiler no longer leaves silent placeholder comments for most gaps: unresolved calls, unsupported assignment/index targets and unknown workers now abort with `emit: <file>:<line>: <what>` (`CURRENT_E_LANGUAGE.md:1370-1380`; `e_emit_epa.c:260`). Comment-style fallbacks still exist in `e_emit_epa.c`: `; assign target %s unsupported` (`:4565`), `; store %s unsupported` (`:4719`), `; typeof unsupported for this expression` (`:13069`); and `e_emit_epa.c:15626` still writes the header line "Some operations remain comments/placeholders." into every output (stale text).
- Rules the compiler enforces that a newcomer will hit: exactly one kernel per unit (`e_semantic.c:2094-2097`); `kernel()` takes no parameters (`:2101-2103`); type bodies need named blocks (`:1905`); `static` only inside workers, `next` is reserved, bare `return;` not allowed in workers (`docs/ELARA_TOOLCHAIN_QUIRKS.md` entry C9); a dynamic pool must be declared directly inside its worker (error above); no bitwise operators.
- Known-limits ledger: `docs/ELARA_TOOLCHAIN_QUIRKS.md` (last changed 2026-11-09) has 18 compiler entries C1..C18, of which 13 still say OPEN. Its standing rule is that hidden fixed limits must "fail loudly" (`:3-6`). I do not reproduce the open items here.
- No float literal syntax and no operator-level floating point: float math is by named builtins on bit patterns (`CURRENT_E_LANGUAGE.md:1190-1200`).
- The compiler targets the EPA ISA only. A self-hosted ("native") toolchain written in E is under construction (Tools table); the C compiler stays the authority (`LPA/e/stdlib/dev/compiler/README.md:1-20`; `NATIVE_E_TOOLCHAIN_CHECKLIST.md:8693-8694`).

---

## Assembler

- File: `LPA/src/epa_asm_compiler.c` (1633 lines), API in `epa_asm_compiler.h`: `epa_asm_compile_file(path, &len, err)` and `epa_asm_compile_src(src, &len, err)` return a binary EPA blob (`epa_asm_compiler.h:60-72`), plus `epa_asm_instr_total_bytes` (`:73-77`). **IMPL+TESTED** (linked into `e2epa`, `e2epabin`, the unit runner; exercised by every compile I ran).
- Method: two passes. Pass 1 strips comments, tokenizes, records `label:` positions and dispatches mnemonics (a few helper mnemonics, otherwise a descriptor table `kDesc[]`, `epa_asm_compiler.c:1176`); pass 2 patches label fixups (rel32 jumps relative to the next PC) (`epa_asm_compiler.h:11-26`; `epa_asm_compiler.c:98-120, 1575`). The header states the design rule "~95% descriptor-driven (data, not code)" and "Keep the ASM surface syntax stable and AI-friendly" (`epa_asm_compiler.h:8-11, 55`).
- Descriptor entries: 126 lines of the form `{"MNEMONIC", EPA_OP_..., ...}` by `grep` in the file; the opcode list itself is generated from `LPA/src/opcodes/epa_opcodes.x` (185 `X(` rows by `grep`). I did not reconcile the two counts; for an opcode count, use `LPA/docs/EPA_OPCODES.md` / document 01.
- Directives: `.SSTR id "text"` (string table), `.CONST_*` (typed constants), ordinal/name-map directives (`epa_asm_compiler.c:430-460, 700-780`). Structural mnemonics emitted by the E compiler: `FUNC_START id frame_words`, `ENTRY_START ...`, `DYNAMIC_POOL`, `KERNEL_ID lo hi`, `ACL_ALLOW remote_lo remote_hi local_wid` (`:1229-1255`). Comment lines `; worker NAME`, `; function NAME`, `; kernel_id NAME` are **semantic**: the assembler reads them to build the ordinal-to-name tables embedded in the blob (`:602-690`). That is how name-based `far_signal` resolution survives binary distribution.
- Program format: the blob is parsed by `epa_program_load_from_blob` (`LPA/src/epa_program_loader.h`; loader 896 lines) into an `EpaProgramDesc`: entries (workers), functions (`frame_words`), AT entries, constants (`EPA_CONST_STR/I32/U32/I64/U64/F32/F64/BYTES`), dynamic-pool records, ACL records, and name maps (`EPA_NAME_MAP_ENTRY/FUNC/AT_ENTRY/KERNEL`) (`epa_program_desc.h:1-60`). Containers around it: `EPABNDL1` (flat; firmware path) and `ELXPE001` (signed executable) (`docs/ELXPE001_FORMAT.md:1-12`).
- Self-hosted port: an E implementation of the assembler exists at `LPA/e/stdlib/dev/assembler/` (`assembler.em`, `asm_table.em`); the checklist records "14 fixtures, 1428 cases" and whole-corpus byte-identity with the C assembler (`NATIVE_E_TOOLCHAIN_CHECKLIST.md:8629-8640`). **PARTIAL** as a product (no installed native CLI yet, see Tools).
- A minimal assembler REPL exists: `LPA/tools/epa_asm_repl.c`. **IMPL** (not run).

---

## Tools

Status is judged from code that is present and runs, not from doc claims.

| Tool | What it is | Status | How to tell from the code |
|---|---|---|---|
| `e2epa`, `e2epabin`, `ec`, `e_audit_gen` (`LPA/e/`) | The E compiler drivers and packer. | **IMPL+TESTED** | Built from HEAD and ran (see "How I verified"). |
| **epa-ide** (`epa-ide/`) | A Python IDE generated by the project builder as an "Elara UI RPC client" (`epa-ide/README.md:1-12`). `app.py` is 8,953 lines (17.6k lines of Python in the top-level files): editor tabs, project tree, compile via `e2epa`/`e2epabin` (`app.py:877-940, 1828, 2350`), a debug client to `epavm` (`app.py:502-740`, `epavm_client.py`), C++/Python/DAP debug helpers, an e3d runtime, a versioning client (`elara_versioning/`). Needs the separate `elaraui-server` UI head (port 18777). Includes an **AI RPC**: newline-delimited JSON over TCP on port 18779 with 45 `_m_*` methods (`ai_rpc.py`; `AI_RPC_MANUAL.md`: editor state, file edits, compile, event log, UI proxy). | **IMPL** (substantial; not launched by me; no automated test found) | 49 tracked files, Python only. Depends on `libElaraUI`, which I did not examine. |
| **epa-dbg** (`epa-dbg/`) | The directory holds **no tracked source**: autotools leftovers and `build/` objects only (`git ls-files epa-dbg` is empty; `epa-dbg/build/src` has `EpaDbg*.o`). The sources it was built from live in `epavm/src/EpaDbg*.cpp`. | **Directory = build output only** | Do not cite `epa-dbg/` as source. |
| **epavm** (`epavm/`) | C++ TCP debug service around the VM: `main.cpp` listens on 127.0.0.1:18878 by default (`main.cpp:11-30`); `EpaDbgService.cpp` (1,304 lines) implements 22 `call()` methods: `ping`, `debug.create/destroy/setKernelId/loadAsm/loadBundle/clearMailbox/ingressPushHex/step/run/runToWait/stepBoundary/setWorkerDebug/getWorkerDebug/interrupt/snapshot/inspectWorker/events/getMailbox/breakpointAdd/breakpointClear/breakpointList` (`EpaDbgService.cpp:971-1250`, by `grep`). Breakpoints work by patching a `BREAK` opcode overlay (`EpaDbgService.cpp:44-45, 337-360`). | **IMPL** (a real, small debugger service; no test found) | 2,672 lines of C/C++ in `epavm/src`. |
| **epadbg hypervisor** (`standalone-apps/epadbg/`) | A *planned* hypervisor-style debugger (guest at native speed, exits to a monitor). | **PLANNED/DOC-ONLY** | Only `PLAN.md`: "Status: plan only. No code yet." (`PLAN.md:8-9`, markdown-bold in the source, written 2026-10-18). The VM-side hypervisor exits it would rely on (`hvpriv`/`hvgroup`) do exist and pass tests in the unit runner (`[PASS] hypervisor exits ...` in my run; `CURRENT_E_LANGUAGE.md:526-556`). |
| **ElaraProjectBuilder** (`ElaraProjectBuilder/`) | A C++ generator, `elara-project-builder`, that scaffolds Elara-framework **C++/Python projects** (UI client, sockets, REPL, debug harness, thread pool, IndexedDataStore, optional EPA VM host and EPA debug RPC; `src/projectbuilder/ProjectOptions.h:55-74`). 572-line CLI, 2,286-line `ProjectBuilder.cpp`, about 50 `.tpl` templates. It is **not** the E/EPA OS builder (that is `epa_builder.py`). | **IMPL** | Built binary present (`ElaraProjectBuilder/build/elara-project-builder`); `epa-ide/README.md` and `ElaraReplClient/README.md` are its outputs; `tools/smoke_generated_projects.sh` smoke-tests generation. Not run by me. |
| **ibic** (`ibic/`) | **Not software.** Two Word documents: a cellulose optical-materials R&D plan and an ERAM high-density signalling requirements note ("IBIC", "Draft 0.1 - October 2026", "exploratory") (read with `unzip -p`). Hardware interconnect research. | **DOC-ONLY (research)** | No code in the directory. Silicon docs mention "IBIC ERAM" as a target (`vhdl/CURRENT_SILICON_STATUS.md`). Do not list it as a developer tool. |
| **ElaraCppLint** (`ElaraCppLint/`) | A strict C++ ownership linter for the Elara C++ framework (flags non-primitive declarations unless they use `Ref` / `RefArray` / safe value types). 763-line `CppLint.cpp`. Generated projects run it before compiling (`ElaraReplClient/README.md`). | **IMPL+TESTED** (by run) | `elara.cpp-lint ElaraReplClient/src` -> "clean (1 file(s) checked)". It lints C++, not E. |
| **ElaraReplClient** (`ElaraReplClient/`) | A small generated sample project (REPL client): `src/main.cpp` 46 lines plus a 3-file debug test harness. | **IMPL (sample/generated)** | `README.md`: "Generated by `elara-project-builder`". Not a stand-alone product. |
| **vscode-e-highlighter** (`vscode-e-highlighter/`) | VS Code extension "Elara E High Contrast": TextMate grammar (`syntaxes/elara-e.tmLanguage.json`, 306 lines), a theme and language configuration for `.e`/`.em`; version 0.1.0 (`package.json`). Highlighting only, no language server. | **IMPL (syntax highlighting only)** | Last commit 2026-09-24. Its `kernel(...)` rule matches an identifier inside the parentheses (`tmLanguage.json:171`), an older style than today's `kernel()`. |
| **ElaraUnitTests** (`ElaraUnitTests/`) | Unit/stress/fuzz tests for the C++ base libraries (runtime, ByteArray, HashMap, RingBuffer, Base58/64, CommandLine, IndexedDataStore). | **IMPL+TESTED** | Ran: 14 validator tests "succeeded", 0 failed. This is not the EPA suite. |
| **tools/** (repo root) | Python helpers: NN tokenizer/table generators (`generate_elara_bpe_table.py`, `generate_elara_vocab_table.py`, `tokenizer_byteble.py`, `tokenizer_sentencepiece.py`), NN oracles/probes (`elara_phi3_*.py`, `nn_coprocessor_bridge.py`), `comment_search/`, SPIR-V/Vulkan smoke tools, `check_nn_translation_ownership.py`, `clean_all_builds.sh`, `smoke_generated_projects.sh`. | **IMPL** (mixed) | Files present; the NN ones pair with `unittests/tests/nn_*.e` and `tools/test_nn_*_fixture*.py`. |
| **EJS** (`elara-os/epa/lib/js/`, `tools/ejs/`) | A JavaScript engine written in E: 35 `.em` modules, 66,192 lines (lexer, parser, bytecode, interpreter, GC, regexp, Date, BigInt, typed arrays...) plus a Node-style `node/` module library (assert, buffer, events, fs, path, stream, url...). `tools/ejs/oracle.py` runs `.js` cases on EJS (through the unit runner) and on host Node and diffs the output; 166 files in `tools/ejs/cases`. | **PARTIAL (engine implemented, completeness unproven)** | 12 `ejs_*.e` unit tests in `LPA/unittests/tests/`. The design doc `elara-os/NODE_EPA_PORT.md:3` still says "design, nothing built yet" (stale, disagreement 7). Oracle not run by me. |
| **other_languages/python** | The Python client for the Elara UI RPC head: flat document builder, framed JSON-RPC client, demo (`other_languages/python/README.md`; 5 files). Not an E-compatible language, not a compiler target. | **IMPL (small client library)** | The same helper is vendored into generated projects (`epa-ide/elara_ui/`, `elara-os/python/`). Not run. |
| **Elara Script (`.es`)** | A line-oriented installer/uninstaller scripting language for `.eos` bundles (`elara-os/ELARA_SCRIPT.md:1-30`: "version 1, foundation"). | **PARTIAL (foundation)** | Status from its own doc; `ELARA_PROJECT_CHECKLIST.md:8826` references `elara_script_vectors`. Not verified. |
| **Native (self-hosted) E toolchain** (`LPA/e/stdlib/dev/{compiler,assembler,bundle,builder,cli}`) | The E compiler, assembler, bundle/ELXPE writer and project-builder planner re-implemented in E to run inside Elara OS. `compiler/` alone is 79,897 lines (`emit_epa.em` 29,392; `semantic.em` 16,447). 1,014 of the 1,273 unit-test files are `dev_*` fixtures for it. | **PARTIAL** | `elara-os/NATIVE_E_TOOLCHAIN_CHECKLIST.md`: P6 assembler + ELXPE writer and P7 builder planning landed and ticked; P5 peephole fully ported but its top-level boxes are unticked (wiring pending); **P8 "Elara OS CLI Integration" is entirely unticked** (`:8670-8683`) and all four Acceptance Gates are unticked (`:8685-8694`). Top-level checkboxes: 84 ticked, 28 unticked (`grep -c`; nested items not counted). By that checklist there is no installed native `e2epa` CLI yet. |
| **Agent UI, assistant, `claude` CLI** (OS-side AI tools) | See "AI-native support". | mixed | See that section. |

---

## Build and tests

### Build system

- Top level: autotools. `build.sh` (247 lines) is an interactive / `--matrix` / smoke wrapper that runs `autoreconf -fi`, `./configure` with `--disable-<project>` flags, then `make BUILD_PROFILE=release|debug|asan` (`build.sh:1-247`). Project flags (`build.sh:10-31`): libelaracore, libelaradebug, libelarathreads, libelaraencryption, libelaraevent, libelaraformat, libelaraio, libelaradata, libelarasockets, libelarauirpc, libelarapythonthreads, libelaraparallelassembly, epavm, libelaraserializer, libelaravector, libelaraui, elaraunittests, elaraprojectbuilder, elaracpplint, elarauiservice; feature flags mysql, sqlite, xml. `make smoke` runs a framework smoke script (`Makefile.in:228`).
- E toolchain: `make -C libElaraParallelAssembly e` builds `ec` / `e2epa` / `e2epabin` / `e_audit_gen` / `libelara_e.a` into `LPA/build/e` (`LPA/Makefile:118-122`; `LPA/e/Makefile:1-80`). My scratch build took about 70 s wall on 4 cores and printed compiler warnings (for example a `-Wformat-truncation` in `e_reflect.c`).
- Toolchain version stamping: `TOOLCHAIN_BUILD_VERSION` (61) is compiled into the tools; changing it triggers `scripts/clean_epa_binaries.py` to delete stale EPA binaries (`LPA/e/Makefile:7-27, 118-121`). Anything that changes emitted opcodes or executable layout must bump it (`e_compiler.c` ELARA_NOTE).
- OS image: `elara-os/build_epa.sh` -> `epa_builder.py` over `elara-os/epa_config.json` (127 targets). Before building it runs `make -C LPA e legacy-shared unit`, the audit-gap checker (`audit_gap_check.py --quiet`; fails on `wider` gaps) and Python host-side checks (CSS, fonts, deflate/zip/xml/jpeg against Python libraries, PDF writer, ...) (`build_epa.sh:52-56, 89-105, 154-218`). Its comment says parallel builds took a full rebuild "from about 85 to 34 minutes with 6 jobs".

### Tests - counts verified by listing on 2026-11-22

| Suite | Count | How counted | Notes |
|---|---|---|---|
| EPA C unit tests (`LPA/unittests/ctests/*.c`) | 34 files, 228 `CTEST(` declarations | `ls`, `grep -h "^CTEST("` | Prebuilt `ctest_runner` (2026-11-01 binary): **219 PASS, 0 FAIL** when I ran it. The 9-test gap is unexplained (binary older than HEAD, or conditional tests); not investigated. |
| EPA E-language unit tests (`LPA/unittests/tests/*.e`) | **1,273** files | `ls tests/*.e \| wc -l` | **1,014** are `dev_*` (self-hosted toolchain fixtures), **259** are the rest (VM, stdlib, OS libs); 73 `nn_*`, 12 `ejs_*`. |
| Per-test tick budgets | 94-line manifest | `tests/tick_slices.manifest` | OS-scale fixtures get 10-300 extra 1e9-tick slices (`epa_unit_runner.c:1063-1075`). |
| Python/shell host checks for the OS | 103 `.py` + 22 `.sh` | `ls elara-os/tests` | Run by `build_epa.sh`; many drive the VM through the unit runner. |
| ElaraUnitTests (C++ base libs) | 14 default validators (stress/fuzz selectors exist) | ran the binary | 14 "succeeded", 0 failed. |
| VHDL tests | `vhdl/tests` has 114 entries | `ls` | Out of scope here (see `04-silicon.md`). |

- How the EPA tests run (`LPA/Makefile:131-170`): `make test` = `ctest_runner` + `epa_unit_runner` over `unittests/tests` with `EPA_UNIT_SKIP_PREFIX=dev_` on the global-pool scheduler, `max_ticks` 1e9, 300 s wall cap per test; `make test-toolchain` = only `dev_*` ("~1000 tests, hours of wall time"); `make test-all` = both; `make sanity` = hand-written probes with `// EXPECT:` lines. Each `.e` test is compiled in-process (`libelara_e.a`), loaded and run, and **passes only if the VM run returns 1 with no TRAP/EXCEPT** (`epa_unit_runner.c:1-10`). The runner gives each test worker a default 256-byte message so worker bodies actually execute; a test opts out with `// unit-runner: no-auto-ingress` (`epa_unit_runner.c:8-10`). `stdlib/nn/README.md:228-231` records that "until 2026-09-20 no test worker ran at all", i.e. an earlier version of the suite had weaker evidence than it appeared to; the runner changed in response.
- Generated vector tests: Python generators write E test vectors from reference implementations (Python `zipfile`, expat, Pillow, numpy, Python integers...) so E code is checked against independent oracles (`build_epa.sh:154-190`; `LPA/scripts/gen_*_vectors.py`; `elara-os/tools/gen_*_vectors.py`).
- Pitfall I hit: running `epa_unit_runner` with the repo-root-relative includes requires the repo root as the working directory, and the default tick cap fails OS-scale tests on budget, not on a mismatch; the Makefile passes 1e9 ticks and per-test slice manifests for that reason.

---

## AI-native support (what exists; status labelled)

"AI-native" in this repo is several separate things. Keep them apart on the site.

1. **An E-only neural-network stack (inference runtime written in E)**, `LPA/e/stdlib/nn/`: 55 `.em` files, 42,997 lines. It defines a model file format (version 0.1.0, `nn/model_format.em`; `nn/README.md:49-51`), graph/transformer/runtime/KV-cache/RoPE tables, Hugging Face config + safetensors import, a BPE tokenizer mirror (`tokenizer.em`, `tokenizer_vocab_table.em`, `tokenizer_merge_table.em`) and per-stage Atomic-Task executors (embedding, QKV+RoPE, attention, MLP, residual, final norm, LM head, greedy sampler: `elara_*_executor.em`). It is an "E-only fork" of the Phi-3 decoder architecture, named Elara, that still accepts `model_type: phi3` checkpoints (`nn/README.md:1-20`). **IMPL**; 73 `nn_*.e` unit tests including 9 `nn_tokenizer_*` smokes (by listing). Real-checkpoint verification is *documented*: a recorded baseline for a one-layer 620 MB BF16 subset, and a 32-layer greedy decode `"The capital of France is" -> "Paris."` compared with a numpy oracle (`nn/README.md:200-241`). It needs a checkpoint and goldens under `~/.cache/elara-os/nn-golden/` that are not in the repo, so I did not reproduce it. Label: **implemented; real-weight results documented but not reproduced by me**. No throughput/latency figure was verified, so none should be quoted.
2. **NN hardware-direction milestones**, `LPA/docs/NN_BACKEND_MILESTONES.md` (69 lines): B1 AT lowering, B2 fused GPU-style execution, B3 EUCI daisy-chain coprocessor placement, B4 VHDL acceleration experiments, B5 OS service packaging. It opens with "This plan starts only after the E stdlib graph/model format is stable" plus a stability gate (`:1-20`). **PLANNED/DOC-ONLY** as productisation. E-side groundwork exists (descriptors in `nn/at_descriptor.em`, `nn/coprocessor_protocol.em`; a Python coprocessor bridge used only as a test harness, per the milestones doc). Tracker: `ELARA_PROJECT_CHECKLIST.md:1229` "AI Related Work Checklist".
3. **Claude as a client of the OS**: E code that talks to the Anthropic API from inside Elara OS: `elara-os/epa/lib/claude/claude_api.em` (631 lines; Messages API requests/responses), `claude_oauth.em` (422; PKCE sign-in), `claude_link.em` (335; one HTTPS request over the OS's DNS/TCP with TLS verified against a CA store); `elara-os/epa/app/cli/claude/entry.e` (1,621 lines; the `claude` command); the chat window, tray icon and mascot of `elara-os/epa/app/assistant` per `elara-os/ELARA_ASSISTANT.md` ("first step built ... driving the OS on the user's behalf ... is the next step"; "Not streamed yet"). Unit vectors exist (`claude_api_vectors.e`, `claude_oauth_vectors.e`; `elara-os/tests/assistant_live_check.py`). **IMPL (client side)**; live behaviour against the real API not verified by me.
4. **Agent access to apps**, `elara-os/AGENT_UI.md`: the window manager serves structured widget snapshots and delivers input to apps for AI agents, gated by a user consent grant (default 1 h, max 24 h). Its own status line: "built (2026-11-02), live test pending", and the authorisation system is to be "security-fuzzed before it is relied on" (`:3-6`). Code exists (`elara-os/epa/io/frame/window/agent_ui.em`, `agent_ui_protocol.em`; `elara-os/epa/app/cli/agent/entry.e`). **PARTIAL (built, live test pending per its own doc)**.
5. **Agentic tool use for Claude on Elara**, `docs/ELARA_CLAUDE_TOOLS_PLAN.md` (38 lines): turn the `claude` command (today "one message, one answer") into a `tool_use` loop with Read/Write/Edit/Glob/Grep/Bash. Its own table lists `grep`, `find`, `cp`, `mv`, `head`, `tail`, `sed` and others as missing. **PLANNED/DOC-ONLY**.
6. **AI-friendly developer tooling**: (a) ELARA_NOTE training/eval-pair tooling (above; **IMPL**, no evidence of a trained model); (b) `ELARA_AGENT_API.md` (1,856 lines at repo root), a reference written for code-generating agents, but it documents the **C++ base libraries** (libElaraCore, Threads, IO, Debug, Event, Format, Encryption, Sockets, Data, Serializer; section list `:674-1822`), not E; ten copies exist in the tree with five distinct contents (`md5sum`); **IMPL (documentation)**; (c) epa-ide's AI RPC (45 methods) lets an external AI drive the IDE (**IMPL**, not run); (d) `docs/ELARA_IDE_AGENTS_DESIGN.md`: an IDE panel with a Manager agent and up to 7 category agents that claim tasks in `project-tracking.json`; **design doc** (I did not look for an implementation); (e) the assembler header's stated goal of an "AI-friendly" syntax (`epa_asm_compiler.h:55`).
7. Not to be conflated: `TRAINING_AND_CONTRIBUTIONS.md` is a plan for *human* training seminars for game studios, not model training.

What I did **not** find: any AI-specific construct in the E language itself (no tensor type or ML keyword in the lexer/AST). The AI story lives in the library (`nn/`), the OS apps, and the dev tooling.

---

## Doc/code disagreements

| # | Doc says | Code says | Where |
|---|---|---|---|
| 1 | `kernel(SystemOperation system_op) { ... }` is required; "old `kernel()` blocks are rejected" | The opposite: a kernel with parameters is rejected ("kernel block must not declare parameters; use kernel()"). All examples, demos and tests use `kernel()`. | doc `LPA/e/CURRENT_E_LANGUAGE.md:1583-1603`; code `LPA/e/e_semantic.c:2101-2103`; verified by compiling |
| 2 | A type's bare body "is the validator" (`type SnapshotIngress(...) { return kind; }`) | A bare top-level body is a compile error ("wrap it in validation { }/id { }/audit { } named blocks"); verified with a 6-line file. Commit `92e935cc3`: "Types now require named blocks". | doc `CURRENT_E_LANGUAGE.md:297-299, 375-377`; code `e_semantic.c:1895-1910` |
| 3 | `E_STATUS.md` ("Compiler fixes applied (2026-05-21)") says `orange-fortress/epa/test.e` has no output and `unittests/tests/dynamic_memory.e` was "not yet run through the compiler" | `test.e` compiles now; `dynamic_memory.e` compiles and passes the unit runner. Output paths and statuses in the file are from May. Do not use `E_STATUS.md` as current status. | `E_STATUS.md:1-62` vs my runs |
| 4 | `LPA/e/examples/README.md`: examples "are intended to compile against the current E compiler" | 2 of 9 (`sizeof_memset.e`, `type_validate.e`) fail at HEAD with `virtual expression stack underflow` | `examples/README.md:3-4`; verified by run |
| 5 | `demos/e_examples/README.md` presents the Dynamic Memory demo with a build command | `demos/e_examples/epa/dynamic_memory.e` fails: "dynamic pool 'cells' must be declared directly inside a worker body" | `demos/e_examples/README.md`; verified by run |
| 6 | `LPA/e/stdtools/README.md`: "put the checks in `kernel()`, because the runner does not deliver worker ingress" | The runner now delivers a default ingress message to every `.e` test's wid 1 (since 2026-09-20) | `stdtools/README.md` vs `epa_unit_runner.c:8-10`, `stdlib/nn/README.md:228-231` |
| 7 | `elara-os/NODE_EPA_PORT.md:3`: "Status: design, nothing built yet." | 66,192 lines of EJS engine in E, a Node-style module set, 12 `ejs_*` unit tests, an oracle with 166 case files; the doc's own phase list (`:2713-2740`) has ticked sub-items | doc vs `find`/`wc` |
| 8 | `LPA/docs/ELARA_STACK_OVERVIEW.md:30-40`: EPA is "designed to live 100% on the GPU"; host layer is "ElaraScript" | The rest of the repo treats EPA as a VM/ISA with VHDL silicon work (`Agents.md`, `vhdl/`, `NN_BACKEND_MILESTONES.md`); "ElaraScript" is now the `.es` installer language. The overview (last changed 2026-06-07) predates this | doc vs `Agents.md`, `vhdl/CURRENT_SILICON_STATUS.md` |
| 9 | `standalone-apps/epadbg/PLAN.md:1623`: "all 1,107 unit tests" | 1,273 `.e` test files now | doc dated 2026-10-18; listing 2026-11-22 |
| 10 | `ELARA_AGENT_API.md` appears in 10 places as one document | 5 distinct versions | `md5sum` over the 10 copies |
| 11 | `e_emit_epa.c:15626` header "Some operations remain comments/placeholders." | Most such gaps are now hard compile errors; the header is stale boilerplate | `e_emit_epa.c:15626` vs `CURRENT_E_LANGUAGE.md:1370-1380` |
| 12 | `epa-dbg/` looks like a debugger project | The directory has only build output; the source is `epavm/src/EpaDbg*` | `git ls-files epa-dbg` is empty |

---

## Unverified/open

- **Full unit-suite result.** **No full-suite pass count was obtained.** Counts of test files are verified by listing (Build and tests). I started the `make test`-equivalent sweep by hand (prebuilt 2026-11-17 `epa_unit_runner`, `EPA_UNIT_SCHEDULER=global_pool`, `EPA_UNIT_SKIP_PREFIX=dev_`, 1e9 ticks, from the repo root) but the machine was heavily loaded (load average 22-52) and after about 14 minutes it had only reached tests starting with `e` of 259 non-`dev_` files; the runner's stdout is block-buffered when redirected, so it showed no PASS/FAIL lines yet, and I stopped it. A first attempt from the wrong working directory and with the default tick cap produced mass failures that were include-path and tick-budget artefacts, not test results; I discarded them. The only run results I stand behind are the 10-test sample plus 22 built-in checks (all pass), the 219 ctests (all pass) and the 14 ElaraUnitTests. The `dev_*` family (1,014 files, "hours of wall time" per `LPA/Makefile:131-134`) was not run at all.
- **Compile corpus of the OS sources.** I compiled all 170 `elara-os/epa/**/*.e` files one at a time with the HEAD-built `e2epa -O0` (3 in parallel, 120 s cap each, on a loaded machine): **162 compiled, 3 failed, 5 timed out.** The 3 failures are cross-file symbol resolution, which is expected when a unit is compiled alone (the OS is built with `e2epabin`, which shares `#define`s and the worker index across all files of a target, `CURRENT_E_LANGUAGE.md:1196-1200`): `elara-os/epa/entry.e:358` (`grant_kernel_route(..., publish_boot_frame)`, a worker defined in another unit; 12 unresolved in total) and two window-manager units (`agent_ui_clients.em:31`: `unknown identifier 'fs_path_hash_offset_basis'`, "a #define from another file is not visible here"). The 5 timeouts (`app/browser`, `app/cli/elara-cert`, `app/cli/epa-builder`, `app/cli/git`, `app/firewall` entries) are inconclusive: they may only be slow under load. I did **not** run the real OS build (`build_epa.sh`, which the repo comment says took 34 minutes with 6 jobs), so I cannot say the whole OS image builds at HEAD.
- Not run by me: epa-ide, the epavm TCP service, ElaraProjectBuilder generation, the EJS oracle, the native E toolchain's `dev_*` fixtures, `elara-os/tests/*.py`, the NN real-weight probes (checkpoint not in the repo), the Claude client against the real API, Agent UI.
- Prebuilt binaries in `LPA/build/` (2026-11-01 and 2026-11-17) are older than HEAD (2026-11-22). The compiler results above come from a HEAD rebuild; the unit-runner and ctest results come from the older prebuilt runners.
- Whether ELARA_NOTE pairs have been used to train or evaluate any model: no evidence in the repo.
- Whether the 9 `CTEST` declarations missing from the 219 passes are conditional or stale: not checked.
- `ElaraUiService` and `libElaraUI` (the UI head the IDE needs) were not examined.
- The compiler quirks ledger (`docs/ELARA_TOOLCHAIN_QUIRKS.md`) has open items; I deliberately do not reproduce them. For site copy, the safe statement is that known limitations are tracked and the stated policy is "fail loudly"; do not claim the compiler has no open correctness issues.
- Licensing: the repo is proprietary/private (`LICENSE`, `TRAINING_AND_CONTRIBUTIONS.md:9-11`). Whether snippets above may be shown publicly is the owner's decision.

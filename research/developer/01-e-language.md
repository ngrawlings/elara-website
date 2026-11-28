# 01 - The E language: a developer tour

Research notes for a public developer guide on the Elara website.
Written 2026-11-28. Source repo: `/home/nyhl/workspace/elara.cpp` (read-only, HEAD `62084931b`, 2026-11-27). Nothing in it was edited.

These notes add to, and do not repeat, `research/architecture/03-language-and-toolchain.md` and `src/content/architecture/language.ts`. Those cover the compiler pipeline, the tools, test counts and AI work. These notes are a hands-on language tour, with every snippet compiled.

Conventions:
- `LPA` = `/home/nyhl/workspace/elara.cpp/libElaraParallelAssembly`. `SPEC` = `LPA/e/CURRENT_E_LANGUAGE.md` (2256 lines). `BP` = `LPA/e/E_BEST_PRACTICES.md`. Other paths are relative to `/home/nyhl/workspace/elara.cpp`.
- **TRAP** marks something that will catch a newcomer.
- **DOC≠CODE** marks a place where the spec and the compiler disagree. The compiler result is what I observed.
- Each snippet carries **VERIFIED (compiles)**, **VERIFIED (rejected as shown)**, **VERIFIED (runs)** or **UNVERIFIED**.

---

## How the snippets were verified

**Compiler.** I used the prebuilt `LPA/build/e/e2epa`. `--toolchain-build-version` prints `61`, which matches `TOOLCHAIN_BUILD_VERSION`. The binary is dated 2026-11-17 05:29, which is newer than every `LPA/e/*.c` (05:25). I did not rebuild it, because a rebuild would write into the repo's `build/` tree.

**The exact command** used for every snippet is in `devguide/c.sh`:

```sh
cd /home/nyhl/workspace/elara.cpp
libElaraParallelAssembly/build/e/e2epa [extra flags] <snippet.e> <scratch>/out/<snippet>.epaasm
```

"Compiles" means exit code 0. Warnings are allowed; the usual ones are "no acl block" and "no kernel_wait_signal() loop".

**Run e2epa from the repo root.** The compiler shells out to `cc -E` with `-I .`, then `libElaraParallelAssembly/e/stdlib`, then `/usr/local/e/include` (`LPA/e/e_preprocess.c:1126-1155`; the same order for file lookup is at `:777-781`). From any other directory, `#include "common/..."` falls through to `/usr/local/e/include`. On this machine that copy is stale: 16 files dated 2026-10-14. Run from elsewhere, two of the nine shipped examples (`sizeof_memset.e`, `type_validate.e`) fail with `virtual expression stack underflow`. Run from the repo root, **all nine compile** (checked 2026-11-28).
- This corrects `03-language-and-toolchain.md` disagreement 4, which reports those two as failing at HEAD. That result was most likely this include-path artefact.
- `unittests/native_e_compiler_options_parity.py:48` also runs e2epa with `cwd=REPO_ROOT`.

**Runtime check.** One file of semantics checks (`run/rt_semantics.e`) was run in the prebuilt unit runner:

```sh
cd /home/nyhl/workspace/elara.cpp
libElaraParallelAssembly/build/unittests/epa_unit_runner libElaraParallelAssembly/build/libepa_kernel.so <scratch>/run
```

- Each passing check raises one host signal, and the file declares `// EXPECT: host_signals 13`. It reported `[PASS]`.
- Negative control: the same file with `EXPECT: host_signals 12` fails with `EXPECT host_signals 12: got 13`. So the count really is checked.

**Packed executable.** `e2epabin --out <scratch>/bin/hello.elxpe --scratch-dir <scratch>/bin/scratch <scratch>/bin/entry.e`, run on the hello program below, exited 0. It wrote a 2018-byte file whose first bytes are `ELXPE001`.

**Scratch files.** Scratch dir = `/tmp/claude-1000/-home-nyhl-workspace-elara-silicon/0f28b6aa-339a-40bd-8482-3b05f7decea0/scratchpad/devguide/`. Each `tNN_*.e` there is the full compiled file, and `out/*.log` holds the compiler output. Where a snippet below is an excerpt, the full file is named.

`git status --porcelain` in elara.cpp showed the same 12 pre-existing entries before and after all runs.

---

## 1. E is the foundation: what is true, and how far each language has got

The owner's statement is "E is the foundational language that all other Elara languages are built on". This is what the source shows.

### 1.1 What is built on E

**Elara Script (`.es`).** An interpreter written in E: lexer, parser and a sans-I/O interpreter.
- Code: `elara-os/epa/lib/script/elara_script.em` (2,039 lines; header at `:5`). The host is the E app `eos` (`elara-os/epa/app/cli/eos/eos.em:36`). The interpreter "never performs I/O. The host (`eos`) drives it" (`elara-os/ELARA_SCRIPT.md:179`).
- Tests: `LPA/unittests/tests/elara_script_vectors.e`, generated from a Python reference interpreter that is used only as the test oracle (`elara-os/tools/gen_elara_script_vectors.py:5`).
- **Status: working, version 1** ("Status: version 1, foundation", `ELARA_SCRIPT.md:3`). Its first job is install and uninstall scripts.
- Not yet there: `upgrade` blocks, `def` functions, loops, arithmetic and `download` are reserved for later (`ELARA_SCRIPT.md:224-226`).

**JavaScript: the EJS engine and `node`.** A JS engine written entirely in E. It compiles JS to its own bytecode, a register machine with fixed 32-bit instructions, and interprets that bytecode on the EPA VM (`elara-os/NODE_EPA_PORT.md:2761, 2788-2790`).
- The doc gives the reason: no C or C++ compiler targets EPA, so the engine and libuv's role were re-implemented in E (`NODE_EPA_PORT.md:19-30`).
- Size: `elara-os/epa/lib/js/*.em` is 66,192 lines in 34 files, of which about 32k are generated tables and preludes. On top of that run 20,565 lines of self-hosted JS (the prelude plus 24 `node:` modules). The `node` command is `elara-os/epa/app/cli/node/`.
- The memory engine is one GHS arena. It is now the shared heap library `lib/heap/heap.em`, `heap_gc.em` and `heap_snapshot.em` (`elara-os/EJS_MEMORY_ENGINE.md:84-99, 398-404`).
- Tests: 12 `ejs_*` unit tests in `LPA/unittests/tests/`. An oracle (`tools/ejs/oracle.py`) diffs EJS against host Node over 166 case files, "all matching" (`NODE_EPA_PORT.md:2815-2818`).
- **Status: substantial and working, but not finished.** Every P1 checklist sub-item is ticked (`NODE_EPA_PORT.md:2723-3580`). The top-level phases P0-P7 stay unticked because their exit criteria (test262 rates, npm, network) are not met (`:4128-4165`).
- The doc's header line "Status: design, nothing built yet" (`NODE_EPA_PORT.md:3`) is stale.
- Gaps: no heap verifier, nursery, compaction or incremental marking yet (`EJS_MEMORY_ENGINE.md:396-397`).

**Browser JavaScript.** The EJS engine plus DOM and host modules in E (`elara-os/epa/lib/browser/js_dom.em`, `js_host.em`, `js_layout.em`), plus DOM bindings written in JS that run on EJS (`lib/browser/js/dom_bootstrap.js`) (`elara-os/BROWSER_JS.md:3-16, 46`).
- **Status: working, with gaps.** jQuery 3.7.1 scores 100% on everything except paint (`BROWSER_JS.md:231-234`). The live guest check passes all 26 checks (`:259-265`).
- Gaps are listed at `BROWSER_JS.md:292-301`: selection and caret, `<select>` pop-ups, form validation, uploads, CORS, cookies, most `getComputedStyle` properties, and `async`/`defer` ordering.

**E itself, the native compiler written in E.** `LPA/e/stdlib/dev/compiler/*.em` is 79,897 lines in 28 files. The goal is to produce `.epaasm` "byte for byte as `e2epa -O<level>` writes it" (`LPA/e/stdlib/dev/compiler/README.md:136-140`). The lowerer has been "feature-complete since round L5" (`README.md:63`).
- It ships inside Elara OS as the `e2epa`, `e2epabin` and `epa-builder` commands (`elara-os/tools/install_kernel_to_virtual_root.sh:592-595`).
- **Status: partial, not self-hosting.** The host C compiler "remains authoritative" (`README.md:6`). The preprocessor is a subset: no `#elif`, no `#if` expressions (`README.md` around line 158).
- None of the acceptance gates is ticked, including "Rebuild the native compiler with itself" (`elara-os/NATIVE_E_TOOLCHAIN_CHECKLIST.md:8687-8694`).
- Reflection is "not yet in the native compiler" (SPEC:184).

**Developer tools (`stdtools`).** The forms designer, form compiler and form checker are planned as E programs, and Python versions are the working reference until each E port reaches parity (`LPA/e/stdtools/README.md:13-23`). The layout and form-runtime parts of the framework are already ported to E (`:25-29`). **Status: partial.**

### 1.2 What is not built on E

**Python.** There is no Python implementation in E.
- `other_languages/` contains only `python/`: a host CPython JSON-RPC client for the Elara UI head (`other_languages/python/README.md:1-8`).
- `elara-os/python/` is a generated host-side UI RPC client app (`elara-os/python/README.md:3, 21`).
- `libElaraPythonThreads` is C++ that starts CPython child processes.
- The heap library names "a Python port" as a future client and is written conditionally (`elara-os/HEAP_LIBRARY.md:17, 26, 460`). **Status: planned only.**

**The authoritative E compiler.** It is host C (`LPA/e/*.c`).

**A few build-time helpers.** These are host Python: `tools/ejs/gen_prelude.py`, `elara-os/tools/gen_browser_js.py`, and the test-vector generators.

**Mechanism in one line.** No Elara language is translated into E source. Elara Script and JavaScript are interpreters, and in JS's case a bytecode compiler plus VM, written in E. They are compiled by the E compiler to EPA and run as ordinary E kernels.

**Suggested accurate copy:** "Elara Script and JavaScript are implemented in E and run on EPA; a compiler for E written in E is far along; Python on Elara is planned."

---

## 2. Language tour

### 2.1 Files: `.e` programs, `.em` modules, `#include`

- **A `.e` file is one translation unit.** It must have exactly one `kernel` block (`LPA/e/e_semantic.c:2096, 2238`) and at least one worker (`:2243`).
- **A `.em` file is include-only.** It holds types, functions and `#define`s. Passing one to the compiler fails with ".em files are include-only and cannot be compiled directly" (`LPA/e/e_preprocess.c:1273`, `LPA/e/e2epabin.c:2231`).
- **`#include` is the C preprocessor's.** `cc -E` runs over the source with the include roots listed in "How the snippets were verified" (`e_preprocess.c:1126-1155`). The spec describes the installed fallback `/usr/local/e/include` (SPEC:732-735).

```c
// guide_math.em
#define GUIDE_LIMIT 100

type Range(int lo, int hi) {}

inline function guide_min(int a, int b) => int {
  if (a < b) { return a; }
  return b;
}
```

```c
// t44_include.e
#include "guide_math.em"          // a project module, found next to this file
#include "common/bytes.em"        // a stdlib module (libElaraParallelAssembly/e/stdlib)

type Start(int v) {}
kernel() { kernalId("guide.include"); start_worker(w); }
worker w(Start s) {
  int m = guide_min(s.v, GUIDE_LIMIT);
  int low = bit_and_i32(m, 255);
}
```

VERIFIED: `t44_include.e` compiles. `guide_math.em` on its own is rejected with the message above.

- **TRAP (a program needs a worker).** A file with a kernel and no worker is rejected: "program must declare at least one worker" (`e_semantic.c:2243`; `t49_noworker.e`).
- **TRAP (`#define` visibility).** `e2epabin` carries source-level `#define`s across all files of one target. A file can therefore build inside an image while depending on a header it never includes. Compile files on their own with `e2epa` to catch this (SPEC:1211-1216).

### 2.2 A complete minimal program

```c
type Hello(int value) {
  validation {
    return value;
  }
}

kernel() {
  kernalId("guide.hello");
  start_worker(greeter);
}

acl {
  "guide.client" -> greeter;
}

worker greeter(Hello msg) {
  int doubled = msg.value * 2;
  host_signal();
}
```

VERIFIED (compiles): `t00_hello.e`. Also packed into an ELXPE001 executable with `e2epabin`.

- **DOC≠CODE (kernel parameter).** The spec says `kernel(SystemOperation system_op)` is required and that `kernel()` is rejected (SPEC:1583-1600). The compiler does the reverse: `kernel(SystemOperation system_op)` fails with "kernel block must not declare parameters; use kernel()" (`e_semantic.c:2102`; `t01_kernel_sysop.e`). Every example uses `kernel()`. This matches `03-language-and-toolchain.md` disagreement 1.
- **TRAP (block order).** `acl { }` and `gsm_acl { }` must come after the `kernel` block: "acl block must follow a kernel declaration" (`LPA/e/e_parser.c:1959, 1970`; `t07_acl_before_kernel.e`).
- **TRAP (one kernel).** A second `kernel` block fails. The error I got was an unhelpful one, "compiler default dynamic pool for worker 'kernel' could not be registered" (`t04_two_kernels.e`), and not the dedicated "multiple kernel declarations are not allowed" (`e_semantic.c:2096`).

### 2.3 Primitive types and sizes

From `primitive_size()` (`e_semantic.c:262-282`) and the accepted names (`:207-233`):

| Type | Bytes | Notes |
|---|---|---|
| `i8`, `u8`, `byte`, `char` | 1 | `i8` is sign-extended on read; the rest are zero-extended (SPEC:282-283) |
| `i16`, `u16`, `short` | 2 | `i16` and `short` are sign-extended (SPEC:282-283) |
| `int`, `i32`, `u32`, `float` | 4 | `int` is the working word; `*` wraps modulo 2^32 (SPEC:1119-1121) |
| `i64`, `u64`, `long`, `double` | 8 | wide maths goes through builtins (SPEC:1119-1137) |
| `local_ref`, `gsm_ref`, `ref`, `string`, `dynamic_pool_ref`, `dynamic_element_ref` | 8 | two-word handles (SPEC:1220-1229) |
| `void` | 0 | return type only |

Two more names are accepted but undocumented in the spec: `z` (8 bytes) and `Iterator` (4 bytes) (`e_semantic.c:278-280`). See Open questions.

- **TRAP (no float literals or float operators).** `float f = 1.5;` fails with "parse: expected ';'" (`t52_float_lit.e`). Binary32 values are `int` bit patterns used through builtins (SPEC:17-21, 1170-1178).

```c
int one = i32_to_f32_bits(1);
int two = f32_add_bits(one, one);
int back = f32_to_i32_bits(two);
```

VERIFIED (compiles): `t54_f32_bits.e`. f64 and f128 values are 8- or 16-byte slots in a local byte buffer, used through `f64_*_local` and `f128_*_local` (SPEC:1037-1117).

- **TRAP (other missing literals).** Character literals do not exist: `'A'` gives "lex: unexpected character" (`t26_hex_char.e`; `LPA/e/e_lexer.c:436`). Hex integer literals are documented for `map {}` values (SPEC:239).

### 2.4 Declared types (structs)

`type` is the one way to declare a structure. Fields can be written as a parameter list or as a braced field list. Named blocks follow the fields (SPEC:291-386).

```c
type Point(int x, int y) {}

type Child {
  int child_id;
  Point position;
  u8 flags;
  i16 depth;
} {
  id {
    return child_id;
  }
  validation {
    if (child_id < 0) {
      fault(1000002, "A child can not have a negative id", fault_resettable());
    }
    return child_id;
  }
  audit {
    "child_id": { "min": 0 }
  }
}

worker builder(Child msg) {
  local Child c;
  c.child_id = 7;
  c.position.x = 10;
  c.flags = 300;          // stores the low byte: 44
  c.depth = -2;           // sign-extended on read
  int v = validate(c);    // runs the validation block
  int i = id(c);          // runs the id block
  int t = typeid(Child);  // stable type id
  int s = sizeof(Child);
}
```

VERIFIED (compiles): `t05_types.e` (kernel omitted above).

- **DOC≠CODE (bare body).** The spec says a bare body "is the validator", as in `type T(int kind) { return kind; }` (SPEC:297-299, 375-378). The compiler rejects it: "type 'Hello' has a bare top-level body; wrap it in validation { }/id { }/audit { } named blocks, or leave the body empty" (`e_semantic.c:1905`; `t03_bare_type_body.e`). An empty body `{}` is fine.
- **`enum` members end in `;`, not `,`.** Members are read as `Name.MEMBER`. `int[4]` is a fixed array field.

```c
enum Colour {
  RED;
  GREEN;
  BLUE;
}
type Paint {
  Colour colour;
  int[4] mix;
} {}

worker w(Start s) {
  local Paint p;
  p.colour = Colour.GREEN;
  p.mix[2] = 5;
}
```

VERIFIED (compiles): `t06_enum.e`. With commas it fails with "expected ';' after enum member" (first attempt, `t06_struct_enum.e`). This is the style used by `LPA/e/stdlib/common/types.em:1-9`.

- **`struct` is only a name.** It parses as `struct Name;` and nothing more (`e_parser.c:1976-1985`). Use `type`.
- **Narrow fields.** `u8`/`i8`/`u16`/`i16` fields work wherever a type lives. A write keeps only the low 1 or 2 bytes (SPEC:276-289). VERIFIED (runs): `rt_semantics.e` checks `small = 300` reads back 44 and `signed16 = -2` reads back -2.
- **Field decorators for byte data.**
  - `fixed byte[N]` reserves inline bytes.
  - `fixed byte[]` is a flexible tail and must be the last field.
  - `preferred string[N]` stays ref-shaped and records a capacity hint.
  - Bare `string`, `byte[]`, `int[]` and `ref` fields are two-word references.
  - (SPEC:1386-1421.)
  - UNVERIFIED as a separate snippet. The stdlib `SystemOperation` type uses `fixed byte[] extra_data` (`LPA/e/stdlib/common/types.em:14`) and compiles as part of `examples/system_operation_kernel.e`.
- **`@attributes internal_only`** on a type stops it ever being a worker's ingress or an `at_entry` payload (SPEC:1291-1327). VERIFIED (rejected as shown): `t38_internal_only.e` gives "worker 'w' ingress type 'Scratch' is internal_only and cannot cross an IO boundary" (`e_semantic.c:2177`).
- **TRAP (ingress fields are read-only).** Writes to an ingress or other GHS object's fields are dropped (SPEC:285-286). Build a `local` copy and send that.

### 2.5 Arrays and byte spans

- **Fixed local arrays.** Only `local byte[N]` with a literal `N`, or a declared type. `local int[4] a;` fails: "local decl 'a' must be byte[N] or a declared type" (`e_semantic.c:3630`; `t11_local_int_array.e`). An `int[]` is a `byte[N]` with `N % 4 == 0` (SPEC:1376-1380).
- **Runtime-sized local arrays.** `local byte[n] buf;` where `n` is a bare, in-scope `int`. Only on `local` declarations, and expressions are not allowed (SPEC:1423-1459).
- **Span parameters.** `string`, `byte[]` and `int[]` are parameter types with an `(offset, length)` ABI. The compiler checks them at each call site. `local_ref` is the unchecked version (SPEC:1329-1384).

```c
function sum_words(int[] words, int count) => int {
  int total = 0;
  int i = 0;
  while (i < count) {
    total = total + local_load_i32(words, i * 4);
    i = i + 1;
  }
  return total;
}

function text_len(string s, int n) => int {
  return n;
}

worker w(Start msg) {
  local byte[16] words;               // fixed size, compile-time literal
  local_store_i32(words, 0, 40);
  local_store_i32(words, 4, 2);
  int total = sum_words(words, 2);

  int n = msg.count;
  if (n > 256) { n = 256; }
  local byte[n] scratch;              // runtime-sized: a bare in-scope int only
  memset(scratch, n, 0);

  int len = text_len("héllo");        // literal: storage + its byte length (6) are supplied
}
```

VERIFIED (compiles): `t08_arrays.e`.
- `local byte[n * 2]` is rejected (`t10_dyn_array_expr.e`; the parse error points at the line).
- Passing a `local byte[6]` to an `int[]` fails with "... is a 6-byte buffer, not a multiple of 4" (`e_semantic.c:6937`; `t09_int_array_misaligned.e`).
- **TRAP (auto-length).** A string literal passed where the next parameter is an `int` also fills that `int` with its byte length. This only happens while the call has fewer arguments than the callee has parameters (SPEC:1350-1355). So `text_len("héllo")` gets `n = 6`. VERIFIED (runs): `rt_semantics.e` check 107.
- **Pool slices copy, they do not alias.** `pool[start:end]` copies into local storage (BP:679-694).

### 2.6 Strings and Unicode

- E does not return strings. Text is a UTF-8 byte span `(offset, length)` (SPEC:711-724).
- Lengths are byte lengths (SPEC:834-835).
- Matching is byte-exact, so no normalisation is done (SPEC:722-724).
- Formatting is two-pass: size it, allocate caller-owned bytes, then fill with `_into` (SPEC:828-832). There is also `common/string_builder.em` with `?` placeholders (SPEC:837-855).
- **The lexer validates UTF-8.** A malformed byte in a string literal fails with "lex: invalid UTF-8 sequence at 5:18" (`e_lexer.c:82`; `t12_bad_utf8.e`).
- **TRAP (validation runs after preprocessing).** The preprocessor removes comments first, so a malformed byte inside a comment is not reported (first version of `t12_bad_utf8.e` compiled).
- **DOC≠CODE (Unicode identifiers).** The spec says the lexer "accepts UTF-8 identifier spellings" (SPEC:720-722). In practice the GCC 14 preprocessor turns `größe` into `gr\U000000f6\U000000dfe`, and the lexer then fails with "unexpected character '\'" (`t12b_utf8_ident.e`; reproduced with `printf 'int größe;' | cc -E -P -x c -`). Non-ASCII text works in string literals (`t12c_utf8_literal.e` compiles). Use ASCII identifiers.

### 2.7 Storage classes and scopes

There are four storage classes (`LPA/e/GHS_STORAGE_MODEL.md:14-47`; BP:30-56):

| Class | Lifetime | Use |
|---|---|---|
| scalar locals (`int x`) | one message (frame) | counters, plain values |
| `local` | one message (local byte arena) | typed staging objects, byte buffers |
| `static` | the whole life of the worker; zeroed once before the wait loop | worker state that must survive between messages |
| `reg` | very short | at most 4 register words, `int` or `long` only (`e_semantic.c:3551-3561`) |

Locals live in the active local frame, and block scopes follow normal stack rules. A shadowing declaration's initializer reads the outer binding (SPEC:83-101).

```c
type Tick(int amount) {}
type Counter(int total, int ticks) {}

worker counter(Tick t) {
  static Counter state;       // persists across messages (zeroed once)
  static int seen;
  static {
    seen = 100;               // runs once, before the first message
  }
  local Counter scratch;      // typed object in this message's local frame
  int step = t.amount;        // scalar frame local
  state.total = state.total + step;
  state.ticks = state.ticks + 1;
  seen = seen + 1;
  {
    int step = step * 2;      // shadows; initializer reads the OUTER step
    scratch.total = step;
  }
}
```

VERIFIED (compiles): `t13_scopes.e`.

- **TRAP (`static` only in workers).** A `static` inside a function fails with "static decl 'n' is only allowed inside a worker" (`e_semantic.c:3571`; `t14_static_in_function.e`; also `docs/ELARA_TOOLCHAIN_QUIRKS.md` C9).
- **TRAP (`reg` does not work).** `reg int fast = s.v; ... fast + 1` fails in both a worker and a function with "emit: ...: unknown identifier 'fast'" (`t50_reg.e`, `t55_reg_fn.e`). The register-word limit is checked ("reg local 'c' exceeds 4 available register words", `t51_reg_over.e`). I found no `reg int` declaration in the OS, stdlib or unit tests. Do not teach `reg` until it is fixed.
- **No heap in the language and no globals.** No `malloc`, no pointers, and no ordinary shared global state apart from GSM (BP:126-128).
  - Growable storage means a worker-owned `dynamic` pool (§2.20).
  - Cross-worker sharing means messages or GSM records (BP:58-74, 124-177).
  - Large shared objects are GHS handles in the VM's handle space (SPEC:981-992).

### 2.8 Functions

Functions are written name first, with the return type after `=>`. Every `return` must match that type (SPEC:441-453).

```c
function clamp(int v, int lo, int hi) => int {
  if (v < lo) { return lo; }
  if (v > hi) { return hi; }
  return v;
}

inline function square(int v) => int {
  return v * v;
}

// Variadic: fixed params first, then ... ; extras are packed as u32 words.
function sum_all(int base, ...) => int {
  int total = base;
  int i = 0;
  while (i < vararg_count()) {
    total = total + vararg_i32(i);
    i = i + 1;
  }
  return total;
}

worker w(Start s) {
  int a = clamp(s.v, 0, 10);
  int b = square(a);
  int c = sum_all(1, 2, 3, 4);
}
```

VERIFIED (compiles): `t15_functions.e`.

- **Variadic functions** are a compiler convention over local bytes, not an opcode. `...` must come last, and `vararg_count()` / `vararg_i32(i)` read the extras (SPEC:686-709).
- **`inline function`** is merged into the caller as a scoped block. It may not be variadic or recursive, and may not contain `EPA {}`, `local`, `static`, `reg`, dynamic pools, `foreach` or `next` (SPEC:1180-1197).
- **Rejected forms.**
  - The C-style `int twice(int v) { ... }` fails with "expected top-level declaration" (`t16_old_fn_syntax.e`; SPEC:451).
  - `=> void` with `return 5;` fails with "return type 'void' cannot return a value" (`e_semantic.c:7348`; `t18_return_mismatch.e`).
- **Recursion works in ordinary functions.** Only `inline` functions are barred from it. VERIFIED (runs): `fact(5) == 120` in `rt_semantics.e`. I found no documented depth limit; see Open questions.
- **Reference returns.** `dynamic_pool_ref`, `dynamic_element_ref`, `gsm_ref` and `ref` may be returned. `local_ref` may not, so pass a caller-owned buffer instead (SPEC:455-469).
- **TRAP (struct parameters).** A struct-typed parameter has two ABIs depending on use: field reads need a received message, and a whole copy needs a caller's `local`. Prefer scalar parameters or `inline` (SPEC:471-479; quirks ledger C15).
- **TRAP (no bare `return;` in a worker).** It fails with "return is not allowed in w body" (`t53_bare_return.e`; quirks C9). Structure the worker with `if`/`else`.

### 2.9 Control flow

`if`/`else if`/`else`, `while`, `switch` (with fall-through and `default`), `break` and `continue` all work (`e_parser.c:763-827`).

```c
int t = 0; int i = 0;
while (i < 10) { i = i + 1; if (i == 3) { continue; } t = t + i; }
switch (t) { case 0: t = 1; break; case 1: case 2: t = 2; break; default: t = -t; }
if (t > 0) { t = 0; } else if (t < -100) { t = -100; } else { t = t + 1; }
```

VERIFIED (compiles): `f5.e`, `f6.e`, `f7.e`, each inside a worker body.

- **TRAP (`for` does not compile).** `for (...)` parses (`e_parser.c:815-832`) but always fails in lowering. Every form I tried fails with "lower: stackless lower ...: control-flow stack depth mismatch at label 'E_FOR_HEAD_...'":
  - with and without a declaration in the init clause,
  - with `break` or `continue`,
  - in a worker and in a function,
  - at `-O0` and at `-O1`.
  - (`f1.e`-`f4.e`, `f8.e`, `t19_control.e`. The label comes from `LPA/e/e_emit_epa.c:14669`.)
  - No `.e`/`.em` file in `elara-os/epa`, `LPA/e/stdlib` or `LPA/unittests/tests` uses `for (`. **Use `while`.**
- **Iterating a pool.** Write `while (Type x = dynamic_next(it)) { ... }`; the parser turns it into a foreach (`e_parser.c:781-800`). UNVERIFIED as a snippet.
- **`next` is reserved** for message hand-off (§2.14).

### 2.10 Logical and bitwise operators

`&&` and `||` short-circuit as in C, with C's precedence, and give 1 or 0 as ordinary values (SPEC:29-44). `!` and unary `-` exist.

```c
#include "common/bytes.em"
worker w(Start s) {
  int a = s.v;
  int ok = a == 1 && expensive() == 1;     // RHS skipped when a != 1
  int either = a == 0 || a == 2;
  int none = !ok;
  int masked = bit_and_i32(a, 255);        // no '&' operator: use common/bytes.em
  int ored = bit_or_i32(a, 256);
  int neg = -a;
}
```

VERIFIED (compiles): `t20_logical.e`.

- **TRAP (missing operators).**
  - `&` is not a token: "lex: unexpected character '&'" (`t21_amp.e`; SPEC:46-49).
  - `<<`, `+=` and `x++` are parse errors (`t25_shift.e`, `t23_compound.e`, `t24_incr.e`). Write `x = x + 1`.
  - For bit work use `bit_and_i32`, `bit_or_i32`, `bit_xor_i32`, `bit_not_i32` and the `byte_*` variants (SPEC:103-106).
- **DOC≠CODE (`~`).** The spec says E has no `~` yet (SPEC:103), and the site says "There are no bitwise operators" (`src/content/architecture/language.ts:111`). In fact unary `~` parses as bitwise NOT (`e_parser.c:529-541`). `int x = ~s.v;` compiles (`t22_tilde.e`), and `~0 == -1` holds at run time (`rt_semantics.e` check 113). The site sentence should become "no binary bitwise operators".
- **TRAP (`&&` in `while`).** The quirks ledger says `&&` / `||` in `while` conditions used to fail with "virtual expression stack underflow" and is marked "verify, then close" (`docs/ELARA_TOOLCHAIN_QUIRKS.md` C8). I did not test it.

### 2.11 Integer division and remainder

`/` truncates toward zero, as in C. `%` is floored, as in Python, and takes the sign of the divisor. `x % 0` is 0 and does not fault. For a negative left operand, take the remainder that pairs with `/` explicitly as `a - (a / b) * b` (SPEC:61-73).

```c
int a = -7;
check(a / 2 == -3, 101);           // truncates toward zero
check(a % 2 == 1, 102);            // floored: sign of the divisor
check(-10000 % 256 == 240, 103);
check(5 % 0 == 0, 104);            // no fault
check(a - (a / 2) * 2 == -1, 105); // the remainder that pairs with /
```

VERIFIED (runs): `run/rt_semantics.e`, checks 101-105 all pass.

**TRAP (packed bytes).** A word whose top byte is 128 or more is negative, so `word / 16777216` gives the wrong byte. Mask the low bits off first (SPEC:75-81).

### 2.12 String switches and the static string map

```c
map {
  "str" => 0x100;
  "fsf" => 0x101;
}

function classify(string text) => int {
  return resolve(text);
}

function colour_code(string text) => int {
  switch (text) {
    case "red":
      return 1;
    case "blue":
      return 2;
    default:
      return 0;   // any other string lands here (full-key check)
  }
}
```

VERIFIED (compiles): `t27_string_switch.e`. VERIFIED (runs): `colour_code("blue") == 2` and `colour_code("blu") == 0` in `rt_semantics.e`.

- **The map.** One top-level `map {}` is allowed per translation unit, and `resolve(x)` calls it. Both compile to a binary decision tree over UTF-8 bits, with no new opcode (SPEC:216-262).
- **TRAP (the map only classifies).** It assumes the input is one of its keys. An unlisted or short string can come back as one of the candidates, so validate external input first (SPEC:264-268).
- **A string `switch` checks the whole key**, so unknown strings reach `default` (SPEC:270-274).
- **No mixing.** Integer and string cases cannot share one switch: "cannot mix integer and string cases in one switch" (`e_parser.c:953`; `t28_mixed_switch.e`).

### 2.13 Validation, named blocks and audit

- **Validation is explicit.** It runs only when code calls `validate(x)`. Receiving or passing a typed value does not validate it (SPEC:321-323).
- **What `validate` and `id` accept.** Locals, statics, ingress, array elements, pool elements and nested fields (SPEC:325-347).
- **Named blocks.** The recognised names are `validation`, `id` and `audit`; any other name is an error (SPEC:384-386).
- **`audit { }` is JSON**, giving each field's valid `min` and `max`. It is compiled into the executable's audit section. The compiler compares it with the readable guards in `validation`, and `e2epabin --production` refuses any gap (SPEC:388-439).

```c
type Packet(int len) {
  validation {
    if (len < 0) {
      fault(1001, "Packet.len below audited minimum", fault_resettable());
    }
    if (len > 1500) {
      fault(1002, "Packet.len exceeds audited maximum", fault_resettable());
    }
    return len;
  }
  audit {
    "len": { "min": 0, "max": 1500 }
  }
}

worker rx(Packet p) {
  int checked = validate(p);
  if (p.len == 0) {
    fault(2001, "empty packet", fault_recoverable());   // resume in place
  }
}
```

VERIFIED (compiles): `t43b_faults.e`.

- **What counts as a readable guard.** A top-level `if (field OP literal)` whose branch starts with `fault(...)` under a resettable or halt policy, or with no policy given (SPEC:418-424).
- **TRAP (bare `validate(p);`).** As a statement it fails to lower: "control-flow stack depth mismatch at label 'E_WORKER_WAIT_...'" (`t43_faults.e`). Assigning the result, `int checked = validate(p);`, compiles. This looks like the same family as quirks-ledger C2, where `memset`/`memcpy` used as statements had the same problem (now closed), but this case is not in the ledger.
- **`validate` needs a `validation` block, and `id` needs an `id` block.** There is no default `id` block (SPEC:342).

### 2.14 Kernels, identity and ACL

```c
type Order(int item, int qty) {}
type Cancel(int item) {}

kernel() {
  kernalId("shop.orders");          // spelled kernalId; hashed (FNV-1a) to a 64-bit uid
  start_worker(take_order);         // permanent
  start_worker(take_cancel, 5);     // stops after 5 messages
  int wid;
  while (wid = kernel_wait_signal()) {
  }
}

acl {
  "shop.frontend" -> take_order;    // only shop.frontend may signal take_order
  "shop.frontend" -> take_cancel;
}

gsm_acl {
  "shop.stock" -> "shop.frontend".* r;   // named shared record, read grant
}

worker take_order(Order o) {
  host_signal();
}

worker take_cancel(Cancel c) {
  host_signal();
}
```

VERIFIED (compiles, no warnings): `t29_kernel_acl.e`.

- **TRAP (the spelling is `kernalId`).** It is required, may appear once, and only in the kernel block (SPEC:1605-1622). `kernalId` is a lexer keyword (`e_lexer.c:145`). Leaving it out fails with "kernel block must declare kernalId("...");" (`e_semantic.c:2713`; `t02_no_kernalid.e`).
- **The kernel identity** is a 64-bit FNV-1a hash of the string, split into two `u32`s. A duplicate uid at load time is a hard failure (SPEC:1620-1622).
- **`acl { "remote.kernel" -> local_worker; }`** whitelists which remote kernel may send to which local worker (SPEC:1624-1642). Without one the compiler warns (`e_semantic.c:2107`).
- **`gsm_acl`** declares the named shared-memory (GSM) records the kernel owns and who may read or write them. Records are process-local by default, with `global` and `session` scopes available (SPEC:1644-1718).
- **TRAP (`kernel_wait_signal`).** Without a `kernel_wait_signal()` loop, worker 0 halts when `kernel()` returns, and any later `blocking_kernel_call` would wait for ever. The compiler warns about this (`e_semantic.c:2112`).

### 2.15 Workers and message unions

- **What a worker is.** A handler for one typed message, or a union `A|B`. The compiler generates the wait loop, and `static` locals persist between messages (`GHS_STORAGE_MODEL.md:52-70`).
- **Attributes.** `@attributes in_words:N` sizes the ingress ring at N/4 messages (BP:398-402). `signal_mail_box_size:` also exists (SPEC:1293-1295).

```c
type Ping(int seq) {}
type Pong(int seq, int echo) {}

worker handler(Ping|Pong msg) {
  if (typeof(msg) == typeid(Ping)) {
    host_signal();
  }
}
```

VERIFIED (compiles): `t30_union_worker.e`.

- **Using `typeof` on a union.** Choosing a union shape with `typeof(...)` / `typeid(...)` is described only briefly in the spec (SPEC:311-312). The unit tests mostly use `dispatch` instead (§2.18). The snippet compiles, but I did not run it; see Open questions.
- **TRAP (no refs in ingress).** A worker's ingress type cannot contain dynamic ref fields, even through nesting: "worker 'w' ingress type 'Holder' cannot contain dynamic ref fields" (`e_semantic.c:2172`; `t37_ref_ingress.e`; SPEC:1274-1278).
- **`next worker;`** hands the current message to another worker in the same kernel without copying it. `immediate` is a scheduler hint (SPEC:1916-1937).

```c
worker first(Job j) {
  if (j.v > 0) {
    immediate next second;        // hand this same message to another worker, no copy
  }
}
```

VERIFIED (compiles): `t41_next.e`.

### 2.16 `far_signal`

`far_signal` sends a typed copy to a named worker in a kernel. The payload must be a local declared-type value. The worker name is resolved at load time against the target's name map, and an unresolved name fails closed (SPEC:1826-1904).

```c
worker sample(Reading r) {
  local Reading out;                                   // payload must be a local declared-type value
  out.sensor = r.sensor;
  out.value = r.value * 10;
  far_signal("guide.sensors", store, out);             // main namespace (selector 0)
  far_signal(-1, "guide.sensors", store, out);         // this process
  if (worker_exists("guide.sensors", store)) {         // soft probe for optional targets
    int wid = resolve_worker("guide.sensors", store);
    far_signal("guide.sensors", wid, out);
  }
}
```

VERIFIED (compiles, no warnings): `t31_far_signal.e`.

- **Related forms.**
  - `far_next` forwards the worker's own message without copying it.
  - `far_signal_with_defined_size` pre-sizes the message for later recasts.
  - `far_signal_by_uid` takes a kernel id computed at run time and a worker ordinal (SPEC:1866-1914).
- **Queue full.** A send into a full queue faults after 200 ms by default. `signal_full_policy(signal_full_try)` together with `signal_last_queued()` lets a worker back off and re-queue its message with `next` (SPEC:630-673; BP:356-422).

### 2.17 Blocking signal and reply

```c
worker caller(Lookup q) {
  local Lookup req;
  req.key = q.key;
  blocking_signal("guide.blocking", lookup, req);   // caller parks until a reply
  int status = signal_reply_r0();
  int detail = signal_reply_r1();

  local Answer a;
  a.key = q.key;
  local_blocking_call(lookup_full, a);              // reply payload copied back into a
  int v = a.value;
}

worker lookup(Lookup q) {
  signal_reply(1, q.key * 2);                        // two integers, no ACL needed
}

worker lookup_full(Answer a) {
  local Answer reply;
  reply.key = a.key;
  reply.value = 42;
  return_ghs(reply);
}
```

VERIFIED (compiles): `t32_blocking.e` (types and kernel omitted above). Sources: SPEC:2148-2184; BP:179-258.

- **`signal_reply` needs no ACL entry** (BP:185).
- **DOC≠CODE (BP reply form).** BP:189-192 shows `blocking_signal("k", w, request, r0, r1);` with out-arguments. The compiler rejects it: "blocking_signal expects 3 arguments (kernel_id, worker_name, payload) or 4 arguments (process_id, kernel_id, worker_name, payload)" (`e_semantic.c:4713`; `t33_blocking_bp_form.e`). Use `signal_reply_r0()` and `signal_reply_r1()`, as in the spec.
- **`blocking_kernel_call(op)`** asks the current kernel's entry 0 to perform an operation, using a `SystemOperation` payload (SPEC:2177-2184; `LPA/e/examples/system_operation_kernel.e`, which compiles).

### 2.18 Routers

A router is a compile-time dispatch table from message type to a worker or function. It emits no runtime object (SPEC:1939-2012).

```c
router input_router {
  LoginInput => handle_login,       // function target: called with the message
  LogoutInput => logout_worker      // worker target: zero-copy handoff, like next
}

worker route_input(LoginInput|LogoutInput event) {
  if (!dispatch(input_router, event)) {
    fault(4040, "unhandled input route", fault_resettable());
  }
}

function handle_login(LoginInput event) => int {
  return event.user;
}
```

VERIFIED (compiles): `t34_router.e`.

- **Context form.** A function-only router can pass a context: `dispatch(r, event, ctx)` (SPEC:1978-2012). This is `LPA/e/examples/router_dispatch_context.e`, which compiles.
- **Tested at run time** by `LPA/unittests/tests/router_dispatch.e` (`EXPECT: host_signals 2`). I did not run it.

### 2.19 Ref handles

Four concrete 8-byte handle kinds, plus a generic `ref` (SPEC:1218-1289):

- `dynamic_pool_ref`: ownership of a dynamic pool, reference counted.
- `dynamic_element_ref<T>`: one element of a pool.
- `local_ref`: an unchecked span of local memory.
- `gsm_ref`: a snapshot of a named shared record, from `gsm_get`.
- `ref`: "any compiler-known ref", used to pass a handle through. It does not own anything.

```c
function first_byte(local_ref buf) => int {
  return local_load_u8(buf, 0);
}

function pass(ref r) => ref {
  return r;
}

worker w(Start s) {
  local byte[8] bytes;
  local_store_u8(bytes, 0, 65);
  int b = first_byte(bytes);
  local_ref view = pass(bytes);
}
```

VERIFIED (compiles): `t39_refs.e`.

- **TRAP (alias spellings).** `dyn_element_ref` and the misspelling `dynamic_elament_ref` are accepted as aliases. Use `dynamic_element_ref` (SPEC:1231-1232).

### 2.20 Dynamic pools and dynamic pool references

```c
function store(dynamic_pool_ref items, int value) => int {
  local Item item;
  int slot = dyn_alloc(items);
  item.value = value;
  items[slot] = item;
  return slot;
}

function make_item() => dynamic_element_ref<Item> {
  dynamic_pool_ref pool = default_dynamic_pool();
  int slot = dyn_alloc(pool);
  return pool[slot];
}

worker owner(Start s) {
  dynamic cache(Item, 4, 64, 8);              // declared pool: (type, min_free, max_free, grow_by)
  dynamic_pool_ref declared = dynamic_ref(cache);
  dynamic_pool_ref runtime = new_dynamic(Item); // refcounted; freed when the last ref drops
  int a = store(declared, 1);
  int b = store(runtime, 2);
  local Item copy;
  copy = runtime[b];                            // copy out of the pool
  dyn_free(runtime, b);
  dynamic_element_ref<Item> e = make_item();
}
```

VERIFIED (compiles): `t35_dynamic.e`. Sources: SPEC:1461-1579; BP:76-122.

- **TRAP (declare pools inside the worker).** A pool must be declared directly in its owning worker's body. A top-level pool fails with "global dynamic pool 'cache' is not supported; declare it directly inside the owning worker body" (`e_semantic.c:2916`; `t36_global_dynamic.e`).
- **Default pool.** Every worker and the kernel get a hidden default pool with id 0. User-declared pools start at id 1 (SPEC:1480-1497).
- **Reference counting.** Copying a tagged `dynamic_pool_ref` retains it, and overwriting or dropping one releases it. A `new_dynamic` pool is freed when its count reaches 0. Declared pools never drop below 1 (SPEC:1507-1533).
- **Sharing a pool inside one kernel.** Several workers declare the same pool name and act as accessors. Ingress queues serialise their access (BP:124-177).
- **TRAP (pool-using functions).** A function that uses a pool by name is bound to one owning worker. Calling it from another worker faults (quirks C6). Pass a `dynamic_pool_ref` instead.

### 2.21 The worker execution pool

```c
kernel() {
  kernalId("guide.pool");
  start_worker(init_assets);
  start_worker(worker_a);
  start_worker(drain_me);
  stop_worker(worker_a);           // stays loaded, not scheduled
  start_worker(worker_a);
  retire_worker_ingress(drain_me); // close to new sends, finish the queue, retire
}
gsm_acl {
  "guide.assets" -> *.* r;
}

worker init_assets(Seed s) {
  static AssetBlock block;
  static {
    block.version = 1;
    gsm_publish("guide.assets", block);   // create-only, valid in a static block
    retire_worker();                      // init-only worker leaves the pool
  }
}
```

VERIFIED (compiles): `t40_exec_pool.e`.

- **The operations** (SPEC:1720-1771):
  - `start_worker(w[, max_ingress])` emits `ENTRY_EXEC`. `max_ingress` must be a literal, and 0 means permanent.
  - `stop_worker` emits `ENTRY_HALT`.
  - `retire_worker` removes the worker permanently.
  - `retire_worker_ingress` drains the queue, then retires the worker.
- **A whole kernel** can be unloaded with `retire_kernel("id")` (SPEC:1812-1824).
- **TRAP (GSM names are compile-time).** A GSM name must be a literal or a bare identifier, and the identifier is itself the name. Naming a local or parameter is a compile error (SPEC:1781-1785).

### 2.22 Dynamic import

These builtins load an executable image held in GHS (SPEC:2086-2146):
- `dynamic_import_local*` loads it into the caller's process.
- `dynamic_import_global*` loads it into the PID 1 shared-library namespace.
- `dynamic_import_into_pid` is the privileged process-authority form for a spawned process that has not yet been activated.

```c
worker loader(LoadLib m) {
  int ok = dynamic_import_local_handle_by_uid(m.blob_idx, m.blob_gen, m.blob_size, m.alias_lo, m.alias_hi);
  if (ok == 1) {
    local Hello h;
    h.value = 1;
    far_signal_by_uid(-1, m.alias_lo, m.alias_hi, 1, h);   // worker ordinal, not name
  }
}
```

VERIFIED (compiles only): `t42_dynimport.e`. I did not run it, and building a GHS image blob was out of scope.

- **TRAP (`far_signal_by_uid` needs an ordinal).** A named worker in `far_signal_by_uid` is not mapped at load time, so pass the worker ordinal (SPEC:1912-1914).
- **Imported kernels run with privilege 0** (SPEC:518-524, 2130-2132).

### 2.23 Fault builtins

- **`fault(code, "message", policy)`.** The `code` must be a non-negative integer literal and the message a string literal. Without a policy it defaults to `fault_halt_system()` (SPEC:481-496).
- **Policies** (SPEC:500-506):
  - `fault_recoverable()`: the worker resumes in place.
  - `fault_resettable()`: the worker is rewound to its wait point and the message is abandoned; static state is kept.
  - `fault_halt_system()`: the kernel halts.
- **Handlers and history.** Per-process fault handlers exist, and so do history builtins: `fault_count()`, `fault_total()` and `fault_history(i, field)` (SPEC:587-628). `fault_count`/`fault_total` compile in `t43b_faults.e`.
- **TRAP (literal fault codes).** A fault code held in a variable is rejected: "unresolved call to 'fault' (argc=3): the builtin does not accept these arguments". I hit this in my first runtime-test draft, where the code was passed in as a parameter.

### 2.24 Preprocessor: `#define`, `#if`, `#[debug]`, generations

```c
#define FEATURE_LEVEL 2

#if FEATURE_LEVEL >= 2
function level() => int { return 2; }
#else
function level() => int { return 1; }
#endif

#[debug] function debug_only() => int { return 99; }

worker w(Start s) {
  int l = level();
#if ELARA_GENERATION >= 2
  int wide_ids = 1;
#endif
#[debug] int d = debug_only();
}
```

VERIFIED (compiles) as `t45_preproc.e` with no flags, with `-Ddebug`, and with `-Ddebug --generation 2`. `debug_only` appears 0 times in the `.epaasm` built without `-Ddebug` and once in the one built with it (`out/t45_nodebug.epaasm`, `out/t45_debug.epaasm`).

- **The preprocessor is the C one.** `-DNAME[=value]` is forwarded to `cc -E` (SPEC:737-748).
- **`#[NAME]` gates the rest of one physical line.** `#debug ...` is an alias for `#[debug] ...` (SPEC:811-826).
- **`ELARA_GENERATION` is predefined** from `--generation N` (default 1). `-DELARA_GENERATION` is refused (SPEC:758-775).
- **The native E-in-E compiler's preprocessor is a subset**, with no `#elif` and no `#if` expressions (stdlib/dev/compiler `README.md` around line 158). Code meant for both compilers should avoid them.

### 2.25 Reflection

The compiler generates reflection tables, but only for a program that calls a `reflect_*` function (SPEC:136-214; `LPA/e/e_reflect.c`).

```c
#include "common/reflect.em"
type Packet(int kind, u16 port) {
  validation {
    if (port < 1) {
      fault(3001, "Packet.port below audited minimum", fault_resettable());
    }
    return kind;
  }
  audit {
    "port": { "min": 1, "max": 65535 }
  }
}

worker w(Start s) {
  local Packet pkt;
  int t = reflect_type_find("Packet");      // index, or -1
  int f = reflect_field_find(t, "port");
  int hi = reflect_field_max(t, f);         // 65535, from the audit block
  int rc = reflect_set(pkt, t, "port", 8080);
  int v = reflect_get(pkt, t, "port");
  int count = reflect_type_count();
}
```

VERIFIED (compiles): `t46_reflect.e`. The comment "65535" restates SPEC:174-176. I did not run it.

- **Generic objects.** `reflect_new_named`, `reflect_validate` and `reflect_send` build, check and send an object whose type is chosen at run time (SPEC:186-214).
- **Not in the native compiler yet** (SPEC:184).

### 2.26 Memory size and fill

```c
type Blob(int a, int b, u8 c) {}

worker w(Start s) {
  local byte[16] scratch;
  local byte[16] copy;
  int ts = sizeof(Blob);       // compile-time byte count
  int ls = sizeof(scratch);    // 16
  int as = sizeof(int[8]);     // 32
  int ws = sizeof(u16);        // 2
  memset(scratch, ls, 0);
  memcpy(copy, 16, scratch, ls);   // copies min(dst_cap, len)
}
```

VERIFIED (compiles): `t47_memory.e`. The values in the comments come from SPEC:940-957 and `e_semantic.c:262-282`; I did not run it.

- **`sizeof`** takes one identifier or a fixed array type, and its value is known at compile time (SPEC:938-957).
- **`memset` and `memcpy`** work on local and GHS targets (SPEC:959-979). Both were broken in the past (quirks C1 and C2) and are now fixed in the C compiler.

### 2.27 Pipeline declarations (flagged for the owner)

**FLAGGED for the owner's decision.** The syntax is in the spec (SPEC:2014-2084), and I document it plainly here.

A `pipeline` lists which `(kernel, worker)` should receive which type at each stage. It only takes effect when a worker opts in with `@attributes pipeline:Name,Position`. After that, every `far_signal`/`far_next` in the file to a listed target is type-checked at compile time. It has no runtime effect.

```c
type FileReadRequest(int inode) {}
type Other(int x) {}
pipeline FileReadPipeline {
  "guide.fs": file_read_ingress => FileReadRequest,
}
kernel() { kernalId("guide.fs"); start_worker(file_read_ingress); start_worker(sender); }
acl { "guide.fs" -> file_read_ingress; }
@attributes pipeline:FileReadPipeline,0
worker file_read_ingress(FileReadRequest request) { host_signal(); }
worker sender(Other o) {
  local Other wrong;
  far_signal("guide.fs", file_read_ingress, wrong);   // rejected at compile time
}
```

VERIFIED (rejected as shown): `t48_pipeline.e` gives "semantic: pipeline 'FileReadPipeline' declares "guide.fs":file_read_ingress expects type 'FileReadRequest', but this far_signal call sends 'Other'". With the payload changed to a `FileReadRequest`, it compiles (`t48b_pipeline_ok.e`).

---

## 3. Trap list for newcomers (summary)

1. Run the compiler from the repo root, or it may pick up a stale installed stdlib (§0).
2. `for` loops do not compile. Use `while` (§2.9).
3. There is no `&`, `|`, `^`, `<<`, `+=` or `++`. Use `bit_*_i32` and `x = x + 1`. Unary `~` does work (§2.10).
4. `%` is floored and `/` truncates, so they do not pair for negative numbers (§2.11).
5. Write `kernel()` with no parameters, despite the spec. The spelling is `kernalId`. `acl`/`gsm_acl` go after the kernel. A program needs at least one worker (§2.2, §2.14).
6. A type body needs named blocks (`validation`/`id`/`audit`) or `{}`. A bare body is rejected, despite the spec (§2.4).
7. Enum members end in `;` (§2.4).
8. `static` works only in workers. `reg` is broken. Workers cannot use bare `return;` (§2.7, §2.8).
9. Local arrays are `byte[N]` or declared types only. `int[]` buffers must be a multiple of 4 bytes (§2.5).
10. A string literal also fills the next `int` parameter with its length (§2.5).
11. Identifiers must be ASCII in practice. A malformed UTF-8 byte in a comment is not caught (§2.6).
12. Validation never runs by itself. A bare `validate(x);` statement fails to lower, so assign the result (§2.13).
13. Ingress fields are read-only, and ingress types cannot carry pool refs (§2.4, §2.15).
14. Pools are declared inside their worker. There are no globals and no heap (§2.7, §2.20).
15. Fault codes must be literals (§2.23).
16. There are no float literals or operators. Floats go through bit-pattern builtins (§2.3).
17. Use `signal_reply_r0()` and `signal_reply_r1()`, not the out-argument form in E_BEST_PRACTICES (§2.17).

## 4. Corrections to existing site material

- `src/content/architecture/language.ts:111`: "There are no bitwise operators". Unary `~` exists and works (§2.10). Suggest "no binary bitwise operators".
- `language.ts:147`: "a small number currently fail" among the bundled examples. With the repo stdlib, all 9 compile (§0). The `for` gap (§2.9) and the `reg` gap (§2.7) are better examples of real limits.
- `research/architecture/03-language-and-toolchain.md` disagreement 4: most likely an include-path artefact (§0).

## 5. Snippets not verified

- Only `rt_semantics.e` was run; every other snippet is compile-only. In particular, union dispatch by `typeof`, reflection values, the blocking reply values, dynamic import and pool behaviour were not run.
- The `while (T x = dynamic_next(it))` foreach form: not compiled (UNVERIFIED).
- Type field decorators `fixed` and `preferred`: no dedicated snippet (UNVERIFIED; they appear in stdlib types that compile).
- `&&` inside `while` conditions (quirks C8): not tested.

---

## Open questions for the owner

1. **"All Elara languages are built on E."** Python has no E implementation; it is only host-side CPython clients and a planned port (§1.2). Should the guide say "Elara Script and JavaScript are built on E; Python is planned"? Is there a Python-on-EPA effort that is not in the repo?
2. **Kernel parameter.** The spec requires `kernel(SystemOperation system_op)`, and the compiler requires `kernel()`. Which is the intended direction? The guide currently teaches `kernel()`.
3. **Bare type bodies.** The spec still teaches them, and the compiler rejects them. Is updating the spec planned?
4. **`for` loops.** Should the guide say "use `while`", or is a fix close?
5. **`reg` locals** fail with "unknown identifier". Should the guide leave `reg` out entirely?
6. **`kernalId`.** Is the spelling deliberate and permanent? It affects every example. Is a `kernelId` alias planned?
7. **Unicode identifiers.** The spec promises them, but the C preprocessor mangles them. Should the guide say "ASCII identifiers only"?
8. **`~`.** It works, but the spec says it does not exist yet. Is it supported?
9. **Recursion.** It works at run time. Is there a depth limit, given the hidden VM call stack (SPEC:85-87)? Should the guide encourage or discourage recursion?
10. **`z` and `Iterator`** are accepted primitive names, of 8 and 4 bytes (`e_semantic.c:278-280`). What are they, and are they public?
11. **Union ingress.** Is `typeof(msg) == typeid(T)` the recommended way to branch on a union, or should the guide teach only `dispatch` with routers?
12. **Pipeline section.** The syntax is documented plainly in §2.27, as asked. Include it in the public guide or not?
13. **Bare `validate(x);`** fails to lower. Is this known? It is not in `docs/ELARA_TOOLCHAIN_QUIRKS.md`.
14. **Stale installed stdlib.** `/usr/local/e/include` (2026-10-14) differs from the repo stdlib. Should the guide's setup step say to run from the repo root, or to reinstall the stdlib?
15. **The guide's target compiler.** Should it target the host C compiler only? The native E compiler has preprocessor and reflection gaps.

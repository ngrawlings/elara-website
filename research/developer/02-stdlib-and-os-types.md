# Developer guide research 02 — E standard library and Elara OS types

Research notes for the public developer guide. Researched 2026-11-28 from `elara.cpp` (read-only). Citations are
`file:line`. Where a doc and the code disagree, the code wins and the doc is marked stale. Not covered on purpose:
key material, and details of authentication and account internals.

## Part 1 — The E standard library

Paths are relative to `elara.cpp/libElaraParallelAssembly/e/` unless they start with `elara-os/`. Signatures are
copied from source; where the source spreads a parameter list over several lines it is joined onto one line here.
"Internal" marks helpers that are exported (E has no visibility control) but are layout or implementation detail
that an application should not need.

### 1.0 How the stdlib is found and what "fixed time" means

- Include form: `#include "common/string.em"` etc. Installed stdlib modules live under `/usr/local/e/include`;
  the compiler searches project-local include paths first, then falls back to that directory, so a project can
  shadow a stdlib module (CURRENT_E_LANGUAGE.md:729-735). Every module is guarded by an
  `#ifndef ELARA_COMMON_*_EM` include guard (e.g. common/string.em:1-2).
- Formatting and logging are not opcodes; they are stdlib E functions (`common/egress.em`) (CURRENT_E_LANGUAGE.md:125-134).
- Since toolchain v43 no builtin does a variable amount of work in one instruction. Span checksums, span
  arithmetic, binary128 SUM/SUMPRODUCT, random fills, rect fills and blits are stdlib loops over fixed-time
  primitives with the same names, arguments and bits as the retired opcodes (CURRENT_E_LANGUAGE.md:1001-1032).
  This is why `crc32c.em`, `rng.em`, `span_f32.em` and `ghs_rect.em` exist.
- There are no hash opcodes: SHA-256/512 are plain E in `elara-os/epa/lib/crypto/` (CURRENT_E_LANGUAGE.md:1138-1146).
- Macro hygiene: every object-like `#define` is substituted across the whole include tree, so public names carry a
  module prefix (stdlib/dev/README.md:46-49). Treat this as a general rule for app code too.
- Usage in Elara OS (count of `#include` lines under `elara-os/`): bytes 149, system 140, fault_handler 87,
  string 40, exlog 31, rng 11, signals 6, hash 6, ghs_rect 6, num/f64 5, dev/ui/ui_core 3; hashmap, template,
  string_builder, pjson are not included anywhere in `elara-os/` (grep, this research).

### 1.1 common/ — core helpers

#### common/bytes.em — local byte-span primitives (include `common/bytes.em`)

Purpose: base layer for strings, binary protocols, egress frames, records. Offsets are byte offsets into the
worker/kernel local byte arena (stdlib/common/bytes.em:4-8). Two addressing styles coexist: plain `int off` into the
implicit local area, and `local_ref` + offset (newer, used by `local_bytes_copy_safe`).

| Signature | Line | Description |
|---|---|---|
| `function byte_load(int off) => int` | bytes.em:10 | Read one byte. |
| `function byte_store(int off, int value) => int` | bytes.em:25 | Write one byte. |
| `function byte_zero(int off, int len) => int` | bytes.em:43 | Zero a span. |
| `function byte_fill(int off, int len, int value) => int` | bytes.em:71 | Fill a span with a byte. |
| `inline function memset(int off, int len, int value) => int` | bytes.em:100 | Alias of `byte_fill`. |
| `inline function memcpy(int dst_off, int dst_cap, int src_off, int len) => int` | bytes.em:104 | Alias of `byte_copy`. |
| `function byte_copy(int dst_off, int dst_cap, int src_off, int len) => int` | bytes.em:108 | Copy, bounded by `dst_cap`; returns bytes written. |
| `function byte_move(int dst_off, int dst_cap, int src_off, int len) => int` | bytes.em:154 | Overlap-safe copy. |
| `function byte_compare(int left_off, int left_len, int right_off, int right_len) => int` | bytes.em:237 | Lexicographic compare. |
| `inline function byte_equal(int left_off, int left_len, int right_off, int right_len) => int` | bytes.em:326 | 1 if equal. |
| `function byte_find(int off, int len, int value) => int` | bytes.em:334 | Index of first byte == value. |
| `function byte_count(int off, int len, int value) => int` | bytes.em:373 | Count of a byte value. |
| `inline function bit_and_i32/bit_or_i32/bit_xor_i32(int left, int right) => int`, `bit_not_i32(int input)` | bytes.em:410-422 | One ALU op each. |
| `inline function word_byte0..word_byte3(int w) => int` | bytes.em:429-441 | Byte N of a word, always 0..255 (sign-safe, unlike `(w/256)%256`, bytes.em:426). |
| `function byte_and/byte_or/byte_xor(int left, int right) => int`, `byte_not(int input)` | bytes.em:445-493 | Byte-width logic. |
| `inline function byte_rol/byte_ror(int value, int count) => int` | bytes.em:508-512 | 8-bit rotates. |
| `inline function rol32/ror32/shl32/shr32(int value, int count) => int` | bytes.em:519-537 | 32-bit rotates/shifts; shift >=32 or negative gives 0 (bytes.em:528-530). |
| `inline function u32_byteswap(int value) => int` | bytes.em:551 | Endianness flip (native <-> big-endian wire). |
| `function u32_load_le(int off) => int`, `inline function u16_load_le(int off) => int`, `function u32_store_le(int off, int value) => int` | bytes.em:557-578 | Little-endian loads/stores. |
| `inline function local_bytes_copy_safe(local_ref dst, int dst_off, local_ref src, int src_off, int len) => int` | bytes.em:600 | Word-at-a-time copy between two `local_ref` buffers at any alignment. |
| `inline function xor_bytes_safe(local_ref dst, int dst_off, local_ref a, int a_off, local_ref b, int b_off, int len) => int` | bytes.em:620 | `dst = a XOR b` over a span. |

Stale comment: bytes.em:590-599 says per-byte `local_store_u8` loops corrupt adjacent bytes (read-modify-write).
bytes.em:36-39 and CURRENT_E_LANGUAGE.md:1204-1208 say `local_store_u8` became a single-byte builtin (`RLB_MOV1`)
on 2026-09-20, so that warning describes the old behaviour. `local_bytes_copy_safe` is still the faster choice.

#### common/string.em — UTF-8 string spans (include `common/string.em`; pulls in bytes.em)

Strings are UTF-8 byte spans `(offset, length)`. Functions never return strings: callers ask for the length,
allocate, then pass an output span. Formatting v1 treats `{}` as an i32 placeholder (string.em:6-11).

| Signature | Line | Description |
|---|---|---|
| `inline function unicode_copy_len(int source_off, int source_len) => int` | string.em:13 | Bytes needed to copy. |
| `function unicode_copy_into(int out_off, int out_cap, int source_off, int source_len) => int` | string.em:17 | Copy, truncated at `out_cap`; returns bytes written. |
| `inline function unicode_concat_len(int left_off, int left_len, int right_off, int right_len) => int` | string.em:63 | Bytes needed for concat. |
| `function unicode_concat_into(int out_off, int out_cap, int left_off, int left_len, int right_off, int right_len) => int` | string.em:67 | Concatenate into output. |
| `function unicode_codepoint_count(int source_off, int source_len) => int` | string.em:139 | Number of code points. |
| `function i32_decimal_len(int value) => int` | string.em:180 | Digits (+ sign) of an i32. |
| `function i32_decimal_into(int out_off, int out_cap, int value) => int` | string.em:220 | Write i32 as decimal. |
| `function local_i32_decimal_into(local_ref out, int out_off, int out_cap, int value) => int` | string.em:306 | Same, into a `local_ref` buffer. |
| `function unicode_format_len(int format_off, int format_len, ...) => int` | string.em:341 | Length of a `{}`-formatted string. |
| `function unicode_format_into(int out_off, int out_cap, int format_off, int format_len, ...) => int` | string.em:454 | Format with i32 varargs. |

Language-level note: source files are UTF-8; string literal matching is byte-exact, no normalisation
(CURRENT_E_LANGUAGE.md:720-725).

#### common/string_builder.em — append builder and `?` templates (include `common/string_builder.em`)

State is a 32-byte `StringBuilder` local (string_builder.em:20-28; offsets string_builder.em:11-18):
`type StringBuilder(int out_ref, int out_cap, int template_ref, int template_len, int template_pos, int out_pos, int status, int reserved)`.
Status bits: `string_builder_status_ok 0`, `_truncated 1`, `_missing_placeholder 2`, `_invalid_decimal_scale 4`
(string_builder.em:6-9). Writes past `out_cap` are dropped and set the truncated bit, but `out_pos` keeps counting,
so `string_builder_len` reports the length that was needed (string_builder.em:121-133).

| Signature | Line | Description |
|---|---|---|
| `inline function string_builder_begin(local_ref builder) => int` | string_builder.em:101 | Reset. |
| `inline function string_builder_len(local_ref builder) => int` / `string_builder_status(local_ref builder)` | :113 / :117 | Read length / status bits. |
| `inline function string_builder_append_byte(local_ref builder, local_ref out, int out_cap, int value) => int` | :121 | Append a byte. |
| `function string_builder_append_span(local_ref builder, local_ref out, int out_cap, local_ref src, int src_off, int src_len) => int` | :136 | Append bytes. |
| `inline function string_builder_append_string(local_ref builder, local_ref out, int out_cap, local_ref value, int value_len) => int` | :180 | Append a string. |
| `function string_builder_append_i32(local_ref builder, local_ref out, int out_cap, int value) => int` | :190 | Append decimal i32. |
| `function string_builder_append_decimal_i32(local_ref builder, local_ref out, int out_cap, int scaled_value, int frac_digits) => int` | :290 | Fixed-point decimal (e.g. 1234,2 -> "12.34"). |
| `function string_builder_decimal_i32_into(local_ref out, int out_off, int out_cap, int scaled_value, int frac_digits) => int` | :232 | Same, raw. |
| `inline function string_template_begin(local_ref builder, local_ref out, int out_cap, local_ref template_text, int template_len) => int` | :308 | Start a `?` template. |
| `function string_template_append_until_placeholder(local_ref builder) => int` | :323 | Copy text up to the next `?` (`??` is a literal `?`, string_builder.em:335-345); 1 if a placeholder was reached. |
| `inline function string_template_string(local_ref builder, local_ref value, int value_len) => int` / `string_template_i32(local_ref builder, int value)` / `string_template_decimal_i32(local_ref builder, int scaled_value, int frac_digits)` | :363 / :381 / :397 | Fill the next placeholder. |
| `inline function string_template_finish(local_ref builder) => int` | :415 | Copy the tail; returns the final length. |

Internal: `string_builder_mark` (:95), `string_builder_pow10_i32` (:198), `string_builder_decimal_i32_len` (:209).

#### common/egress.em — `fmt` and `log` (include `common/egress.em`)

Replaces the old FMT/LOG opcodes. Egress frame v1 is four words: kind, payload_off, payload_len, payload_type
(egress.em:1-17).

- `function fmt_len(int format_off, int format_len, ...) => int` (egress.em:21) — length of a `{}`-formatted string.
- `function fmt_into(int out_off, int out_cap, int format_off, int format_len, ...) => int` (egress.em:134) — format into a span.
- `function log(int payload_off, int payload_len) => int` (egress.em:337) — raw host log via `HOST_SIGNAL`
  (egress.em:338-346). This is the VM host channel, not the OS system log; Elara OS apps normally use `exlog`.

#### common/exlog.em — OS system log client (include `common/exlog.em`; pulls in hash.em)

Sends a `SystemLogAppendRequest` to the kernel `"elara.os.system_logger"` (worker 1) with `far_signal`
(exlog.em:404-408, :154). Format placeholders are `{}` for an i32 vararg (exlog.em:327-330).

| Signature | Line | Description |
|---|---|---|
| `function exlog(local_ref format, int format_len, ...) => int` | exlog.em:299 | Log a formatted line (no-op when the GSM config says disabled, exlog.em:316). |
| `function exlogt(int log_type, int level, local_ref format, int format_len, ...) => int` | exlog.em:417 | Typed, levelled variant; the level check runs before any formatting, so a filtered call is a true no-op (exlog.em:411-416). |
| `function exlog_marker(int marker_id) => int` | exlog.em:535 | Logs `"epa_marker {}"`. |
| `inline function exlog_enabled() => int` / `exlog_persistence_enabled() => int` | exlog.em:263 / :277 | Read GSM `"elara.os.exlog.config"`. |
| `inline function exlog_level_for_type(int log_type) => int` | exlog.em:232 | Reads the GSM table `"elara.os.exlog.levels"`. |

Types (all in exlog.em): `SystemLogAppendRequest(int request_id, int path_hash, int byte_count, int flags, byte[512] payload)`
(:6, byte_count 0..512 or it faults RESETTABLE :16-21); `SystemLogControlRequest(int request_id, int enabled, int persistence_enabled, int flags)` (:50);
`SystemLogConfig(int enabled, int persistence_enabled, int sequence, int flags)` (:102); `SystemLogLevelSetRequest(int log_type, int level)` (:175);
`SystemLogLevelTable(int count, int[exlog_level_table_words] entries)` (:205, max 16 entries). Log types:
`exlog_type_general 0`, `exlog_type_desktop_loading 1`; levels 0-100, default 0 (exlog.em:160-173). Default path hash is `hash_u32("/var/log/dmesg")` (:255); request id is the caller's worker id
(:259), so it is not a unique correlation id.

Stale comment: exlog.em:286-295 says "nothing in this codebase currently publishes elara.os.exlog.config". 
`elara-os/epa/diagnostics/system_logger.e:322-327` now has a control worker that publishes it on request. I did not
verify whether anything sends that request at boot. Persistence stays opt-in either way (exlog.em:294-296).

#### common/hash.em — FNV-1a 32 and 64 (include `common/hash.em`)

| Signature | Line | Description |
|---|---|---|
| `inline function hash_u32_step(int hash, int byte_value) => int` | hash.em:14 | One FNV-1a-32 step. |
| `inline function hash_u32_local_bytes(local_ref source, int source_off, int source_len) => int` | hash.em:25 | Hash local bytes. |
| `inline function hash_u32_ghs_bytes(int source_idx, int source_gen, int source_off, int source_len) => int` | hash.em:37 | Hash bytes of a GHS object. |
| `inline function hash_u32_bytes(int source_off, int source_len) => int` | hash.em:49 | Hash bytes of the implicit local area. |
| `inline function hash_path_node_empty_u32() => int` | hash.em:61 | Hash of the empty path node. |
| `function u32_mul_full(int a, int b, local_ref out_box) => int` | hash.em:109 | 32x32->64 multiply. |
| `function hash_u64_step(local_ref state_box, int byte_value) => int` | hash.em:159 | One FNV-1a-64 step (hi/lo words). |
| `function hash_u64_local_bytes(local_ref source, int source_off, int source_len, local_ref out_box) => int` | hash.em:175 | FNV-1a-64; `out_box` byte 0 = hi32, byte 4 = lo32 (hash.em:172-174). Cross-checked against host `e2epa` KERNEL_ID (hash.em:150-152). |

`hash_u32("literal")` is a compile-time builtin for string literals (CURRENT_E_LANGUAGE.md:113-116). Internal:
constant getters `hash_u32_offset_basis`, `hash_u32_prime`, `hash_u32_runtime_offset_basis`, `hash_u64_*_hi/_lo` (hash.em:6-95).
Not cryptographic.

#### common/crc32c.em — CRC-32C (include `common/crc32c.em`)

- `function crc32c_block_local(local_ref src, int off, int len, int crc) => int` (crc32c.em:19)
- `function crc32c_block_ghs(int idx, int gen, int off, int len, int crc) => int` (crc32c.em:28) — streams through a
  256-byte local chunk; `(idx, gen) = 0/0` is the current ingress object (crc32c.em:15-16).

No initial or final inversion: seed `0xFFFFFFFF` (`0 - 1`), chain spans, invert at the end (crc32c.em:12-14).

#### common/rng.em and common/random.em — randomness

- `function rng_fill(local_ref dst, int len) => int` (rng.em:17) — VM random bytes, looping the builtin
  `rng_draw_local(dst, off, len)` which draws at most 8 bytes per call (more faults) (rng.em:12-15;
  CURRENT_E_LANGUAGE.md:1026-1027). Use this for anything that needs unpredictability.
- random.em is a deterministic Park-Miller PRNG, state in [1, 2147483646] (random.em:1-8). Not for secrets.
  `inline function prng_seed(int value) => int` (:12), `prng_next(int state)` (:23), `prng_next_byte(int state)` (:34),
  `prng_next_range(int state, int limit)` (:38, returns 0 for limit <= 0). The caller keeps the state:
  `s = prng_next(s)`.

#### common/system.em and common/types.em — kernel-block memory service

`types.em` defines `enum SystemOperationType { INIT; HALT; ALLOC; FREE; DYN_INTEGRITY_CHECK; DYN_CLEAR; USER; }` (types.em:1-9)
and `type SystemOperation { SystemOperationType operation; int[4] params; dynamic_element_ref result; fixed byte[] extra_data; }`
(types.em:11-16): params[0..2] operands/results, params[3] status (types.em:13).

`function system_dispatch() => int` (system.em:48) is called from a kernel block's `kernel_wait_signal()` loop; it
reads the current payload itself via `kernel_current_payload()` and answers with `return_ghs` (system.em:19-39).
ALLOC returns the slot in params[2] and the element in `result`; FREE frees params[2]; DYN_CLEAR returns the count
cleared; DYN_INTEGRITY_CHECK walks the pool, at most 1,000,000 elements, and reports corruption in params[3]
(system.em:46, :70-121). Unknown op: params[3] = 1. DYN lifetime is explicit, with no hidden destructor
(system.em:13-17). Internal: `dyn_integrity_check_dispatch` (system.em:132). It is included by 140 OS files,
mostly for this pattern.

#### common/signals.em — queue-full policy names

`#define signal_full_fault 0`, `signal_full_try 1`, `signal_full_drop 2` (signals.em:5-9). Builtins:
`signal_full_policy(p)` returns the previous policy, `signal_last_queued()`, `signal_full_count()`, `signal_drop_count()`.
Default: a send into a full queue waits up to 200 ms, then faults the sender RESETTABLE. The setting is per worker
(CURRENT_E_LANGUAGE.md:630-648).

#### common/fault_handler.em — per-process fault handling

Requires `elara-os/epa/common/fault_protocol.em` to be included first (fault_handler.em:34-37). The VM parks any
worker that raises a RECOVERABLE or RESETTABLE fault and sends an `EpaFaultEvent` to the one registered handler
worker. The handler answers recover or terminate. With no answer, the default applies after 5 s. With no handler:
RECOVERABLE faults are auto-cleared, and a RESETTABLE fault terminates the process (fault_handler.em:4-16).

| Signature | Line | Description |
|---|---|---|
| `function fault_handler_register(int handler_wid) => int` | :42 | Sends `FaultHandlerRegistration` to `elara.os.entry`. Fire-and-forget. |
| `function fault_handler_register_timeout(int handler_wid, int decision_timeout_ms) => int` | :54 | Same with a deadline (0 = 5000 ms, cap 24 h). |
| `function fault_handler_wait_registered(int max_tries, int sleep_ms) => int` | :111 | Polls `fault_handler_registered()`. Do not call it from `kernel()` (wid 0) (:108-110). |
| `function fault_decide_recover(EpaFaultEvent event) => int` | :128 | RECOVERABLE resumes in place; RESETTABLE rewinds to the ingress wait and abandons the in-flight message. Echoes `fault_seq` (:123-127). |
| `function fault_decide_terminate(EpaFaultEvent event) => int` | :143 | Ends the whole process (`ProcessLifecycleEvent(terminated)`). |
| `function fault_history_code/policy/worker/seq/outcome/via/age_ms(int index) => int` | :65-71 | Named views of the `fault_history` builtin (last 32, newest first). |
| `function fault_repeat_count(int wid, int code) => int` | :75 | Retained faults for the same worker and code. |
| `function fault_recent_count(int wid, int window_ms) => int` | :91 | Faults within a time window. |
| `function fault_code_is_vm(int code) => int` | :159 | 1 for VM ("deep OS") codes. |

Opt-in default: `#define ELARA_DEFAULT_FAULT_HANDLER` before the include gives `worker default_fault_handler(EpaFaultEvent event)`.
It logs and recovers, and terminates once the same worker and code repeat `ELARA_FAULT_REPEAT_LIMIT` times
(default 8; 0 = never) (fault_handler.em:185-230). The app must add `acl { "elara.os.entry" -> default_fault_handler; }`
(:29). The full practice is in `docs/ELARA_OS_APP_FAULT_HANDLING.md` (:18).

#### common/reflect.em — type reflection

Including it makes the compiler generate the `reflect_*` table functions: `reflect_type_count/name/find/id/size`,
`reflect_field_count/name/find/offset/size/kind/has_range/min/max` (CURRENT_E_LANGUAGE.md:136-176;
reflect.em:15-19). Kinds `reflect_kind_other 0 / signed 1 / unsigned 2`; results `reflect_ok 0`,
`reflect_err_no_type -1 … reflect_err_unsupported -6` (reflect.em:35-45).

| Signature | Line | Description |
|---|---|---|
| `function reflect_in_range(int t, int f, int value) => int` | :59 | Value inside the field's descriptor range. |
| `function reflect_set_at(local_ref obj, int t, int f, int value) => int` / `reflect_get_at(local_ref obj, int t, int f) => int` | :69 / :88 | By field index; a set never writes out of range. |
| `function reflect_set(local_ref obj, int t, local_ref field, int field_len, int value) => int` / `reflect_get(local_ref obj, int t, local_ref field, int field_len) => int` | :110 / :119 | By field name. |
| `function reflect_nominal(int t, int f) => int` | :133 | 0 if allowed, else the field minimum. |
| `function reflect_new(int t, local_ref buf, int cap) => int` / `reflect_new_named(local_ref name, int name_len, local_ref buf, int cap) => int` | :140 / :161 | New in-range instance. |
| `function reflect_first_bad_field(int t, local_ref buf) => int` | :172 | First out-of-range field, never faults. |
| `function reflect_validate(int t, local_ref buf) => int` | :189 | Runs the type's `validation{}`; can fault. |
| `function reflect_send(int t, local_ref buf, int pid, int uid_lo, int uid_hi, int worker_ordinal) => int` | :198 | `far_signal_by_uid`; refuses out-of-range objects; pid -1 = this process. |

Internal: `reflect_le` (:48). Bounds are i32 bit patterns, so a u32 max of 4294967295 reads as -1; check the kind
(CURRENT_E_LANGUAGE.md:171-174).

#### common/hashmap.em — 256-ary trie map with typed values

Structure: an 8-level trie keyed by 8 bytes (`HashMapKey64(int b00..b07)`, each 0..255, hashmap.em:23) over two
dynamic pools: `hashmap_u64_nodes(byte[1028], 32, 128, 32)` (256 child ids + 1 value id) and
`hashmap_bytes_values(byte[64], 32, 128, 32)`. Both are declared inside `worker hashmap_dynamic_pool_owner`
(hashmap.em:140-145). Empty id is -1 (:147). A value record is 64 bytes: kind @0, type @4, flags @8, size @12,
ref @16, payload @20 (44 bytes) (:187-211). Value kinds: empty 0, inline_blob 1, blob_ref 2, map_ref 3,
typed_ref 4, authority_ref 5, generated_ref 6 (:155-179). Also `HashMapBytesHandle(int value_id)` (:6) and
`HashMap64(int root_id, int count)` (:116).

Main API:
- `function hashmap_u64_init() => int` (:583): new root.
- `function hashmap_u64_put(int root_id, local_ref key, int value_id) => int` (:675), `hashmap_u64_find(int root_id, local_ref key) => int` (:626), `hashmap_u64_contains(...)` (:649), `hashmap_u64_remove(int root_id, local_ref key) => int` (:1047): key is a `HashMapKey64` local.
- `function hashmap_u32_put(int root_id, int node_hash, int value_id) => int` (:763), `hashmap_u32_find` (:790), `hashmap_u32_contains` (:803), `hashmap_u32_remove` (:816): 4-byte key (e.g. a `hash_u32` of a path segment).
- Typed puts: `hashmap_u32_put_map/_typed_ref/_generated_ref/_inline_i32` (:829-886), `hashmap_u64_put_inline_i32/_map/_typed_ref/_blob_ref/_authority_ref/_generated_ref` (:906-1022).
- Value constructors and accessors: `hashmap_value_new_*` (:304-523), `hashmap_value_kind/type_id/flags/size/ref_id` and setters (:328-390), `hashmap_value_payload_store_i32/load_i32` (:398-406), `hashmap_value_is_map / as_map_root` (:541-553).
- Persistence: `hashmap_u64_serialized_size()`, `hashmap_u64_serialize(int root_id, int count, byte[] blob, int blob_offset)`, `hashmap_u64_restore(byte[] blob, int blob_offset)` (:1076-1114; version word 1).

Internal: `hm_u64_put8` (:710), `hashmap_u64_node_*`, `hashmap_u64_child_get/set`, `hashmap_u64_value_get/set`,
`hashmap_*_off` getters, `hashmap_bytes_*`.

Constraints: `remove` only clears the value slot and frees no nodes (:1047-1073). `put` never updates
`HashMap64.count`. Each new key can allocate up to 8 nodes of 1028 bytes. The module uses pool names declared in
another worker's body, which the language rules forbid outside the owner (CURRENT_E_LANGUAGE.md:1475-1481). No OS
code includes it. Do not present it as ready until the owner confirms it works (see open questions).

#### common/template.em — `{{ }}` text templates over hashmap

`type TemplateRenderState(...)` with 13 i32 fields (template.em:34). Status bits: truncated 1, missing_value 2,
missing_include 4, unclosed_placeholder 8, invalid_value 16, include_expanded 32, include_limit 64 (:8-15).
Syntax: `{{ name }}` substitutes a variable; `{{> key}}` or `{{include key}}` pulls an include
(template.em:254-301, :304-340). Inline string values hold at most 44 bytes (:32).

Public flow: `template_begin(local_ref state, local_ref out, int out_cap, local_ref template_text, int template_len)` (:146) →
`template_set_maps(local_ref state, int variables_root, int includes_root)` (:164) →
`template_expand_includes_until_done(local_ref state, local_ref scratch, int scratch_cap, int max_passes)` (:446) →
`template_apply_variables_current(local_ref state)` (:514). Values: `template_map_put_inline_string(int root_id, local_ref key, int key_len, local_ref value_text, int value_len)` (:376).
Read results with `template_status` (:186) and `template_len` (:190). Everything else is internal. Depends on hashmap.em,
so the hashmap caveat applies.

#### common/bitmap.em — RGBA32 bitmaps in local memory

Pixel = u32, R bits 0-7, G 8-15, B 16-23, A 24-31; offset `bitmap_off + ((y * width + x) * 4)` (bitmap.em:1-10).
`function rgba(int r, int g, int b, int a) => int` (:14); `rgba_r/g/b/a(int color)` (:46-61, shift then mask, so
correct for alpha >= 128, :50-52); `bitmap_required_bytes(int width, int height)` (:65); `bitmap_pixel_offset` (:69);
`bitmap_get_pixel(int bitmap_off, int width, int x, int y)` (:73); `bitmap_set_pixel(..., int color)` (:78);
`function bitmap_clear(int bitmap_off, int width, int height, int color) => int` (:84);
`function bitmap_fill_rect(int bitmap_off, int width, int height, int x, int y, int rect_w, int rect_h, int color) => int` (:119);
`function bitmap_blit(int dst_off, int dst_width, int dst_height, int dst_x, int dst_y, int src_off, int src_width, int src_height, int src_x, int src_y, int copy_w, int copy_h) => int` (:198);
`bitmap_blend_over_pixel(int dst_color, int src_color)` (:308), `bitmap_blend_pixel(...)` (:328).
Remember that a worker's local arena is about 64 KB (gfx3d/README.md:49-50), so a local bitmap is small. Frame
buffers live in GHS (next module).

#### common/ghs_rect.em — rect ops on GHS frame buffers (toolchain v54+)

`function ghs_fill_rect(int idx, int gen, local_ref payload) => int` (:23), `ghs_blit_glyph(int idx, int gen, local_ref payload)` (:39),
`ghs_blend_rect(local_ref payload)` (:55), `ghs_blit_rgb24_scaled(local_ref payload)` (:71). Each takes the payload
the retired whole-rect opcode took and loops the 256-pixel span builtins (`ghs_*_span`, selector
`row * 65536 + first column`). A bad rect still faults on the first span. Rects are limited to 65535 x 65535
(ghs_rect.em:12-21; CURRENT_E_LANGUAGE.md:1028-1033). Used by the OS compositor and paint paths (6 includes).

#### common/ghs_lend.em — lending GHS objects between workers of one kernel

A GHS object has one owner at a time. `ghs_give` hands it over, but the VM remembers only the last hop, so each
worker keeps its own `GhsLendTable(byte[256] records)` (16 records x 16 bytes) as a static local (ghs_lend.em:12-34, :40).
`ghs_lend_give(local_ref table, int idx, int gen, int to_worker)` (:85); `ghs_lend_received(local_ref table, local_ref handle_out)` (:98)
returns `ghs_lend_new 1` or `ghs_lend_back 2` (:37-38); `ghs_lend_return(local_ref table, int idx, int gen)` (:124)
faults for an object this worker owned before lending; `ghs_lend_release(...)` (:144) keeps it for good.
Internal: `ghs_lend_find` (:45), `ghs_lend_put` (:60).

#### common/indexed_records.em — in-worker key → record trie

Keys of 1..256 bits map to opaque byte records: a binary trie plus 64-byte payload chunks in four dynamic pools
(indexed_records.em:6-30). The caller owns `type IndexedRecordsRoot(dynamic_pool_ref<IndexedRecordRootState> roots, dynamic_pool_ref<IndexedRecordNodeState> nodes, dynamic_pool_ref<IndexedRecordHeaderState> headers, dynamic_pool_ref<IndexedRecordChunkState> chunks, int root_id)` (:186)
and must assign the four pools with `new_dynamic(...)` before init (CURRENT_E_LANGUAGE.md:892-905).

Intended API (prefer the `temporary_*` aliases, which say the table is temporary; durable data goes through the OS
service `elara.service.indexed_records`) (CURRENT_E_LANGUAGE.md:884-891; indexed_records.em:794-795):
- `indexed_records_temporary_root_init(local_ref root, int key_bits)` (:796)
- `indexed_records_temporary_insert_key(local_ref root, local_ref key, int key_len, local_ref data, int data_len)` (:800), `indexed_records_temporary_find_key(local_ref root, local_ref key, int key_len)` (:806)
- `indexed_records_temporary_insert(local_ref root, int index, local_ref data, int data_len)` (:811), `indexed_records_temporary_find(local_ref root, int index)` (:816)
- Underlying: `indexed_records_root_init` (:264), `indexed_records_insert_key` (:605), `indexed_records_insert_key_ghs(local_ref root, local_ref key, int key_len, int data_idx, int data_gen, int data_offset, int data_len)` (:644), `indexed_records_find_key` (:688), `indexed_records_contains_key` (:710), `indexed_records_insert/find/contains` by int index (:717-729), `indexed_records_root_count` (:318).
- Reading a record: `indexed_records_copy_record(local_ref root, int record_id, local_ref out, int out_cap)` (:735), `indexed_records_load_u8(local_ref root, int record_id, int byte_offset)` (:765), `indexed_records_record_size` (:460).

Internal: node, chunk and header accessors (:209-497). `indexed_records_empty_id -1`, max key bits 256 (:18-19).

`common/indexed_records_file.em` defines the durable IRDJ v1 journal: a 32-byte file header, 32-byte PUT frame
headers, 16-byte commit trailers, CRC32C. The file is the source of truth; recovery truncates a torn final frame
(indexed_records_file.em:6-36). Its functions (`indexed_records_file_header_build/validate`, `_frame_header_*`,
`_frame_trailer_*`, `indexed_records_crc32c_*`, :45-209) serve the OS service, not apps.

#### common/relational_sql.em — first relational layer

Four `IndexedRecordsRoot`s (tables, columns, rows, cells) with 128-bit keys (kind, table, row-or-column, column)
(relational_sql.em:26-38). Status codes: ok 0, not_found -2, exists -17, invalid -22, too_large -27,
type_mismatch -38 (:19-24). Column types: null 0, i32 1, text 2 (:47-49). Names at most 64 bytes, text cells at most
128 bytes (:64-65). Record types: `RelSqlTableRecord` (:116), `RelSqlColumnRecord` (:212),
`RelSqlRowRecord` (:311), `RelSqlCellRecord` (:376), `RelSqlSelectPrimaryKeyQuery` (:477).

API: `rel_sql_root_init(local_ref root)` (:555; the caller assigns pools first, :547-552);
`rel_sql_create_table(local_ref tables, local_ref table_name, int table_name_len, int flags)` (:687);
`rel_sql_find_table` (:706); `rel_sql_add_column(local_ref tables, local_ref columns, int table_id, local_ref column_name, int column_name_len, int type_kind, int flags)` (:761);
`rel_sql_insert_row(local_ref tables, local_ref rows, int table_id, int row_id, int flags)` (:841);
`rel_sql_put_cell_i32(local_ref columns, local_ref rows, local_ref cells, int table_id, int row_id, int column_id, int value)` (:923);
`rel_sql_get_cell_i32(local_ref cells, int table_id, int row_id, int column_id, int default_value)` (:968);
`rel_sql_put_cell_text(..., local_ref value, int value_len)` (:981); `rel_sql_copy_cell_text(..., local_ref out, int out_cap)` (:1034);
`rel_sql_parse_select_primary_key(local_ref tables, local_ref sql, int sql_len, local_ref out_query)` (:1166). This
parses one statement shape, `SELECT … WHERE <pk> = <int>`-style (select kind `primary_key_i32`). It is not a
general SQL engine. Internal: key builders, load/store helpers, lexer helpers (:571-1138).

#### Other common/ modules

- `common/span_f32.em` — f32 span maths on bit patterns: `span_dot_f32_local`, `span_dot_f32_ghs`,
  `span_matvec_f32_ghs`, `span_mul/add/scale/div_scalar_f32_local`, `span_nonfinite_count_f32_local`
  (span_f32.em:30-164). Element width 2 = BF16, otherwise F32. The fixed 8-lane reduction order makes results
  deterministic. There is no FMA (CURRENT_E_LANGUAGE.md:1011-1023). Internal: `span_f32_lanes_*`.
- `common/vl_identifier.em` — variable-length identifiers in the style of UTF-8 (bit 7 = continuation), packed node
  lists: `vl_identifier_node_count/offset/value`, `_append_node`, `_pack_all`, `_unpack_all`, `_increment`
  (vl_identifier.em:33-268). Growing ops take a capacity and leave the buffer unchanged when there is no room.
- `common/drop_report.em` is included by OS code (2 includes) but lives in `elara-os/epa/common/`, not the stdlib.

### 1.2 num/ — wide and floating-point numbers

E words are 32-bit; `*` wraps mod 2^32 (CURRENT_E_LANGUAGE.md:1119-1121).

- `num/wide.em` — 64/128-bit integers as little-endian word spans (u64 8 bytes, u128/i128 16 bytes). Each ALU op
  yields the worker once, so hot loops that need only the low word should use plain `*` (CURRENT_E_LANGUAGE.md:1119-1137).
  `function wide_mul_u32(int a, int b, local_ref out) => int` (wide.em:35); `wide_mul_hi_u32(int a, int b)` (:44); `wide_mul_hi_i32` (:51);
  Montgomery arithmetic for an odd modulus below 2^30: `wide_mont_ninv(int m)` (:59), `wide_mont_reduce(int lo, int hi, int m, int ninv)` (:71),
  `wide_mont_mul(int a, int b, int m, int ninv)` (:79), `wide_mont_r2(int m)` (:84), `wide_mulmod(int a, int b, int m, int ninv, int r2)` (:96);
  `wide_u64_add/sub/cmp/shl/shr/mul_full/mul` (:127-135), `wide_u128_*` (:143-151), `wide_u64_from_u32`, `wide_u128_from_u32/_from_i32` (:102-117),
  `wide_i128_cmp(local_ref a, local_ref b)` (:163). These wrap builtins `add_words`, `sub_words`, `mul_words`, `cmp_words`, `shl_words` …
- `num/f64.em` — IEEE binary64 (the Elara Sheets number type). A double is an 8-byte slot in a caller-owned local buffer
  `(local_ref m, offset)`. Builtins: `f64_bin_local(m, op, dst, a, b)`, `f64_un_local`, `f64_cmp_local`, `f64_class_local`,
  `f64_from_i32_local`, `f64_from_f32_local`, `f64_to_f32_local`, `f64_to_i32_local(m, a, mode)`, `f64_parse_local`,
  `f64_format_local(m, a, mode, digits, out, off, cap)`. The basic ops are exact IEEE. pow/atan2/hypot and the
  transcendentals have host-libm quality. Bad slots, unknown ops and digits outside 0..99 fault
  (CURRENT_E_LANGUAGE.md:1036-1067). The module adds the constants (`f64_op_add`, `f64_uop_sqrt`, `f64_class_nan`, …) and
  `function f64_set_i32(local_ref m, int dst, int v) => int` (f64.em:115), `f64_is_nan(local_ref m, int a)` (:120),
  `f64_eq` (:126), `f64_lt` (:132), `f64_copy(local_ref m, int dst, int src)` (:152), `f64_load_ghs(local_ref m, int dst, int idx, int gen, int off)` (:161),
  `f64_store_ghs(local_ref m, int src, int idx, int gen, int off)` (:168).
- `num/f128.em` — IEEE binary128 as an integer softfloat, bit-identical on every host. These are full-core opcodes:
  they fault in a slim-core-only kernel and are unavailable to Atomic Tasks (CURRENT_E_LANGUAGE.md:1070-1077).
  Wrappers: `f128_set_i32` (f128.em:117), `f128_add/sub/mul/div(local_ref m, int dst, int a, int b)` (:122-134),
  `f128_is_nan/eq/lt` (:152-164), `f128_copy` (:184), `f128_load_ghs/store_ghs` (:197/:206),
  `f128_sum_f64_local(local_ref m, int dst, int src, int count)` (:216), `f128_dot_f64_local(local_ref m, int dst, int a, int b, int count)` (:237),
  `f128_sum_f64_to_f64(local_ref m, int f64_dst, int src, int count, int tmp)` (:280), `f128_dot_f64_to_f64(...)` (:287). The last two
  accumulate in binary128 and round once to binary64.

### 1.3 pjson/ — Python-exact JSON reader

Purpose: read JSON exactly as Python 3.13 `json.load` does, with the same accepted and rejected documents and
byte-identical error text. It exists for native ports of Python tools (first user: `dev/builder/`)
(pjson/README.md:1-6). Not the general OS JSON parser. For OS config use `elara-os/epa/lib/json/json_parser.em`;
for huge documents use `lib/ljson` (comparison table, pjson/README.md:38-51).

- `function pjson_load(local_ref cfg, local_ref src, local_ref a, local_ref stk, local_ref err, local_ref res) => int` (pjson.em:746):
  json.load on a `NativeCompilerByteBuffer`.
- `function pjson_loads_flat(local_ref raw, int off, int len, local_ref src, local_ref a, local_ref stk, local_ref err, local_ref res) => int` (pjson.em:759):
  json.loads on bytes already in a flat buffer, without newline translation.
- `function pjson_parse(local_ref src, local_ref a, local_ref stk, local_ref err, local_ref res) => int` (pjson.em:602).
- Status: 0 ok (root = `local_load_i32(res, 0)`), 1 Python error text in `err`, 2 a native limit was hit
  (pjson/README.md:15-17).
- Node access: `pjson_kind/p1/p2/p3/next(local_ref a, int n)` (pjson.em:85-89), `pjson_obj_get(local_ref a, int d, local_ref key, int key_len)` (:787, last
  duplicate wins), `pjson_obj_get_bytes` (:809), `pjson_member_next_unique` (:845, first position), `pjson_member_is_first` (:826),
  `pjson_str_is(local_ref a, int k, local_ref lit, int lit_len)` (:775). Nodes are 20 bytes: kind, p1, p2, p3, next
  (pjson/README.md:66-77).
- Flat buffers (pjson_flat.em): `pjson_fa_init(local_ref f, int cap)` (:23), `pjson_fa_free` (:48), `pjson_fa_reset` (:59),
  `pjson_arena_init(local_ref a, int cap)` (pjson.em:107), plus append helpers `pjson_fa_put8/put32/lit/copy/dec` and
  `pjson_fa_from_buffer/to_buffer` (pjson_flat.em:82-271).
- Constraints: max nesting 500 (Python allows thousands); a full arena or stack gives status 2, never a truncated tree;
  floats are kept as literal + truth value (0/1/2), not converted; plan for about 48 arena bytes per document byte
  (pjson/README.md:53-60, :51).
- Internal: scanner and UTF-8 helpers (`pjson_scan_*`, `pjson_decode_*`, `pjson_hex*`, `pjson_fail`, …). `pjson_testkit.em`
  is test-only (pjson/README.md:24-26). Dependency: `dev/compiler/byte_buffer.em`.

### 1.4 gfx3d/ — deterministic 3D pipeline (summary)

Pure-E, binary32 single-rounding maths, so the VM and silicon agree bit for bit. It produces a draw list that a
rasteriser (today the Elara OS compositor) executes (gfx3d/README.md:1-5). Files: `g3_math.em` (vec3/mat4),
`g3_camera.em` (`G3Camera` orbit state, `G3View`), `g3_scene.em` (points, bounding-sphere group tree with LOD, edges),
`g3_drawlist.em` (`G3DrawList` contract, picking), `g3_pipeline.em` (cull, LOD collapse, slice, fog, sort) (README:7-13).

Key entry points: `function g3_scene_init(int idx, int gen, int point_cap, int group_cap, int edge_cap) => int` (g3_scene.em:116);
`function g3_cam_frame(local_ref cam, local_ref view) => int` (g3_camera.em:334);
`function g3_build_frame(int si, int sg, local_ref xs, local_ref view, local_ref pm, local_ref dl) => int` (g3_pipeline.em:707);
`function g3_dl_pick(local_ref dl, int px8, int py8, int min_radius8) => int` (g3_drawlist.em:234). Worked example:
gfx3d/README.md:17-45.

Rules: every value is an f32 bit pattern in an `int` (build constants with `g3_i2f` or the `g3_f_*` constants, never a
decimal literal). The draw list is 16 KB and the scratch 23 KB, against a local arena of about 64 KB that corrupts
silently on overflow. A group's points must be added consecutively (README:47-55). Design doc: `docs/GFX3D.md`.

Related: `platform/platform_common.em` defines the payloads for the platform scene-compiler kernel
`"elara.platform.scene_compiler"` (platform_common.em:1-6):
- `VkCamera(int pos_x, int pos_y, int pos_z, int yaw, int pitch, int fov, int near_z, int far_z)` (:16). Milliunits and
  millidegrees (:9-15).
- `VkObject(int object_id, int mesh_id, int material_id, int pos_x, int pos_y, int pos_z, int yaw, int scale)` (:54).
- `VkSceneCompile(int frame_id, int width, int height, int flags, cam_* x8, int obj_count, obj0..obj3 x7)` (:92), at most
  4 objects in v1 (:90-91), for worker `scene_compile`.
- `VkScenePrimitiveOps(...)` (:212): the opcode table (CAMERA_VIEW 10 … POST_PROCESS 130, listed at :396-417).
- `VkSceneCompileV2(int frame_id, int width, int height, int flags, int command_count, p0..p15 x {op, a0..a6})` (:421):
  16 primitive slots, for worker `scene_compile_full` (:391-420).
These are "game developer" types; the header says developers never touch the wire format (:1-3).

### 1.5 nn/ — Elara neural-network stack (summary)

A fork of the Phi-3 decoder architecture that runs entirely in E. Model translation, validation, planning and
runtime orchestration are E; Python is limited to fixtures and parity oracles (nn/README.md:1-31). It still accepts
the upstream `phi3` / `Phi3ForCausalLM` identifiers as compatibility aliases (README:9-15). Public surface is `nn/*.em`
(README:39-73):
- vocabulary: `nn/types.em`, `status.em`, `dtype.em`, `tensor.em`, `storage.em`;
- graph: `nn/graph.em` (`NnGraph`, `NnNode`, `NnExecutionPlanStep`, …);
- file format: `nn/model_format.em` (format 0.1.0, `NnModelHeader`, `NnSectionRef`, `NnTensorDirectoryEntry`);
- topology: `nn/transformer.em` (`NnTransformerConfig`, `NnTransformerLayerSpec`);
- heavy compute: `nn/at_descriptor.em` (`nn_at_*` Atomic-Task descriptors) and the `elara_*_executor.em` family;
- import: `hf_config.em`, `hf_weights.em`, `hf_elara.em`, `hf_translate.em`, `safetensors.em`;
- load and bind: `model_loader.em` (e.g. `function nn_model_local_status(local_ref model, int model_size) => int`, model_loader.em:80),
  `parameter_table.em`, `runtime_*_table.em`;
- tokenizer: `tokenizer.em` with the `assets/tokenisers/` data (`byte-ble`, `sp_fb_byte`: tokenizer.json, vocab/merges tables);
- coprocessor: `NnEuciAtLaunchDescriptor` in `nn/runtime.em`, a 48-byte record (README:105-113).
Atomic Tasks are CPU-thread backed unless an accelerator plugin preserves the same descriptor ABI (README:85-92).
Checkpoint licence terms remain the user's responsibility (README:36-37). Most functions are `nn_*_status` /
`_store` validators. For a developer guide, treat nn/ as an advanced or preview area.

### 1.6 dev/ — developer framework and native toolchain (summary)

- `dev/ui/` is the form runtime that GUI apps run on: `catalog.json` (widget catalog), generated `ui_catalog.em`,
  `ui_core.em`, `ui_layout.em`, `ui_colour*.em` (dev/README.md:12-21). It is platform-independent. Elara OS binds it
  through `elara-os/epa/lib/ui/ui_runtime.em` (README:8-11). Handlers are not callbacks: the app's state worker
  branches on the returned event id (README:41-44). Key signatures (ui_core.em):
  `function ui_key(int ui_idx, int ui_gen, int keyval) => int` (:1393), `inline function ui_pointer_activate(int ui_idx, int ui_gen, int wid, int local_x) => int` (:1462),
  `ui_event_widget(int ui_idx, int ui_gen)` (:664), `ui_set_text(int ui_idx, int ui_gen, int wid, local_ref text, int text_len)` (:365),
  `ui_set_text_i32` (:416), `ui_copy_text` (:499), `ui_value` / `ui_set_value` (:531/:539), `ui_checked` (:561),
  `ui_set_enabled/visible/error(int ui_idx, int ui_gen, int wid, int on)` (:569-577), `ui_set_focus` (:623),
  `ui_is_dirty` (:1516), `ui_frame_sent` (:1521). Runtime reflow and form load/save are "next" (README:79-87).
- `dev/compiler/`, `dev/assembler/`, `dev/bundle/`, `dev/builder/`, `dev/cli/` are the native E port of the toolchain
  (e2epa, e2epabin, epa_builder.py). The host C compiler stays authoritative, and parity means byte-identical output
  (dev/compiler/README.md:1-25). These are tool internals, not an app API.

## Part 2 — Elara OS types

Paths below are relative to `/home/nyhl/workspace/elara.cpp/elara-os/` unless they start with `stdlib/` (=
`libElaraParallelAssembly/e/stdlib/`) or `CURRENT_E_LANGUAGE.md` (= `libElaraParallelAssembly/e/CURRENT_E_LANGUAGE.md`).
Field lists are copied from the `type X(...)` declarations; each type also has a `validation {}` block (faults
resettable on out-of-range fields) and an `audit {}` range table that are not reproduced here. Where a doc and the
code disagree, the code is treated as correct and the difference is listed in "Stale docs" at the end.

### 2.0 The execution model an app sees

- No syscalls. An executable's `kernel()` sets a `kernalId(...)`, starts workers, then loops
  `kernel_wait_signal()` / `system_dispatch()`. Everything else is a typed message sent with `far_signal` to an OS
  authority, plus a typed reply that arrives later at one of the app's workers (APPLICATION_TYPES.md:14-41).
- Addressing: `far_signal("<kernel id>", <worker id>, msg)` for system kernels, or `far_signal(pid, 0, worker, msg)`
  for a process. Worker ids are numbers because separately built apps cannot name another kernel's worker; they
  follow the order the target kernel declares/starts its workers (epa/io/stream/network/tcp_protocol.em:16-24,
  epa/registry/process/process_protocol.em:12-14).
- `acl { "<kernel>" -> worker; "*" -> worker; }` decides who may enter a worker. An ACL or Router is not
  authentication: still validate request ids, magic, source, lengths and ownership (APPLICATION_TYPES.md:30-33,
  APPLICATION_INGRESS_TYPES.md:50-63).
- Router pattern: a public "front door" worker whose parameter is a union of accepted types does
  `dispatch(router, event)` to a private state worker that owns `static` state. Authenticate the producer
  (`ingress_source_process_id()`) in the front door, because the private worker sees its own process as sender
  after dispatch (APPLICATION_INGRESS_TYPES.md:13-63). Adding a type to an app's ingress union requires a row in
  APPLICATION_INGRESS_TYPES.md; the build checks it (APPLICATION_INGRESS_TYPES.md:6-11, 859-873).
- End a short-lived process with `ProcessTerminateRequest`, not by going quiet (APPLICATION_TYPES.md:39-40).
- No silent drops: a worker that does not act on a message replies with an error if the message has a reply route,
  and reports `os_drop(reason, "text")` (a recoverable fault). Include `epa/common/drop_report.em`
  (epa/common/drop_report.em:1-50). Reasons: `os_drop_unknown_message` 74000001 ... `os_drop_unsupported`
  74000011 (epa/common/drop_report.em:35-47).

Main OS kernel ids (from `kernalId(...)` calls): `elara.os.process` (epa/registry/process/process_authority.e:167),
`elara.os.filesystem` (epa/io/filesystem/filesystem_authority.e:1202), `elara.os.user`
(epa/registry/user/user_authority.e:758), `elara.os.shell` (epa/app/shell/entry.e:1218), `elara.os.tcp`
(epa/io/stream/network/tcp_authority.e:192), `elara.os.udp` (epa/io/stream/network/udp_authority.e:23),
`elara.os.dns` (epa/io/stream/network/dns_authority.e:247), `elara.os.io_chipset.timer`
(epa/io/chipset/io_chipset_authority.e:24), `elara.os.system_logger` (epa/diagnostics/system_logger.e:118),
`elara.service.service_manager` (epa/app/service/service_manager/entry.e:529).

Common app includes (counted across `epa/app/*/entry.e` and `epa/app/cli/*/entry.e`): `common/system.em`,
`common/fault_handler.em`, `epa/common/fault_protocol.em`, `process_protocol.em`, `command_protocol.em`,
`drop_report.em`, `common/bytes.em`, `common/string.em`, `shell_input_protocol.em`, `file_io_protocol.em`,
`widget_protocol.em`, `io_chipset_protocol.em`.

### 2.1 Request-ID and reply-route correlation rules

1. Every request carries a `request_id` chosen by the caller; the reply echoes it. Most result types' `validation`
   returns `request_id` as "the key a receiver matches against its own requests"
   (epa/io/chipset/io_chipset_protocol.em:510-520). Match the id (and, where present, opcode/magic) before changing
   state; ignore and `os_drop` replies with an unknown id.
2. There are three reply-routing styles:
   - **Explicit route fields** (`reply_pid`, `reply_worker`): ProcessQuery/Kill, Service*, UserLookup, Dns, Tcp*
     (named `listen_reply_*`, `send_reply_*`, `close_reply_*`, `unlisten_reply_*`), IndexedRecords*, ShellAppClose,
     CommandStartRequest (`stdout_pid/stdout_worker`, ...). DNS replies only when both are positive
     (epa/io/stream/network/dns_protocol.em:41-48).
   - **Implicit "sending worker"**: `ProcessPathLaunchRequest` and `ProcessKeyLaunchRequest` reply with a
     `ProcessPathLaunchResult` to the worker that sent them (epa/registry/process/process_protocol.em:100-101
     for path launch, :160-175 for key launch).
   - **File I/O session id**: the `session_id` field encodes where the reply goes. For an app it is
     `100000000 + pid * 64 + worker_ordinal` (`file_io_session_app_pid_worker`,
     epa/io/filesystem/file_io_protocol.em:721-755). The filesystem replaces a session that is not the caller's own
     with the caller's own (`file_io_session_for_caller`, epa/io/filesystem/file_io_protocol.em:815-828), so a
     process cannot redirect replies to another process. `posix_current_session` derives it from the current
     process and worker (epa/io/filesystem/file_io_protocol.em:843).
3. Commands must preserve the start request's `request_id` on every `CommandStdoutEvent` and on the single
   `CommandExitEvent` (APPLICATION_TYPES.md:375-376).
4. Timers: the request's `request_id`, `arg0` and `arg1` come back in `IoChipsetTimerEvent`, so a requester tells
   its timers apart (epa/io/chipset/io_chipset_protocol.em:388-398). The assistant app arms a fresh one-shot timer
   id per question so a stale timer cannot end a newer one (epa/app/assistant/entry.e:336-353).
5. Use a private request-id range per subsystem. `lib/fs/app_file.em` reserves 1024 ids from a base and ignores
   any reply with a different id, so a stale reply cannot advance its state machine
   (epa/lib/fs/app_file.em:244-257).
6. Interim replies exist: a `file_io_status_not_ready` file reply is interim and a later reply follows
   (epa/lib/fs/app_file.em:27); indexed-records `not_ready` means retry after journal replay (INDEXED_RECORDS.md:76-78).
7. System kernels (pid 0) get session 0, so their file replies are routed by fixed request ids instead
   (epa/io/filesystem/file_io_protocol.em:962-975). Apps should not reuse those fixed ids (e.g. 60001-60004, 91001-91021,
   7357300+; epa/io/filesystem/file_io_protocol.em:976-1083).
8. Union field-name pitfall: in a worker whose parameter is a union, the compiler resolves a field by name across
   all member types, so the TCP types deliberately use distinct field names (`send_request_id`,
   `close_request_id`, ...) (epa/io/stream/network/tcp_protocol.em:1463-1479). Apps reading unions often use
   `current_payload_load_i32(offset)` after `typeof(event) == typeid(T)` instead (APPLICATION_TYPES.md:250-262).

### 2.2 Process authority — `epa/registry/process/process_protocol.em`, kernel `elara.os.process`

Worker ids (process_protocol.em:16-25, 1410-1416): path launch `1` (`process_path_launch_default_worker`),
authority `2` (`process_authority_default_worker`), sudo path launch `3` (only `elara.bin.sudo`/`elara.app.gsudo`
may enter, epa/registry/process/process_authority.e:197-198), kill `4`, key launch `5`, context change `6`,
path-launch-as `7`, launch token `8`. Worker-to-type mapping in code: epa/registry/process/process_authority.e:232,
294, 2610, 2673, 2700, 2754, 2825, 3034.

| Type (file:line) | Fields | Sent to | Reply |
|---|---|---|---|
| `ProcessPathLaunchRequest` (:103) | `int request_id, int requested_pid, int mount_id, int flags, int path_len, byte[120] path` | worker 1 | `ProcessPathLaunchResult` to the sending worker |
| `ProcessKeyLaunchRequest` (:176) | `int request_id, int requested_pid, int mount_id, int flags, int key_len, byte[64] key` | worker 5 | `ProcessPathLaunchResult` to the sending worker. Key = name registered with `register app <key>`, resolved via launch index `app.<key>` -> manifest -> `<home>/<main>` (:160-176) |
| `ProcessPathLaunchResult` (:339) | `int request_id, int requested_pid, int spawned_pid, int status, int path_hash, int image_size` | — | statuses `process_path_launch_status_ok 0` ... `_unsigned_refused (0 - 31)` (:2001-2034) |
| `ProcessQueryRequest` (:805) | `int request_id, int opcode, int arg0, int arg1, int reply_pid, int reply_worker` | worker 2 | `ProcessQueryResult` |
| `ProcessQueryResult` (:873) | `int request_id, int opcode, int status, int count, int pid, int owner_uid, int path_hash, int path_len, byte[120] path` | — | opcodes `count 1`, `record_at 2`, `self 3` (answered only for and to the sender), `pid 4` (:2147-2160); status ok/not_found (:2174-2176) |
| `ProcessKillRequest` (:966) | `int request_id, int pid, int flags, int reply_pid, int reply_worker` | worker 4 | `ProcessKillResult` |
| `ProcessKillResult` (:1082) | `int request_id, int pid, int status, int was_running` | — | `ok 0`, `not_found -1`, `permission_denied -2` (:2180-2184) |
| `ProcessTerminateRequest` (:1650) | `int request_id, int pid, int flags` | worker 2 | none (the process ends) |
| `ProcessLaunchRequest` (:27) | `int request_id, int app_id, int requested_pid, int mount_id, int flags, int session_pid` | worker 2 | built-in apps by id only; installed apps use path/key launch (:11-14) |

Notes:
- `requested_pid` 0 means allocate a dynamic PID (PROCESS_MANAGEMENT.md:189-196). Dynamic PIDs start at 4000;
  2000..3999 are reserved for hypervised machine groups (PROCESS_MANAGEMENT.md:156-161).
- Launch flags: `process_launch_flag_hvpriv 2`, `_hvgroup 4` (root only), `_gsm_new_session 16`,
  `_gsm_join_session 32` (process_protocol.em:2248-2258).
- GUI apps are launched by key, never by a derived path; do not add app-name or app-path cases to the process
  authority, process protocol or shell (PROCESS_MANAGEMENT.md:206-218; APPLICATION_TYPES.md:69-70).
- Path launch inherits the caller's owner and session (PROCESS_MANAGEMENT.md:198-203). Root launch is limited to the
  `sudo`/`gsudo` front ends (PROCESS_MANAGEMENT.md:220-226).
- Internal/privileged types an app does not send: `ProcessPathLaunchInternalRequest` (:244), `ProcessLoadState`
  (:410), `ProcessRecord` (:659), `ProcessKillInternalRequest` (:1020), `ProcessAuthRequest/Result` (:1136, :1252),
  `ProcessContextChangeRequest` (:1698), `ProcessLaunchToken*` (:1787-1858), `ProcessPathLaunchAsRequest` (:1893).
- Real callers: kill via `process_kill_request_default_worker` (epa/app/service/sshd/entry.e:1190), path launch via
  `process_path_launch_default_worker` (epa/app/ide/ide_build.em:242).

### 2.3 Filesystem — `epa/io/filesystem/file_io_protocol.em`, kernel `elara.os.filesystem`

Files are named by a 32-bit FNV-1a path hash plus (for open) the inline path; handles are filesystem-assigned
(file_io_protocol.em:7-18). Mount `1` is the root (`posix_default_mount`, :853). Paths are at most 120 bytes;
directory-entry names at most 64.

Worker ids (:578-587): POSIX helpers `filesystem_posix_open 1`, `_read 2`, `_write 3`, `_close 4`; lower-level
`file_io_open 6`, `file_io_read 7`, `file_io_close 8`, `file_io_write 9`, `file_io_truncate 10`. Directory ops
(mkdir, create, unlink, rename, rmdir, link, xattr, metadata) have their own workers in start order
(epa/io/filesystem/filesystem_authority.e:1203-1241, 5343-6024); callers address them by worker name, e.g.
`far_signal("elara.os.filesystem", file_io_create_ingress, rq)` (epa/lib/fs/app_file.em:432).

| Type (file:line) | Fields | Notes |
|---|---|---|
| `FileIoRequest` (:20) | `int opcode, int request_id, int session_id, int mount_id, int path_hash, int handle_id, int offset, int byte_count, int flags` | read/close/other handle ops; opcode 0 is invalid (:15-18) |
| `FileIoOpenRequest` (:123) | `int opcode, int request_id, int session_id, int mount_id, int path_hash, int handle_id, int offset, int byte_count, int flags, int path_len, byte[120] path, int credential_valid, int credential_uid, int credential_group_member` | to `file_io_open` (6); path starts at byte 40 |
| `FilePosixPathRequest` (:258) | `int request_id, int mount_id, int flags, int mode, int path_len, byte[120] path, int session_id, int reply_worker` | to POSIX open (1) |
| `FileIoWriteRequest` (:1398) | `int opcode, int request_id, int session_id, int mount_id, int path_hash, int handle_id, int offset, int byte_count, int flags, fixed byte[] payload` | chunk max 4096 (:1397); flags `append 1`, `use_cursor 2` (:2468-2470) |
| `FileIoTruncateRequest` (:1479) | `int opcode, int request_id, int session_id, int mount_id, int path_hash, int handle_id, int target_size, int flags` | |
| `FileIoCreateRequest` (:1671) | `int opcode, int request_id, int session_id, int mount_id, int parent_path_hash, int new_path_hash, int mode, int name_len, byte[64] name` | regular file in a resolved parent |
| `FileIoMkdirRequest` (:2400) | `int opcode, int request_id, int session_id, int mount_id, int parent_path_hash, int new_path_hash, int name_len, byte[64] name` | |
| `FileIoUnlinkRequest` (:1583), `FileIoRmdirRequest` (:1850) | `int opcode, int request_id, int session_id, int mount_id, int parent_path_hash, int path_hash, int name_len, byte[64] name` | |
| `FileIoRenameRequest` (:2008) | `int opcode, int request_id, int session_id, int mount_id, int parent_path_hash, int new_parent_path_hash, int old_path_hash, int new_path_hash, int old_name_len, byte[64] old_name, int new_name_len, byte[64] new_name` | same-dir rename: new parent = parent (:1999) |
| `FileIoLinkRequest` (:1918) | `int opcode, int request_id, int session_id, int mount_id, int parent_path_hash, int target_path_hash, int new_path_hash, int name_len, byte[64] name` | |
| `FileIoMetadataChangeRequest` (:1761) | `int opcode, int request_id, int session_id, int mount_id, int path_hash, int change_mask, int mode, int uid, int gid` | chmod/chown |
| `FileIoXattrList/Get/SetRequest`, `FileIoAclGetRequest` (:2110, :2161, :2290, :2228) | see source | extended attributes / POSIX ACL read |
| **`FileIoResponse`** (:350) | `int opcode, int request_id, int status, int handle_id, int byte_count, int arg0, int arg1, int arg2, int inode_number, int file_type, int uid, int gid, int mode, int link_count, int mtime, int path_hash, int block_count_512` | status + metadata reply for open/close/write/etc. |
| **`FileIoDataResponse`** (:1134) | `int opcode, int request_id, int handle_id, int status, int byte_count, int[file_io_data_response_payload_words] data` | 512 bytes (128 words) per reply (:1126-1127) |
| **`FileIoLargeDataResponse`** (:1261) | `int opcode, int request_id, int handle_id, int status, int byte_count, int[file_io_large_data_response_payload_words] data` | 64 KiB per reply (:1128-1129) |

Opcodes: `open 1, read 2, close 3, write 4, mkdir 7, xattr_get 8, xattr_set 9, xattr_list 10, unlink 11, rename 12,
rmdir 13, acl_get 14, chmod 16, chown 17, create 18` (:570-574, :1551-1669). Statuses: `ok 0, not_found -2,
io_error -5, permission_denied -13, exists -17, bad_handle -81, not_ready -115, shutdown -116` (:576-599, :1124).
Open flags: `read 1, write 2, metadata 4` (:601-608).

Request/reply pairing:
- open (FileIoOpenRequest / FilePosixPathRequest) -> `FileIoResponse` with `handle_id`, size in `byte_count`, inode
  metadata.
- read (FileIoRequest opcode 2) -> `FileIoDataResponse` (or `FileIoLargeDataResponse` for bulk app-session reads).
- write / truncate / create / mkdir / unlink / rename / close -> `FileIoResponse` with `status`.
- Worked example: `cat` opens with `FileIoOpenRequest` to `file_io_open_ingress`, then reads and closes with
  `FileIoRequest`, matching replies by fixed request ids (epa/app/cli/cat/entry.e:143-182, 296-376).

POSIX-style helpers (send only; replies arrive later) (:830-958):
```e
function posix_open_packed8(int request_id, int mount_id, int flags, int mode, int path_len,
  int path0, int path1, int path2, int path3, int path4, int path5, int path6, int path7) => int   // :855
inline function posix_open_read_packed8(int request_id, int mount_id, int path_len, int path0, ..., int path7) => int
function posix_read(int request_id, int mount_id, int path_hash, int handle_id, int offset, int byte_count) => int  // :921
function posix_close(int request_id, int mount_id, int path_hash, int handle_id) => int  // :945
```
`posix_o_rdonly`, `posix_o_wronly`, `posix_o_rdwr`, `posix_mode_0644` are `#define`s (:845-851). Paths longer than
32 bytes need `FilePosixPathRequest` directly (:830-840).

**App file library** `epa/lib/fs/app_file.em` (recommended for editors/apps): a worker-side state machine for
whole-file save / append / load / mkdir / rm over the protocol above (:7-30). The app allocates an `af_bytes` (196,
:118) GHS block, calls `af_init(fi, fg, session, rq_base)` (:157), sets a path (`af_set_path`, :201; absolute,
max 120 bytes, parent must exist), starts `af_save_begin` (:467), `af_append_begin` (:484), `af_save_new_begin`
(:502), `af_mkdir_begin` (:508), `af_rm_begin` (:521) or `af_load_begin(fi, fg, max)` (:563), and feeds every
`FileIoResponse` to `af_on_response` (:592) and every data response to `af_on_data` (:770). They return
`af_r_none 0 / af_r_busy 1 / af_r_done 2 / af_r_failed 3` (:90-93). One operation per block at a time.

Internal (filesystem <-> ext4 driver, boot): everything in `epa/io/filesystem/filesystem_protocol.em` (`Ext4*`,
`FileNodeInfo`, `FirmwareBoot*`, `KernelFileChunk`, shutdown types) and `BootKernelDataResponse` (:1322).

### 2.4 UI: shell, widgets, input, windows

Include `epa/app/shell/shell_input_protocol.em` and `epa/io/frame/widget/widget_protocol.em`. All app UI messages go
to the session shell at `shell_os_message_dispatch_worker_id` (11) (shell_input_protocol.em:1813); find the shell
with `shell_route_target_pid()` (shell_input_protocol.em:1714-1722). The shell routes paint/widget/input events
only to the worker the app registered, never by app name or id (epa/app/shell/entry.e:425-451).

Flow: app -> `ShellAppRouteRegistration` once; shell -> `ShellAppPaintRequest`; app -> `WidgetFrameBegin`, N x
`WidgetNode`, `WidgetFrameCommit`; window manager (via shell) -> `AppWidgetActivated`, `AppWidgetMoved`,
`AppWindowAction`, `AppWindowResized`, optionally `ShellInputEvent` (APPLICATION_TYPES.md:46-65).

| Type (file:line) | Fields | Direction / notes |
|---|---|---|
| `ShellAppRouteRegistration` (shell_input_protocol.em:1302) | `int pid, int app_id, int surface_id, int worker_ordinal, int window_x, int window_y, int window_width, int window_height, int flags` | app -> shell, once after start. Flags: `raw_input 2048`, `no_taskbar 4096` (:2210-2213). Raw `ShellInputEvent` goes only to apps with `raw_input` (entry.e:430-435) |
| `ShellAppPaintRequest` (:1655) | `int pid, int app_id, int surface_id, int frame_id, int flags` | shell -> app; `shell_app_paint_flag_display_mode_commit 4096` (:1697) |
| `WidgetFrameBegin` (widget_protocol.em:306) | `int app_id, int surface_id, int frame_id, int root_widget_id, int width, int height, int focused_widget_id, int flags, int bg_alpha` | app -> shell. `bg_alpha` honoured only with `widget_frame_flag_alpha_explicit 2048` (:282-305, :1938). Flags: `fullscreen 1, activate 2, compact_menu 256, system_bar 1024, shaped 4096` (:1902-1945) |
| `WidgetNode` (:390) | `int app_id, int surface_id, int frame_id, int widget_id, int parent_widget_id, int kind, int x, int y, int width, int height, int style, int state, int text_id, int value_len, int value_ic0, int value_ic1, int value_ic2, int value_ic3, int flags, int value_ic4, int value_ic5, int value_ic6, int value_ic7` | text value up to 32 UTF-8 bytes, little-endian, 4 per word (`widget_value_max_bytes 32`, :365-389) |
| `WidgetFrameCommit` (:528) | `int app_id, int surface_id, int frame_id, int node_count, int flags` | closes the frame |
| `WidgetWindowStylesheet` (:579) | `int app_id, int surface_id, int revision, int css_len, byte[1024] css` | app -> shell, scoped CSS for own window only (APPLICATION_TYPES.md:66-70) |
| `WidgetCompactMenuBegin` (:664) / `WidgetCompactMenuItem` (:754) | see source (title/label packed in 8 words) | compact menus; click returns as `WindowManagerCompactMenuItemActivated` (:1464) |
| `WidgetTextGrid` (:1713) | `int rows, int cols, int flags, int reserved, byte[4096] text, byte[4096] style, byte[8192] text_hi` | terminal-style grid |
| `AppWidgetActivated` (:174) | `int source_pid, int app_id, int window_id, int widget_id, int kind, int value0, int value1` | WM -> app; value0/1 are widget-relative click coords (:155-168) |
| `AppWidgetMoved` (:233) | `int source_pid, int app_id, int window_id, int widget_id, int x, int y` | after a drag release (desktop icons) |
| `AppWindowAction` (shell_input_protocol.em:1050) | `int source_pid, int app_id, int window_id, int action, int is_main` | close 1 / minimize 2 / maximize 3 (:1041-1048); default handling `app_window_default_action(int app_id, int window_id, int action, int is_main) => int` (:1748) |
| `AppWindowResized` (:1117) | `int source_pid, int app_id, int window_id, int width, int height` | re-lay out on receipt |
| `ShellAppWindowClosed` (:1159) | `int pid, int app_id, int window_id` | app -> shell; `window_id == pid` closes the main window and ends the app (:1724-1760) |
| `ShellInputEvent` (:77) | `int opcode, int arg0, int arg1, int arg2, int target_pid, int target_app_id, int target_child_id` | opcodes key_down 1, key_up 2, login_ready 3, pointer_click 4, right_click 5, move 6, start_menu_toggle 7, middle_click 8, wheel 9, double_click 10 (:20-58) |
| `ShellKeyboardSubscription` (:153) / `ShellKeyboardEventCopy` (:199) | `int pid, int app_id, int worker_ordinal, int flags` / `int opcode, int arg0, int arg1, int arg2, int active_app_id, int flags` | copy of keyboard events to a subscriber |
| `ShellAppKeyLaunchRequest` (:1587) | `int pid, int force_new, int key_len, int key_w0, int key_w1, int key_w2, int key_w3` | ask shell to launch an app by key |
| `ShellAppCloseRequest` (:1213) -> `ShellAppCloseResult` (:1265) | `int request_id, int pid, int flags, int reply_pid, int reply_worker, int requester_pid` -> `int request_id, int pid, int status` | |

Widget kinds `widget_kind_panel 1` ... `widget_kind_ir3d 36` (widget_protocol.em:1541-1709); semantic styles
`widget_style_*` (e.g. `primary_button 11`, `window_label 27`, :2009-2064) so the active theme supplies colours.

**Form runtime** (preferred over hand-built frames): forms in `*.form.json` generate `<name>.form.em`; the
code-behind calls `ui_handle_event(int ui_idx, int ui_gen, int event_type) => int`
(epa/lib/ui/ui_runtime.em:55), `ui_paint(int ui_idx, int ui_gen) => int` (:641),
`ui_paint_if_dirty(int ui_idx, int ui_gen) => int` (:696), and core accessors in
stdlib/dev/ui/ui_core.em, e.g. `ui_set_text(int ui_idx, int ui_gen, int wid, local_ref text, int text_len) => int`
(:365), `ui_text_len` (:448), `ui_value` / `ui_set_value` (:531, :539), `ui_checked` / `ui_set_checked`
(:561, :565), `ui_set_enabled` / `ui_set_visible` / `ui_set_error` (:569-577), `ui_focus` / `ui_set_focus`
(:609, :623), `ui_event_widget` (:664). Pattern and generated symbols: GUI_FORMS.md:172-260.

Internal to shell / window manager / login: `ShellBootLoginRequest`, `ShellOsRouteRegistration`, `ShellLogin*`,
`ShellDesktop*`, `ShellLocalSession*`, `ShellRemoteDesktopSessionReady`, `WindowManager*` mirror types
(shell_input_protocol.em:258-2075; widget_protocol.em:870-1464).

### 2.5 CLI commands — `epa/app/cli/command_protocol.em`

| Type (file:line) | Fields |
|---|---|
| `CommandStartRequest` (:22) | `int request_id, int stdout_pid, int stdout_worker, int stderr_pid, int stderr_worker, int stdin_pid, int stdin_worker, int argv_len, int argc, int flags, byte[256] argv, int cwd_len, byte[command_cwd_max] cwd` |
| `CommandStdoutEvent` (:156) | `int request_id, int stream_id, int byte_count, int flags, byte[512] payload` |
| `CommandStdinEvent` (:200) | `int request_id, int byte_count, int flags, int reserved, byte[512] payload` |
| `CommandExitEvent` (:257) | `int request_id, int exit_code, int flags, int reserved` |

Pairing: launcher -> `CommandStartRequest` (command worker `command_default_worker 1`, :294); command -> zero or more
`CommandStdoutEvent` (stream `stdout 1` / `stderr 2`, :301-305) to `stdout_*`/`stderr_*`, optional inbound
`CommandStdinEvent`, then exactly one `CommandExitEvent` (`ok 0, error 1, exec_failed 126, not_found 127`,
:307-313), then `ProcessTerminateRequest`. `command_cwd_max 120` (:18); cwd at byte offset 300 (:19-20);
`command_stdio_flag_eof 1`, `command_start_flag_interactive 1` (:315-317). Example: APPLICATION_TYPES.md:378-440.

### 2.6 Services — `epa/app/service/service_protocol.em`

| Type (file:line) | Fields |
|---|---|
| `ServiceStartRequest` (:30) / `ServiceStopRequest` (:127) | `int request_id, int reply_pid, int reply_worker, int flags` |
| `ServiceStartResult` (:73) / `ServiceStopResult` (:170) | `int request_id, int status, int service_pid, int state, int detail` |

Service worker `service_default_worker 1` (:17). Status `ok 0, error 1, already_running 2, not_running 3`; state
`stopped 0, starting 1, running 2, stopping 3, error 4` (:19-28). Report `running` only once the underlying resource
is ready (e.g. after `TcpListenResult`); on stop release resources, reply, then terminate. Services usually publish
a status record to GSM and grant read with `gsm_acl` (APPLICATION_TYPES.md:450-470, 480-560). Boot/registration via
`/etc/services.json` or a package's `run.es` (APPLICATION_TYPES.md:604-616). Example status records:
`NetworkManagerStatus` (:268); network-manager config requests `NetworkManagerConfigSetRequest` (:731) ->
`NetworkManagerConfigSetResult(int request_id, int status)` (:895).

**Indexed records service** (durable key/value store) — `epa/app/service/indexed_records/indexed_records_protocol.em`,
fixed PID `indexed_records_service_pid 8`, worker `1` (:4-5):

| Type (file:line) | Fields | Reply |
|---|---|---|
| `IndexedRecordsPutRequest` (:39) | `int request_id, int reply_pid, int reply_worker, int key_len, int value_len, int flags, byte[32] key, byte[512] value` | `IndexedRecordsResponse` |
| `IndexedRecordsGetRequest` (:106) | `int request_id, int reply_pid, int reply_worker, int key_len, int offset, int byte_count, int flags, byte[32] key` | `IndexedRecordsDataResponse` (paged, 512 B) |
| `IndexedRecordsStatusRequest` (:177) | `int request_id, int reply_pid, int reply_worker, int flags` | `IndexedRecordsResponse` |
| `IndexedRecordsResponse` (:220) | `int request_id, int status, int record_size, int byte_count, int sequence, int record_count, int flags` | |
| `IndexedRecordsDataResponse` (:287) | `int request_id, int status, int record_size, int byte_count, int sequence, int record_count, int flags, byte[512] data` | |

Keys 1-32 bytes, single-message values 0-512 bytes (journal accepts 64 KiB); statuses `ok 0, not_found -2,
io_error -5, invalid -22, too_large -27, corrupt -84, not_ready -115` (:7-18). Append-only upsert; no delete yet
(INDEXED_RECORDS.md:96-107).

### 2.7 Control Panel extensions

Two mechanisms exist in code:

**(a) Generic plugin protocol** — `epa/app/control_panel/control_panel_plugin_protocol.em` (newer; data-driven).
A plugin is a process listed in `/etc/control-panel/plugins.json` (written by `register panel` in a package), launched
when its nav entry is selected (:1-39). Magic `7434000`; plugin ingress worker 1; shell worker 1; max 4 plugin
slots, 14 rows, 32-byte label/value text, 16-byte button captions (:20-29).

| Type (file:line) | Fields | Direction |
|---|---|---|
| `ControlPanelPluginAttach` (:59) | `int protocol_magic, int parent_pid, int parent_worker, int plugin_slot, int flags` | panel -> plugin (on launch and on re-select) |
| `ControlPanelPluginRow` (:179) | `int protocol_magic, int plugin_slot, int revision, int row_index, int kind, int flags, int label_len, int label_w0..label_w7, int value_len, int value_w0..value_w7, int button1_len, int button1_w0..button1_w3, int button1_action, int button2_len, int button2_w0..button2_w3, int button2_action` | plugin -> panel |
| `ControlPanelPluginCommit` (:430) | `int protocol_magic, int plugin_slot, int revision, int row_count, int flags` | plugin -> panel; rows of a revision show only after its commit |
| `ControlPanelPluginAction` (:119) | `int protocol_magic, int plugin_slot, int action_id, int flags` | panel -> plugin (button press; ids 1..65535) |

Row kinds heading 0 / text 1 / status 2; row flags alert 1, button selected/disabled 2-16 (:30-46).

**(b) Built-in tool protocol** — `epa/app/control_panel/control_panel_protocol.em`, magic `7433000` (:18), used by
the in-tree tools (users 1, display 2, performance 3, network 4, language 5, themes 6; :103-108):
`ControlPanelToolHostAttach(int protocol_magic, int parent_pid, int parent_worker, int tool_id, int selected_uid, int flags)`
(:579), `ControlPanelToolCommand(...)` (:647, carries selected user and reply route), `ControlPanelToolFrame(int
protocol_magic, int tool_id, int status, int selected_uid, int role, int flags)` (:782). Pairing: host attach ->
tool frame; tool command -> tool frame.

### 2.8 Users — `epa/registry/user/user_protocol.em`, kernel `elara.os.user`

The app-facing request is the lookup; it is the only user ingress open to every kernel (`"*" -> user_lookup_ingress`,
epa/registry/user/user_authority.e:789). Authentication, account creation and password change ingresses are
restricted by ACL to specific system front ends (user_authority.e:790-801) and are not part of the app API.

| Type (file:line) | Fields |
|---|---|
| `UserLookupRequest` (:280) | `int request_id, int opcode, int uid, int name_len, int name_ic0, int name_ic1, int name_ic2, int name_ic3, int reply_pid, int reply_worker, int kind, int arg0, int arg1, int arg2, int arg3` |
| `UserLookupResult` (:390) | `int request_id, int status, int uid, int gid, int name_len, int name_ic0, int name_ic1, int name_ic2, int name_ic3, int kind, int arg0, int arg1, int arg2, int arg3` |

Send to worker `user_lookup_ingress_worker_id 6` (:1053). Opcodes `uid 1`, `name 2` (:1062-1064). Statuses
`ok 0, not_found -2, not_ready -11, permission_denied -13, exists -17, invalid -22` (:1066-1077). Names are at most 16
bytes in four packed words. `kind` and `arg0..arg3` are caller context echoed back (whoami stores its command
request id and stdout route there: epa/app/cli/whoami/entry.e:117-138). Helper: `owner_home_request(int
request_id, int reply_worker) => int` builds the owner's `/home/<name>` (epa/lib/user/owner_home.em:25; usage
APPLICATION_INGRESS_TYPES.md:506-513).

### 2.9 Network — kernels `elara.os.tcp`, `elara.os.dns`, `elara.os.udp`

**TCP** — `epa/io/stream/network/tcp_protocol.em`, all requests to `tcp_ingress_worker_id 1` (:24).

| Request (file:line) | Fields | Reply / events |
|---|---|---|
| `TcpConnectRequest` (:1337) | `int remote_ip0, int remote_ip1, int remote_ip2, int remote_ip3, int remote_port, int reply_pid, int reply_worker, int request_id` | `TcpConnectResult(int request_id, int status, int connection_id)` (:1427) |
| `TcpSendRequest` (:1486) | `int connection_id, int payload_size, int send_reply_pid, int send_reply_worker, int send_request_id, fixed byte[] payload_data` | `TcpSendResult(int request_id, int status, int diag_seq_expected, int diag_seq_actual, int diag_ack_expected, int diag_ack_actual, int send_space)` (:1587); diag fields are temporary (:1474-1476) |
| `TcpCloseRequest` (:1647) | `int connection_id, int close_reply_pid, int close_reply_worker, int close_request_id` | `TcpCloseResult(int request_id, int status)` (:1823) |
| `TcpListenRequest` (:941) | `int listen_port, int listen_reply_pid, int listen_reply_worker, int listen_request_id, int listen_bind_ip0..3, int listen_device_id` | `TcpListenResult(int request_id, int status, int listen_id, int local_port, int bind_ip0..3, int bind_device_id)` (:1045), then `TcpAcceptedEvent(int request_id, int listen_id, int connection_id, int remote_ip0..3, int remote_port, int local_port)` (:1225) per connection |
| `TcpUnlistenRequest` (:1149) | `int unlisten_id, int unlisten_reply_pid, int unlisten_reply_worker, int unlisten_request_id` | `TcpUnlistenResult(int request_id, int status)` (:1198) |
| `TcpRecvFlowRequest` (:1725) | `int connection_id, int consumed_total` | no reply; opt-in receive flow control (:1700-1724) |
| `TcpHandoffRequest` (:1780) | `int connection_id, int new_owner_pid, int new_owner_worker` | hand a connection to another process |

Unsolicited events to the connection owner: `TcpRecvEvent(int connection_id, int payload_size, fixed byte[] payload_data)`
(:1866; in-order data only, one event per segment, :1840-1865) and `TcpClosedEvent(int connection_id, int reason)`
(:1902). Statuses `ok 0, error 1, timeout 2, refused 3, closed 4, reset 5, busy 6, space 7` (:112-123). Max payload
1460 bytes per segment (:9-14). Internal: `TcpConnection`, `TcpListener`, `TcpSegmentReceived`, `TcpRetransmitTick`,
`TcpOwnerTerminated*`, `*Diag` types.

**DNS** — `epa/io/stream/network/dns_protocol.em`, worker `dns_ingress_worker_id 1` (:16):
`DnsResolveARequest(int reply_pid, int reply_worker, int request_id, int flags, int host_len, byte[dns_hostname_cap] host)`
(:50) -> `DnsResolveAResult(int request_id, int status, int ip0, int ip1, int ip2, int ip3, int ttl)` (:111). Host
cap 128 bytes; statuses `ok 0, error 1, timeout 2, busy 3, no_record 4`; one query at a time, `busy` is not queued;
5 s timeout; resolver currently fixed at 8.8.8.8:53 (:1-48).

**UDP**: `epa/io/stream/network/udp_protocol.em` (853 lines; delivers `UdpRecvEvent` to the bound owner,
AUTHORITY_MAP.md:231-241). Not catalogued here.

**Library**: `epa/lib/http/https_client.em` is a sans-IO HTTPS (TLS 1.2 + HTTP/1.1) client; the caller owns the TCP
connection and shuttles bytes (`https_alloc`, `https_start`, `https_hello`, `https_feed`; :1-30).

### 2.10 Timers and clock — `epa/io/chipset/io_chipset_protocol.em`, kernel `elara.os.io_chipset.timer`

| Type (file:line) | Fields |
|---|---|
| `IoChipsetTimerRequest` (:400) | `int magic, int opcode, int request_id, int target_pid, int target_kernel_uid_lo, int target_kernel_uid_hi, int target_worker, int delay_ms, int interval_ms, int flags, int arg0, int arg1` |
| `IoChipsetTimerEvent` (:522) | `int magic, int request_id, int status, int target_pid, int target_kernel_uid_lo, int target_kernel_uid_hi, int target_worker, int fired_count, int monotonic_ms_lo, int monotonic_ms_hi, int unix_seconds_lo, int unix_seconds_hi, int nanoseconds, int year, int month, int day, int hour, int minute, int second, int weekday, int arg0, int arg1, int flags` |
| `IoChipsetWallClockState` (:212) | `int magic, int version, int generation, int update_period_ms, int unix_seconds_lo, int unix_seconds_hi, int nanoseconds, int monotonic_ms_lo, int monotonic_ms_hi, int year, int month, int day, int hour, int minute, int second, int weekday, int flags, int source_request_id` |
| `IoChipsetTickSample` (:116) | `int tick_1hz, int nanoseconds_since_tick` |

Send to `io_chipset_timer_request_worker_id 2` (:60) with `magic = io_chipset_timer_request_magic 7357701`, opcode
`start 1` / `cancel 2`, `flags` `repeat 1` (:30-54). The target is your own pid, kernel uid
(`current_kernel_uid_low()/high()`) and worker (example: epa/app/assistant/entry.e:337-353). Event status `ok 0,
cancelled 1, invalid_request 2, target_not_found 3, target_queue_full 4` (:42-50). Wall clock is a GSM record
`elara.os.io_chipset.timer.wall_clock` (:26), rewritten every tick with a new `generation`; tick sample and boot timing
are also GSM records (:76-78). Use timer events rather than polling the GSM clock (AUTHORITY_MAP.md:262-268).
`epa/io/frame/window/clock_zone_protocol.em:27` `ClockZoneState(int magic, int generation, int home_capital_index, int
visit_capital_index, int home_offset_min, int visit_offset_min)` holds the taskbar's home/visit time zones.

### 2.11 Logging — `stdlib/common/exlog.em`, kernel `elara.os.system_logger`

`exlog(local_ref format, int format_len, ...)` (:299) and `exlogt(int log_type, int level, local_ref format, int
format_len, ...)` (:417) build `SystemLogAppendRequest(int request_id, int path_hash, int byte_count, int flags,
byte[512] payload)` (:6) for the system logger's append worker (`system_log_append_default_worker 1`, :154).
`SystemLogControlRequest(int request_id, int enabled, int persistence_enabled, int flags)` (:50, worker 2) and
`SystemLogLevelSetRequest(int log_type, int level)` (:175) control logging; config and level table are published as
GSM `elara.os.exlog.config` / `elara.os.exlog.levels` (epa/diagnostics/system_logger.e:129-137). Persistent sink is
`/var/log/dmesg` (system_logger.e:7-17). (Function details belong to Part 1.)

### 2.12 GSM (global shared memory) — language builtins

From CURRENT_E_LANGUAGE.md:1644-1790:
- Declare ownership and grants in `gsm_acl { global "name" -> *.* r; "name" -> "kernel".worker rw; session "name" -> ... }`.
  Scopes: process-local (default), `global` (one owner VM-wide), `session` (one copy per GSM session) (:1644-1700).
- Write: `gsm_publish(name, static_value)` (create-only, in a worker `static` block), `gsm_update(name, value)`
  (atomic replace/upsert), `gsm_delete(name)`. Read: `gsm_get(name)` -> two-word `gsm_ref`, `gsm_get_size(name)`,
  `gsm_read_i32(gsm_ref, byte_offset)`. Names are compile-time (literal, uid, or bare identifier) (:1773-1788).
- Readers see the old or the new snapshot, never a half-updated mix (:1788-1790). Denial faults
  `EPA_FAULT_GSM_ACL_DENIED`; `gsm_acl_can_read/write/create(name)` query without faulting (:1700-1720).
- Typical app use: a service publishes a typed status record (APPLICATION_TYPES.md:474-506); apps read the wall
  clock record (2.10).

### 2.13 Faults — `epa/common/fault_protocol.em`

`FaultHandlerRegistration(int handler_wid, int decision_timeout_ms)` (:100), sent to `elara.os.entry`, registers a
worker of the sender's own kernel as its process's fault handler; the subject pid is taken from the real sender
(:66-98). Timeout 0 = default 5000 ms, max 24 h. The handler receives `EpaFaultEvent` (:284; magic `1162235973`, :19)
and answers with `FaultHandlerDecision(int kind, int target_kernel_uid_lo, int target_kernel_uid_hi, int
target_worker_id, int target_pid, int target_fault_seq)` (:206), kind `recover 1` / `terminate 2` (:174-175). Apps
normally use `stdlib/common/fault_handler.em` (Part 1).

### 2.14 Heap library (managed memory for language runtimes) — `epa/lib/heap/`

Not an authority; a library for interpreters/arenas. `heap.em` (arena, alloc/free), `heap_gc.em` (collector),
`heap_snapshot.em` (image) (HEAP_LIBRARY.md:71-83). Entry points: `heap_create(int capacity, local_ref hdl) => int`
(heap.em:503), `heap_destroy(int hi, int hg) => int` (:524), `heap_alloc(int hi, int hg, int kind, int body_bytes) => int`
(:458), `heap_free(int hi, int hg, int ref) => int` (:491), `heap_load/heap_store` (:233-237),
`heap_gc_step(int hi, int hg, int budget) => int` (heap_gc.em:599). One heap has one owning worker; references are
byte offsets, 0 is null (HEAP_LIBRARY.md:30-50). Used by EJS (`lib/js/ejs_heap.em`) and the browser DOM
(`lib/browser/js_dom.em`).

### 2.15 Boot and registry types (internal)

`epa/boot_protocol.em` (`BootDeviceList` :25, `BootAssets` :72, `BootKernelSlot` :144, `ElaraBootQuery` :208,
`ElaraBootBlock` :257, `ElaraEntryReady` :388) and `epa/registry/registry_protocol.em` (`RegistryRequest` :16,
`RegistryPartitionRegistration` :54, `RegistryMountRegistration` :117) are boot/firmware plumbing. Applications do not
send them. The registry currently stores only the partition/mount catalog (AUTHORITY_MAP.md:8-12).

### 2.16 Stale docs vs code

| Doc claim (file:line) | Code | Verdict |
|---|---|---|
| Process authority worker `2` accepts `ProcessPathLaunchRequest`, `ProcessQueryRequest`, `ProcessKillRequest` (PROCESS_MANAGEMENT.md:178-185; AUTHORITY_MAP.md:186-192) | Path launch is worker 1, kill is worker 4; worker 2 takes query/terminate (process_authority.e:232, 294, 2673; process_protocol.em:1410-1416) | stale |
| Query opcodes are only `count` and `record_at` (PROCESS_MANAGEMENT.md:239-244; AUTHORITY_MAP.md:190) | also `self 3`, `pid 4` (process_protocol.em:2156-2160) | stale/incomplete |
| Kill returns ok or not_found (PROCESS_MANAGEMENT.md:255-256; AUTHORITY_MAP.md:212) | also `permission_denied -2` (process_protocol.em:2184) | incomplete |
| GUI hello: reserve `process_app_hello`, add an app-id branch to `shell_signal_app_paint` / `_widget_activated`, map Start-menu name and executable path in `process_protocol.em` / `process_authority.e` (APPLICATION_TYPES.md:320-350) | Shell routes only by the registered worker and says "do not add app-name or app-id dispatch branches" (epa/app/shell/entry.e:430-446); key launch through the launch index (PROCESS_MANAGEMENT.md:206-218) | stale |
| Control Panel hello: `#define control_panel_tool_hello 2`; "metadata is not yet dynamically enumerated" (APPLICATION_TYPES.md:713, 825) | tool id 2 is `control_panel_tool_display` (control_panel_protocol.em:104); a generic plugin protocol with `/etc/control-panel/plugins.json` exists (control_panel_plugin_protocol.em:1-29) | stale |
| `ShellInputEvent` fields end at `target_app_id`; opcodes up to pointer move (APPLICATION_INGRESS_TYPES.md:642-652) | extra field `target_child_id`; opcodes 8-10 middle click, wheel, double click (shell_input_protocol.em:49-58, 77) | incomplete |
| Widget text is 16 bytes (`value_ic0..3`) (GUI_FORMS.md:24, 229, 494) | `WidgetNode` carries `value_ic4..7`, 32 bytes (widget_protocol.em:365-389); ui_runtime uses ic4 (5 hits in epa/lib/ui/ui_runtime.em) | stale |
| Apps live at `/elara/apps/<key>.epa.bin` (GUI_FORMS.md:215-218) | homes `/elara/apps/<id>/<name>.epa.bin` (APPLICATION_TYPES.md:72-80) | stale |
| `ui_set_text(…, wid, "literal")` (GUI_FORMS.md:247) | `ui_set_text(int ui_idx, int ui_gen, int wid, local_ref text, int text_len)` (stdlib/dev/ui/ui_core.em:365) | check whether a literal overload/macro exists |
| `posix_o_rdonly()` etc. as functions (AUTHORITY_MAP.md:383) | `#define` constants (file_io_protocol.em:845-849) | minor |
| `elara.os.tcp` owns "client-side" TCP state (AUTHORITY_MAP.md:220) | listen/accept/unlisten/handoff exist (tcp_protocol.em:941-1225, 1780) | incomplete |
| Timer ingress named `io_chipset_timer_request_ingress` on `elara.os.io_chipset` (AUTHORITY_MAP.md:155, 265) | kernel id `elara.os.io_chipset.timer`, worker id 2 (io_chipset_authority.e:24; io_chipset_protocol.em:60) | naming drift |
| HEAP_LIBRARY.md "Status: design" (HEAP_LIBRARY.md:3) | `epa/lib/heap/` is implemented and used by EJS and the DOM | header stale |
| `AppWindowAction` doc: WM has no maximize implementation (APPLICATION_INGRESS_TYPES.md:318-321) vs `AppWindowResized` "when the maximize control maximizes" (:329-331) | internal contradiction in the same doc | needs owner check |

Also note: APPLICATION_TYPES.md and PROCESS_MANAGEMENT.md contain development-host examples (an SSH identity file
path and a LAN IP address); these must not be copied into public guides.


## Open questions for the owner

Stdlib (Part 1):

1. Does `common/hashmap.em` compile and run with the current toolchain? Its pools are declared inside
   `worker hashmap_dynamic_pool_owner` (hashmap.em:140-145) but used by free functions, which the language rules say
   only the owning worker may do (CURRENT_E_LANGUAGE.md:1475-1481). No OS code includes it, nor `template.em`, which
   depends on it. Should the guide document hashmap and template, or leave them out for now?
2. `HashMap64.count` is never updated by `put`, and `remove` does not free nodes. Is that intended?
3. Is `common/string.em` (int-offset spans into the implicit local area) or `string_builder.em` (`local_ref`) the
   recommended string API for new apps? Is the `bytes.em` offset style being phased out in favour of `local_ref`?
4. Should the guide recommend `exlog` (OS system log) over `egress.em` `log` (host channel) for app logging? Is
   anything sending `SystemLogControlRequest` at boot today? The exlog.em:286-295 comment says no.
5. bytes.em:590-599 still warns that `local_store_u8` corrupts adjacent bytes, but it has been a builtin since
   2026-09-20. Can that comment be removed?
6. Should nn/, gfx3d/ and dev/ui be presented as public API, or as preview?
7. Is the installed include root `/usr/local/e/include` (CURRENT_E_LANGUAGE.md:732) correct for the public SDK?

OS types (Part 2):


8. Which Control Panel mechanism should the public guide teach: the plugin protocol (`plugins.json`, rows/commit) or
   the built-in tool protocol? The guide example in APPLICATION_TYPES.md uses the older one with a clashing tool id.
9. Is `ProcessPathLaunchRequest` (worker 1) still meant for third-party apps, or should apps only use key launch
   (`ProcessKeyLaunchRequest` / `ShellAppKeyLaunchRequest`)?
10. Should apps use the POSIX helpers (`posix_*`, workers 1-4) or `FileIoOpenRequest` + `lib/fs/app_file.em`
   (workers 6+)? AUTHORITY_MAP recommends POSIX helpers; in-tree apps (cat, app_file) use the lower-level path.
11. Are the temporary TCP diagnostic fields in `TcpSendResult` part of the stable wire format, or will they be
   removed (which would change the type)?
12. DNS is fixed to 8.8.8.8 and one query at a time; should the guide state this as current behaviour?
13. Is the app-facing UDP API ready to document?
14. Does `ui_set_text` accept a string literal directly (GUI_FORMS.md) or must callers pass a `local_ref` + length?
15. Is there a supported way for an app to learn when a child process exits (ProcessRecord has
   `exit_notify_pid/worker`, process_protocol.em:670-671), and is it public?
16. Are AppWindowAction minimize/maximize implemented now (doc contradiction)?

---
library: std/common
title: std/common
group: libraries
status: working
summary: The base of every E program: bytes, strings, logging, hashes and fault handling.
summary_es: La base de todo programa en E: bytes, cadenas, registro, hashes y gestión de fallos.
summary_de: Die Grundlage jedes E-Programms: Bytes, Zeichenketten, Protokoll, Hashes und Fehlerbehandlung.
related: vm, e-compiler, os-system-logger, os-entry
commit: 36742b3a8
---
## What it does

The part of the standard library that nearly every kernel is built with. It adds what the language leaves out, such as operations on bits, and wraps the instructions of the [[vm]].

## Talk to it

- `libElaraParallelAssembly/e/stdlib/common/bytes.em@byte_copy`: `byte_copy`, `byte_compare`, `bit_and_i32`, `shl32`.
- `libElaraParallelAssembly/e/stdlib/common/string.em@unicode_copy_into` and `libElaraParallelAssembly/e/stdlib/common/string_builder.em@string_builder_begin`: UTF-8 copies, numbers as text, `string_builder_begin`.
- `libElaraParallelAssembly/e/stdlib/common/exlog.em@exlog`: `exlog` writes a line to the [[os-system-logger]].
- `libElaraParallelAssembly/e/stdlib/common/fault_handler.em@fault_handler_register`: `fault_handler_register`, and a ready-made handler worker that recovers from faults and ends the program when one keeps repeating.
- `libElaraParallelAssembly/e/stdlib/common/system.em@system_dispatch`: `system_dispatch`, called from every kernel's main loop.
- `libElaraParallelAssembly/e/stdlib/common/hash.em@hash_u32_bytes`, `libElaraParallelAssembly/e/stdlib/common/crc32c.em@crc32c_block_local`, `libElaraParallelAssembly/e/stdlib/common/rng.em@rng_fill`: hashes, checksums and the machine's random bytes.
- `libElaraParallelAssembly/e/stdlib/common/ghs_rect.em@ghs_fill_rect` and `libElaraParallelAssembly/e/stdlib/common/ghs_lend.em@ghs_lend_give`: drawing into shared buffers and lending them.

## Good to know

The hashes are for lookups, not for security: use [[lib-crypto]] there. `prng_next` gives a repeatable sequence for games and tests. `libElaraParallelAssembly/e/stdlib/common/indexed_records.em@indexed_records_insert` stores the data of [[service-indexed-records]]. `libElaraParallelAssembly/e/stdlib/common/hashmap.em@HashMap64` and `libElaraParallelAssembly/e/stdlib/common/template.em@template_begin` are not used by the system. The developer guide describes the functions module by module.

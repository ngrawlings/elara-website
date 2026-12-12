---
library: std/num
title: std/num
group: libraries
status: working
summary: Numbers beyond 32 bits: 64- and 128-bit integers and 64- and 128-bit floats.
summary_es: Números de más de 32 bits: enteros de 64 y 128 bits y coma flotante de 64 y 128 bits.
summary_de: Zahlen jenseits von 32 Bit: 64- und 128-Bit-Ganzzahlen sowie 64- und 128-Bit-Gleitkommazahlen.
related: office-sheets, lib-js, lib-crypto, vm
commit: 36742b3a8
---
## What it does

An E variable has 32 bits. Larger numbers live in a small local buffer, and these functions work on them. Elara Sheets calculates with the 64-bit floats, [[lib-js]] uses them for every JavaScript number, and the cryptography in [[lib-crypto]] multiplies with the wide integers.

## Talk to it

- `libElaraParallelAssembly/e/stdlib/num/wide.em@wide_u64_add`: `wide_u64_add`, `wide_mul_u32` for a full product, `wide_mulmod` and `wide_mont_mul` for modular arithmetic.
- `libElaraParallelAssembly/e/stdlib/num/f64.em@f64_set_i32`: `f64_set_i32`, `f64_eq`, `f64_lt`, `f64_copy`, with the basic arithmetic as builtins of the language.
- `libElaraParallelAssembly/e/stdlib/num/f128.em@f128_add`: `f128_add`, `f128_mul`, `f128_div`, and `f128_sum_f64_local`, which adds many 64-bit numbers and rounds only once.

## Good to know

A number is named by its buffer and its offset, and results are written to a place you choose, so there is no nesting as in `a + b * c`. Float arithmetic follows IEEE 754 with one rounding per step. The 128-bit kind is calculated in software, gives identical bits on every host and cannot be used inside parallel tasks.

`f128_parse_local` reads a decimal text exactly, correctly rounded, but only up to 5040 characters, the longest text the formatter can write. A longer text is refused like one that is not a number, so that one parse cannot keep a processor busy for long.

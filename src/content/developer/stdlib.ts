import type { DevPage } from "./types";

export const stdlib: DevPage = {
  slug: "stdlib",
  group: "reference",
  nav: "Standard library",
  title: "The E standard library",
  headline: "The standard library, module by module.",
  lede:
    "The E standard library is ordinary E source, included with #include and compiled into your program. It covers bytes and strings, formatting and logging, hashing and randomness, numbers wider than 32 bits, records and tables, graphics and the form runtime that GUI apps use.",
  teaser: "Every stdlib module: what it is for, its main functions and its limits.",
  blocks: [
    {
      kind: "text",
      heading: "How the library works",
      paragraphs: [
        "Include a module by its path under stdlib/, for example #include \"common/string.em\". Each module has an include guard, so including it twice is harmless. A module in your project with the same path takes precedence.",
        "No builtin does an unbounded amount of work in one instruction. Checksums over a span, random fills, span arithmetic and rectangle fills are standard-library loops over fixed-time primitives. That keeps every machine instruction's cost predictable, and it is why modules such as crc32c.em, rng.em, span_f32.em and ghs_rect.em exist.",
        "E has no visibility control, so modules export their helpers too. The tables below list the functions intended for applications.",
      ],
    },
    {
      kind: "table",
      heading: "common/bytes.em: bytes and bits",
      intro: "The base layer for strings, binary protocols and records. Included by about 150 Elara OS programs.",
      columns: ["Function", "What it does"],
      rows: [
        ["byte_load(off), byte_store(off, value)", "Read or write one byte of local memory."],
        ["byte_fill(off, len, value), memset(off, len, value), byte_zero(off, len)", "Fill a span."],
        ["byte_copy(dst, dst_cap, src, len), memcpy(...)", "Copy, never past dst_cap. Returns the bytes written."],
        ["byte_move(dst, dst_cap, src, len)", "Copy that is safe when the spans overlap."],
        ["byte_compare(a, a_len, b, b_len), byte_equal(...)", "Lexicographic compare; 1 if equal."],
        ["byte_find(off, len, value), byte_count(off, len, value)", "First index of a byte; number of times it occurs."],
        ["bit_and_i32, bit_or_i32, bit_xor_i32, bit_not_i32", "Function forms of the operators &, |, ^ and ~."],
        ["shl32, shr32, rol32, ror32(value, count)", "Shifts and rotates. Unlike << and >>, a shift of 32 or more, or a negative one, gives 0."],
        ["word_byte0 … word_byte3(w)", "Byte N of a word, always 0–255, even when the word is negative."],
        ["u32_load_le, u16_load_le, u32_store_le, u32_byteswap", "Little-endian access and byte-order flips for wire formats."],
        ["local_bytes_copy_safe(dst, dst_off, src, src_off, len)", "Fast word-at-a-time copy between two local_ref buffers at any alignment."],
      ],
    },
    {
      kind: "table",
      heading: "Strings, formatting and logging",
      columns: ["Module and function", "What it does"],
      rows: [
        ["common/string.em: unicode_copy_into, unicode_concat_into", "Copy or join UTF-8 spans into a caller-owned buffer, truncating at its capacity. The _len partners say how many bytes are needed."],
        ["common/string.em: unicode_codepoint_count", "Number of code points, as opposed to bytes."],
        ["common/string.em: i32_decimal_len, i32_decimal_into", "Write an integer as decimal text."],
        ["common/string.em: unicode_format_len, unicode_format_into", "Format text with {} placeholders filled from integer arguments."],
        ["common/string_builder.em: string_builder_begin, _append_string, _append_i32, _append_decimal_i32", "An append builder over a local buffer. Writes past the end are dropped and flagged, but the length keeps counting so you learn the size you needed."],
        ["common/string_builder.em: string_template_begin, _string, _i32, _finish", "Fill ? placeholders in a template one by one (?? is a literal ?)."],
        ["common/exlog.em: exlog(format, len, ...), exlogt(type, level, format, len, ...)", "Write a line to the Elara OS system log, with {} placeholders. A filtered exlogt call does no formatting work."],
        ["common/egress.em: fmt_len, fmt_into, log", "Formatting, and a raw log line on the virtual machine's host channel. Elara OS apps normally use exlog instead."],
      ],
    },
    {
      kind: "table",
      heading: "Hashing, checksums and randomness",
      columns: ["Module and function", "What it does"],
      rows: [
        ["common/hash.em: hash_u32_local_bytes, hash_u32_ghs_bytes, hash_u64_local_bytes", "FNV-1a, 32 or 64 bits, over local or shared bytes. hash_u32(\"literal\") is worked out at compile time. Not cryptographic."],
        ["common/crc32c.em: crc32c_block_local, crc32c_block_ghs", "CRC-32C over a span. Seed with 0xFFFFFFFF, chain spans, invert at the end."],
        ["common/rng.em: rng_fill(dst, len)", "Bytes from the machine's random source. Use this for anything that must be unpredictable."],
        ["common/random.em: prng_seed, prng_next, prng_next_range", "A small deterministic generator (Park–Miller) for games and tests. The caller keeps the state. Never for secrets."],
        ["elara-os/epa/lib/crypto/", "SHA-256 and SHA-512 are plain E in the OS library; there are no hash instructions."],
      ],
    },
    {
      kind: "table",
      heading: "Numbers: num/",
      intro: "E words are 32 bits. Wider integers and floating point live in caller-owned local buffers and are worked on through builtins wrapped by these modules.",
      columns: ["Module", "What it provides"],
      rows: [
        ["num/wide.em", "64- and 128-bit integers as little-endian word spans: add, subtract, compare, shift, multiply; 32×32→64 multiply; Montgomery modular multiplication."],
        ["num/f64.em", "IEEE binary64, the number type of Elara Sheets. A double is an 8-byte slot in a local buffer. Basic operations are exact IEEE; parsing and formatting are included."],
        ["num/f128.em", "IEEE binary128 in software, bit-identical on every host, plus sums and dot products that accumulate in binary128 and round once to binary64."],
        ["common/span_f32.em", "Dot products, matrix-vector products and element-wise maths over f32 or bf16 spans, with a fixed reduction order so results are reproducible."],
      ],
    },
    {
      kind: "table",
      heading: "Records, tables and data",
      columns: ["Module", "What it provides"],
      rows: [
        ["common/indexed_records.em", "An in-worker map from keys of up to 256 bits to byte records, stored in four pools you provide. Use the indexed_records_temporary_* functions; durable data belongs in the indexed-records service (see OS types)."],
        ["common/relational_sql.em", "A first relational layer over indexed records: tables, integer and text columns, rows and cells, and a parser for one SELECT-by-primary-key statement shape. It is not a general SQL engine."],
        ["pjson/pjson.em", "A JSON reader that accepts and rejects exactly what Python's json.load does, built for native ports of Python tools. For Elara OS configuration files use the OS JSON parser in elara-os/epa/lib/json instead."],
        ["common/vl_identifier.em", "Variable-length identifiers packed like UTF-8, for hierarchical ids."],
        ["common/reflect.em", "Type reflection; see Safety and faults."],
      ],
    },
    {
      kind: "table",
      heading: "System, faults and signals",
      columns: ["Module", "What it provides"],
      rows: [
        ["common/system.em", "system_dispatch(), called from the kernel's wait loop to answer memory requests (allocate, free, clear and check pools). Nearly every program includes it."],
        ["common/types.em", "SystemOperation and SystemOperationType, the payload system_dispatch() handles."],
        ["common/fault_handler.em", "Register a process fault handler, decide recover or terminate, read fault history. Defining ELARA_DEFAULT_FAULT_HANDLER adds a ready-made handler worker."],
        ["common/signals.em", "Names for the queue-full policies: signal_full_fault, signal_full_try, signal_full_drop."],
      ],
    },
    {
      kind: "table",
      heading: "Graphics",
      columns: ["Module", "What it provides"],
      rows: [
        ["common/bitmap.em", "RGBA32 pixels in local memory: rgba(), get and set pixel, clear, fill rectangle, blit, alpha blending. Local memory is small, so this suits icons and tiles."],
        ["common/ghs_rect.em", "Rectangle fill, glyph blit, blend and scaled RGB copies on frame buffers held as shared (GHS) objects. Used by the compositor and paint paths."],
        ["common/ghs_lend.em", "Lending a shared object to another worker of the same kernel and getting it back."],
        ["gfx3d/", "A deterministic 3D pipeline in pure E: maths, camera, scene with level of detail, culling and sorting into a draw list that the Elara OS compositor draws. Every value is an f32 bit pattern."],
      ],
    },
    {
      kind: "cards",
      heading: "Larger libraries",
      cards: [
        {
          title: "dev/ui: the form runtime",
          status: "working",
          body: "The widget catalogue, layout and form runtime that every Elara OS GUI app is built on. Forms are designed as .form.json files and compiled to E; your code reads and changes widgets with ui_set_text, ui_value, ui_checked, ui_set_enabled and their siblings, and branches on the widget id of each event. See the GUI Hello, world.",
        },
        {
          title: "nn/: neural networks",
          status: "partial",
          body: "A transformer stack written entirely in E: model format, Hugging Face import and translation, tokenizer, planning, and executors for attention, MLP, normalisation and sampling. Treat it as a preview: an advanced area that is still changing.",
        },
        {
          title: "dev/compiler, dev/assembler, dev/builder",
          status: "partial",
          body: "The E toolchain written in E, which ships inside Elara OS as the e2epa, e2epabin and epa-builder commands. They are tool internals, not an application API, and the C compiler on the development host remains the reference.",
        },
      ],
    },
    {
      kind: "callout",
      title: "Not listed yet",
      body: "common/hashmap.em and common/template.em exist in the library but nothing in Elara OS uses them yet, and they are not confirmed against the current compiler. They will be documented once they are.",
    },
  ],
};

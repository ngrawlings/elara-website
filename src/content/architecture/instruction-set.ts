import type { ArchPage } from "./types";

export const instructionSet: ArchPage = {
  slug: "instruction-set",
  nav: "Instruction set",
  title: "Instruction set",
  headline: "A small, fixed-cost instruction set with no operand stack.",
  lede:
    "EPA has 184 table entries in one opcode table that the assembler, the interpreter and the hardware model all share. Every runtime instruction does a bounded amount of work.",
  teaser: "184 opcodes, the formats, the families, and real assembly.",
  blocks: [
    {
      kind: "stats",
      items: [
        { value: "184", label: "opcode table entries" },
        { value: "169", label: "runtime instructions" },
        { value: "115", label: "one-byte (slim) opcodes" },
        { value: "69", label: "two-byte (full) opcodes" },
      ],
      note: "Counted from the opcode table at toolchain build 61 (22 November 2026). 15 of the two-byte entries are loader records that describe a program and are never executed.",
    },
    {
      kind: "text",
      heading: "Two instruction sizes",
      paragraphs: [
        "Frequently used instructions are one byte. Larger or specialized units use a two-byte opcode. The high bit of the first byte selects which, and the next bits of a one-byte opcode route it to a functional unit, the same way a hardware decoder would. Operands follow as fixed little-endian fields, so every instruction's length is known from its opcode.",
        "The numbering is an encoding contract: changing it means rebuilding every program image. The set is stable, but not frozen. Instructions were added and retired as recently as late 2026, and retired numbers are left unassigned instead of being reused.",
      ],
    },
    {
      kind: "table",
      heading: "Instruction families",
      intro: "Counts are entries in the opcode table. Examples are real mnemonics.",
      columns: ["Family", "Count", "Examples"],
      rows: [
        ["Scalar and local-word data path", "16", "SET_LW, ALU_LW, JCMP_LW"],
        ["Control and scheduling", "16", "JMP, WAIT_FOR_DATA, REQUEST"],
        ["Calls, entries and signals", "15", "CALL, RET, ENTRY_EXEC, FAR_SIGNAL, BLOCKING_SIGNAL"],
        ["Local byte heap and dynamic pools", "14", "L_SCOPE_ENTER, RLB_MOV4, F64_L"],
        ["Kernel and worker transfer", "15", "WORKER_TRX, RESOLVE_WORKER, G_KEEP"],
        ["Handle space (shared objects)", "16", "G_ALLOC, G_XFER, G_RECAST"],
        ["Shared memory (named records)", "7", "GSM_PUBLISH_L, GSM_GET, GHS2GSM_COPY_L"],
        ["Context, identity and system", "16", "SET_CONTEXT, VM_STATE, BLOCKING_CALL"],
        ["Process control", "9", "PROCESS_SPAWN, PROCESS_KILL, DYNLIB_IMPORT"],
        ["Wide integer arithmetic", "13", "ADD_WORDS, MUL_WORDS, RNG_FILL"],
        ["Virtual chip-to-chip (eUCI) control", "4", "EUCI_LISTEN, EUCI_SEND32_L"],
        ["TPM and inline-encrypted shared memory", "9", "GSM_TPM_BIND, TPM_SPI_NVRAM_SEAL"],
        ["Video controller", "8", "VIDEO_PORT_COUNT, VIDEO_MODE_SET_L"],
        ["128-bit IEEE-754 floating point", "11", "F128_BIN_L, F128_FMA_L, F128_PARSE_L"],
        ["Loader records (not executable)", "15", "ENTRY_START, KERNEL_ID, FUNC_START"],
      ],
    },
    {
      kind: "cards",
      heading: "Design rules",
      cards: [
        {
          title: "No operand stack",
          status: "working",
          body: "Values live in a worker's local words and in four registers. There is nothing to push or pop, which keeps the instruction set easy to implement in hardware.",
        },
        {
          title: "Fixed-time primitives only",
          status: "working",
          body: "The project's rule is that no instruction's cost may grow with an operand. For example, the display fill and blit instructions touch at most 16 pixels of one row per instruction, and bulk loops are expressed in the language instead. Several hash and span instructions were removed to keep to this rule.",
        },
        {
          title: "Cryptography is not in the instruction set",
          status: "working",
          body: "There are no hash or cipher opcodes. Wide-integer arithmetic (up to 4,096-bit) is provided, and the operating system's cryptographic libraries are written in the Elara language on top of it.",
        },
        {
          title: "A hidden call stack",
          status: "working",
          body: "CALL and RET keep return information in a VM-private stack of exactly 1,024 frames of 32 bytes each, which no instruction can read or write. The sizes are architecture constants shared with the hardware design.",
        },
        {
          title: "Exact numeric types",
          status: "working",
          body: "32-bit floating point has a fixed evaluation order, and 128-bit floating point is an integer-only implementation that gives identical results on every host. These are used by the spreadsheet and numeric libraries.",
        },
      ],
    },
    {
      kind: "code",
      heading: "What it looks like",
      intro: "Elara programs are normally written in the Elara language and compiled to EPA assembly (.epaasm), a plain-text format with one instruction per line. This is a real test program from the project that calls a function and checks the result.",
      title: "cs_call_ret_basic.epaasm (excerpt)",
      code: `SET_LW 0 7              ; local[0] = 7
SET_LW 1 9              ; local[1] = 9
CALL 5 2 0              ; call function 5 with 2 argument words from local[0]
STORE_LR 2 r0           ; keep the result
JCMP_LW 128 9 2 16 fail ; if result != 16, jump to fail
HOST_SIGNAL             ; report success to the host
fail:
END
ENTRY_END
FUNC_START 5 8
LOAD_RL r0 0            ; first argument
LOAD_RL r1 1            ; second argument
ALU_LW 0 0 3 0 1        ; local[3] = local[0] + local[1] (i32 add)
RET_LW 3                ; return local[3]
FUNC_END`,
      caption: "Operand order and widths come from one descriptor table, so the assembler, interpreter and hardware model agree.",
    },
    {
      kind: "cards",
      heading: "Program images and loading",
      cards: [
        {
          title: "How a program is loaded",
          status: "working",
          body: "The loader walks the image once, decoding every instruction width and rejecting truncated or unknown opcodes, then builds lookup tables for functions and atomic tasks so that calls do not scan. Images can be a flat blob, a bundle, or the signed container used for applications, which also records the Elara generation it targets. An image built for a different generation is refused.",
        },
        {
          title: "The kernel interface",
          status: "working",
          body: "The interpreter executes the local part of each instruction itself, and calls out through a table of 52 hooks for anything that needs system state: starting workers, signaling across kernels, spawning processes, and so on. This is the seam between the instruction set and the kernel services, and it is what a different backend would plug into.",
        },
      ],
    },
  ],
};

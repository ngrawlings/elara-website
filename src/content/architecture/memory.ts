import type { ArchPage } from "./types";

export const memory: ArchPage = {
  slug: "memory",
  nav: "Memory",
  title: "Memory",
  headline: "Memory that always has exactly one owner.",
  lede:
    "There are no pointers in Elara. A program reaches shared memory only through handles that the machine checks on every use, and every shared object has one owner at a time.",
  teaser: "Private worker state, handles, ownership and shared records.",
  blocks: [
    {
      kind: "layers",
      heading: "Where memory lives",
      intro: "From the whole machine down to a single worker.",
      layers: [
        { name: "Machine", detail: "One named, access-controlled record store (GSM) with 65,536 entries, shared by every process." },
        { name: "Process", detail: "An owner, a privilege level, a session, and one or more kernels." },
        { name: "Kernel", detail: "A handle table (GHS) with 65,536 slots, dynamic pools declared by the image, and a bounded message queue for every worker." },
        { name: "Worker", detail: "Four registers, 64 system-argument words, 32,768 local words, a byte arena, 4,096 scope marks, and a hidden call stack." },
      ],
      caption: "A naming trap worth knowing: Global Handle Space (GHS) is per kernel. Global Shared Memory (GSM) is the machine-wide store.",
    },
    {
      kind: "cards",
      heading: "Private by construction",
      cards: [
        {
          title: "Worker-private memory",
          status: "working",
          body: "Every worker has its own registers, local words and byte arena. Instructions reach them only by small indexes into the worker's own record, and the program counter is a (block, offset) pair that is bounds-checked on every fetch. There is no instruction that takes a host pointer or a raw address.",
          points: [
            "Local words: 32,768 per worker. Byte arena: 64 KiB by default, set per worker by the program.",
            "Scoped allocation lets the compiler reuse space as lexical scopes close.",
            "A worker's state is roughly 190 KB, so a kernel with all 256 worker slots is about 67 MB of address space. Untouched pages are released back to the host.",
          ],
        },
        {
          title: "Zero-filled on allocation",
          status: "working",
          body: "New shared objects and new arenas start zeroed, so a program never sees what an earlier one left behind. Memory is not scrubbed when it is freed; zeroing happens when it is allocated.",
        },
      ],
    },
    {
      kind: "cards",
      heading: "Shared objects: handles and ownership",
      cards: [
        {
          title: "Generation-stamped handles (GHS)",
          status: "working",
          body: "Shared objects are zero-copy buffers in a per-kernel table. A handle is 64 bits: a 32-bit slot index and a 32-bit generation. Every access checks that the slot is in range, in use, and that the generation matches. Freeing a slot bumps its generation, so a stale handle is refused instead of reaching the next occupant. Slot 0 is never issued.",
          points: [
            "Object types: bytes, 32-bit integers, 32-bit floats, pixels and strings.",
            "Range checks are overflow-safe, including offsets chosen to wrap around.",
            "A handle from one kernel means nothing in another, because each kernel has its own table.",
          ],
        },
        {
          title: "One owner at a time",
          status: "working",
          body: "Every object has a single owning worker, and raw access is gated on it. Ownership moves by an explicit hand-over, after which the previous owner is refused. Across kernels, the hand-over detaches the memory from one table and adopts it into the other without copying it.",
          points: [
            "Objects carry provenance: a tag, the origin that caused them, the previous holder, and a state ID that stays stable across hand-overs even though the handle changes.",
            "Allocation can return an error code instead of faulting, for programs that want to handle exhaustion themselves.",
          ],
        },
        {
          title: "Dynamic pools",
          status: "working",
          body: "Growable memory is declared in the program image, with an owning worker, element size and growth limits, so what a worker can ever grow into is known at load time. Pool handles pack the owning worker into the handle.",
        },
      ],
    },
    {
      kind: "diagram",
      heading: "Ownership, step by step",
      intro: "Only the owner may touch an object. Handing it over is one instruction, and the previous owner is refused from then on.",
      id: "handover",
    },
    {
      kind: "diagram",
      heading: "Why a stale handle cannot reach a new object",
      intro: "A handle is a slot and a generation. Freeing a slot bumps its generation, so a retained handle fails even after the slot is reused.",
      id: "stale-handle",
    },
    {
      kind: "cards",
      heading: "Shared records: GSM",
      cards: [
        {
          title: "Named, access-controlled records",
          status: "working",
          body: "GSM is the one machine-wide store. Records are keyed by a 64-bit name hash and each declares who may read or write it, at process, global or session scope. Updates swap in a new reference-counted buffer, so readers see either the old or the new content, and a first-in-first-out gate orders writers per record. Records are deleted when the owning process exits. Video frames travel through the same store.",
        },
        {
          title: "Inline encryption and TPM binding",
          status: "partial",
          body: "A set of instructions binds shared-memory blocks to a TPM model and seals state to external non-volatile storage. These are implemented in the VM as the software model of a feature designed for the hardware.",
        },
      ],
    },
    {
      kind: "table",
      heading: "Limits at a glance",
      intro: "Architecture constants and defaults, from the implementation.",
      columns: ["Item", "Value"],
      rows: [
        ["Registers per worker", "4"],
        ["Local words per worker", "32,768 (32-bit)"],
        ["Hidden call stack", "1,024 frames of 32 bytes (fixed)"],
        ["Scope marks per worker", "4,096"],
        ["Workers per kernel", "256"],
        ["Handle slots per kernel (GHS)", "65,536 (65,535 usable)"],
        ["Records in the machine-wide store (GSM)", "65,536"],
        ["Bytes copied into a record per call", "up to 1,024"],
        ["Pending messages per worker", "1,024"],
      ],
      note: "There are no per-process memory or CPU quotas yet. A per-kernel memory ledger totals usage for diagnostics, but nothing enforces a budget from it.",
    },
  ],
};

import type { ArchPage } from "./types";

export const language: ArchPage = {
  slug: "language",
  nav: "Language",
  title: "Language and toolchain",
  headline: "A language shaped like the machine.",
  lede:
    "Elara software is written in E, a statically typed, C-like language whose structure mirrors the execution model: kernels, workers, typed messages and explicit access lists. It compiles to EPA assembly and is packed into a signed executable.",
  teaser: "The E language, compiler pipeline, developer tools and AI support.",
  blocks: [
    {
      kind: "text",
      heading: "Why a new language",
      paragraphs: [
        "A language for the Elara model has to say where data lives, who may send to whom, and what a message looks like, since the machine enforces all three. In E these are ordinary source constructs: a worker declares the type of message it accepts, a kernel declares its access list, and large bulk work is written as an atomic task. The compiler checks as much as it can before the machine checks the rest at run time.",
        "The operating system itself, including the desktop, browser, terminal and these developer tools, is written in E: roughly 800 source files and about a million lines.",
      ],
    },
    {
      kind: "code",
      heading: "What E looks like",
      intro: "A kernel declares who may send to it. A worker receives a typed message and sends a typed copy onward. Both examples are real project code.",
      title: "far_signal_helper.e (excerpt)",
      code: `acl {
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
}`,
      caption: "The acl block whitelists which remote kernel may signal which local worker. far_signal sends a typed copy to a named worker in another kernel.",
    },
    {
      kind: "code",
      intro: "Workers keep state in static variables that persist from one message to the next. The compiler generates the wait loop.",
      title: "player_avatar.e (excerpt)",
      code: `@attributes signal_mail_box_size:16384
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
  }`,
    },
    {
      kind: "code",
      intro: "Bulk work is written as an atomic task: one function, run over many virtual items spread across real threads.",
      title: "at_async_smoke.e (excerpt)",
      code: `at_entry double_it(u32 idx, AtBody body) {
  int i = 0;
  int acc = 0;
  while (i < 20000) {
    acc = acc + i;
    i = i + 1;
  }
  if (idx == 0) {
    ghs_store_i32(body, 4, ghs_load_i32(body, 0) * 2);
  }
}

// launched with:
launch_a = request_at_async(double_it, a, 4, 2);`,
    },
    {
      kind: "cards",
      heading: "The language in six ideas",
      cards: [
        {
          title: "Kernels and workers",
          status: "working",
          body: "One kernel per source unit starts workers and waits. A worker is a handler for one typed message, or for a union of types. There are no threads, locks or shared variables in the language.",
        },
        {
          title: "Typed, validated messages",
          status: "working",
          body: "A declared type is a structured message layout, with a stable type ID and a generated validator. Types can carry audit ranges, and a production build refuses types whose validation has gaps. A type can be marked internal-only so it can never arrive from outside.",
        },
        {
          title: "Strict about where data lives",
          status: "working",
          body: "Scratch registers, scalar locals, typed byte-arena objects and per-worker static state are different storage classes, and handle types such as pool references and shared-record references have their own rules. Dynamic handles cannot cross a message boundary.",
        },
        {
          title: "Access control in the source",
          status: "working",
          body: "acl blocks declare who may signal which worker, and gsm_acl blocks declare named shared records and their read and write grants. The compiler warns when a kernel has no acl block. Pipeline declarations make every send to a listed target type-checked.",
        },
        {
          title: "Faults and recovery",
          status: "working",
          body: "A program can raise a fault with a recoverable, resettable or halt-system policy, register per-process fault handlers, and read its own fault history. Per-worker queue-full behavior is selectable: fault, try or drop.",
        },
        {
          title: "Deliberate simplicity",
          status: "working",
          body: "There are no bitwise operators (named functions provide them), no floating-point literals (float arithmetic goes through named builtins on exact bit patterns), and integer division and remainder have fixed, documented semantics. This keeps the language small enough to implement in hardware and to port to itself.",
        },
      ],
    },
    {
      kind: "table",
      heading: "From source to executable",
      intro: "The compiler is a C program that runs on the host today. A second compiler written in E is being built.",
      columns: ["Stage", "What it does"],
      rows: [
        ["Preprocess", "Includes, defines and conditional lines, with a per-line source map so errors point to the right place."],
        ["Lex and parse", "Tokens with strict UTF-8 validation, then a syntax tree of kernels, workers, functions, atomic tasks and types."],
        ["Semantic analysis", "Type layouts, handle-kind rules, access-list checks, kernel identity, function expansion, reflection tables and audit-range inference."],
        ["Emit", "Writes EPA assembly, with manifest records for kernel identity, access lists, pools and entries."],
        ["Stackless lowering", "Rewrites stack-style code into the local-word instructions of the real instruction set, which has no operand stack."],
        ["Peephole (optional)", "Copy-forwarding and dead-store removal over basic blocks at -O1 and above."],
        ["Assemble and pack", "A descriptor-driven assembler produces binary kernels, which are bundled into a signed ELXPE001 executable."],
      ],
      note: "A project build has exactly one root unit named entry.e plus child units. A toolchain version stamp is compiled into every tool, and bumping it invalidates stale binaries.",
    },
    {
      kind: "table",
      heading: "Developer tools",
      intro: "Judged from the code that exists and runs.",
      columns: ["Tool", "What it is", "State"],
      rows: [
        ["Compiler drivers", "e2epa (E to assembly), e2epabin (E to executable) and an audit generator.", "Working"],
        ["Assembler", "Two-pass, descriptor-driven, shared with the interpreter's opcode table.", "Working"],
        ["Debugger service", "A small TCP service around the virtual machine: step, run to wait, breakpoints, snapshots and mailbox inspection.", "Working"],
        ["Elara IDE", "A substantial Python IDE with editor, project tree, compile and debug, and an AI control interface. Needs the separate UI server.", "Working"],
        ["Project builder", "Scaffolds C++ and Python framework projects, including a debug harness.", "Working"],
        ["Editor support", "VS Code syntax highlighting for E. No language server.", "Working (highlighting only)"],
        ["JavaScript engine (EJS)", "A JavaScript engine written in E, about 66,000 lines, checked against Node by an oracle script.", "Partial"],
        ["Self-hosted E toolchain", "The compiler, assembler and bundle writer re-implemented in E to run inside Elara OS. No installed command-line tool yet.", "Partial"],
        ["Hypervisor-style debugger", "A planned debugger that runs a guest at native speed and exits to a monitor.", "Planned"],
      ],
      note: "The compiler does not yet lower every construct. Of the compiler's bundled examples, a small number currently fail with a clear error, and the project keeps a ledger of known limits. The compiler is required to fail loudly instead of generating silently wrong code.",
    },
    {
      kind: "cards",
      heading: "AI-native, in practice",
      intro: "\"AI-native\" covers several separate things. Here is each one and how far it has got.",
      cards: [
        {
          title: "Inference written in E",
          status: "working",
          body: "A neural-network stack written entirely in E: a model format, Hugging Face configuration and safetensors import, a tokenizer, a key-value cache, and per-stage atomic-task executors for the transformer layers. It follows the Phi-3 decoder architecture. The project documents a 32-layer checkpoint run that completes a short prompt correctly and matches a reference oracle. That run needs model weights that are not in the repository, and we have not reproduced it for this page, so we publish no speed figure.",
        },
        {
          title: "Claude as a client of Elara OS",
          status: "working",
          body: "An Anthropic API client, sign-in flow and a command-line tool and assistant window written in E and running inside Elara OS. Streaming is not implemented, and the assistant does not yet drive the OS on the user's behalf.",
        },
        {
          title: "Agent access to apps",
          status: "partial",
          body: "The window manager can serve structured snapshots of an app's widgets and deliver input for an AI agent, gated by a time-limited user consent grant. It is built, and a live test is still pending.",
        },
        {
          title: "Agentic tool use, and hardware acceleration",
          status: "planned",
          body: "A tool-use loop for the Claude command, and a staged plan to move inference onto atomic-task lowering, GPU-style execution, a coprocessor chip and the hardware model. Both are written plans only.",
        },
      ],
    },
    {
      kind: "callout",
      title: "No AI constructs in the language",
      body: "The E language has no tensor type or machine-learning keyword. The AI work lives in the standard library, the operating system's apps and the developer tools, so it can change without changing the instruction set.",
    },
  ],
};

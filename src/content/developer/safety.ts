import type { DevPage } from "./types";

export const safety: DevPage = {
  slug: "safety",
  group: "language",
  nav: "Safety and faults",
  title: "Validation, faults and build options",
  headline: "Say what valid means, and what happens when it isn't.",
  lede:
    "A type can carry its own validator and a machine-readable table of valid ranges. A fault stops the work in hand under a policy you choose. Fault handlers, reflection and the preprocessor complete the toolkit for writing code that fails safely.",
  teaser: "Validation and audit blocks, faults and fault handlers, reflection and the preprocessor.",
  blocks: [
    {
      kind: "code",
      heading: "Validation and audit blocks",
      intro: "A validation block checks a value and returns its key. An audit block states each field's valid range as JSON. The compiler compares the two, and a production build refuses any range the validator does not actually guard.",
      lang: "e",
      title: "packet.e (excerpt)",
      code: `type Packet(int len) {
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
  if (p.len == 0) { return; }      // p has already passed its validation block
  local Packet reply;
  reply.len = p.len * 2;
  validate(reply);                 // locals are checked only when you ask
}`,
      caption: "Every message is validated before the worker sees it, and one that fails faults the worker instead of reaching its body. So every type a worker receives needs a validation block. Locals and function parameters are checked only where you call validate(). The block names are validation, id and audit.",
    },
    {
      kind: "table",
      heading: "Fault policies",
      intro: "fault(code, \"message\", policy) stops the current work. The code must be a non-negative integer literal and the message a string literal.",
      columns: ["Policy", "Effect"],
      rows: [
        ["fault_recoverable()", "The worker resumes where it stopped."],
        ["fault_resettable()", "The worker is rewound to its wait point and the message is abandoned. Its static state is kept."],
        ["fault_halt_system()", "The kernel halts. This is the default when no policy is given."],
      ],
    },
    {
      kind: "code",
      heading: "Handling faults in an app",
      intro: "Each process may register one fault-handler worker. When a worker faults it is parked and the handler decides whether to recover it or end the process. Without a handler, recoverable faults clear themselves and a resettable fault ends the process. The standard library includes a ready-made handler.",
      lang: "e",
      title: "apps/gallery/entry.e pattern (excerpt)",
      code: `#include "../../common/fault_protocol.em"  // elara-os/epa/common, relative to an app
#define ELARA_DEFAULT_FAULT_HANDLER         // adds worker default_fault_handler
#include "common/fault_handler.em"
#include "common/system.em"                // system_dispatch()

kernel() {
  kernelId("guide.app");
  start_worker(main_worker);
  start_worker(default_fault_handler);
  fault_handler_register(worker_id(default_fault_handler));
  int wid;
  while (wid = kernel_wait_signal()) {
    system_dispatch();
  }
}

acl {
  "elara.os.entry" -> default_fault_handler;
}`,
      caption: "The default handler logs each fault and recovers, and ends the process once the same worker raises the same code ELARA_FAULT_REPEAT_LIMIT times (8 unless you define it). fault_count(), fault_total() and fault_history() read the recent history.",
    },
    {
      kind: "code",
      heading: "Reflection",
      intro: "A program that includes common/reflect.em gets generated tables describing its types: names, fields, offsets and the ranges from their audit blocks. It can then build, check and send an object whose type is chosen at run time.",
      lang: "e",
      title: "reflect.e (excerpt)",
      code: `#include "common/reflect.em"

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
  int t = reflect_type_find("Packet");    // index, or -1
  int f = reflect_field_find(t, "port");
  int hi = reflect_field_max(t, f);       // 65535, from the audit block
  int rc = reflect_set(pkt, t, "port", 8080);
  int v = reflect_get(pkt, t, "port");
}`,
      caption: "reflect_set never writes a value outside the field's range. reflect_send refuses to send an object that is out of range.",
    },
    {
      kind: "code",
      heading: "The preprocessor",
      intro: "E uses the C preprocessor, with two additions: #[name] keeps or drops the rest of one line, and ELARA_GENERATION tells code which machine generation it is being built for.",
      lang: "e",
      title: "preprocessor.e (excerpt)",
      code: `#define FEATURE_LEVEL 2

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
#[debug] int d = debug_only();    // only in builds made with -Ddebug
}`,
      caption: "Build with -Ddebug to keep #[debug] lines; #debug is shorthand for #[debug]. --generation N sets ELARA_GENERATION (default 1); defining it yourself is refused.",
    },
  ],
};

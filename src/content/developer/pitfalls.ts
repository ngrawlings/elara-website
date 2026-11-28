import type { DevPage } from "./types";

export const pitfalls: DevPage = {
  slug: "pitfalls",
  group: "reference",
  nav: "Common mistakes",
  title: "Common mistakes",
  headline: "What catches newcomers to E.",
  lede:
    "Most of these produce a clear compiler error; a few build and then misbehave. They are collected here so you can recognise them quickly. Where the cause is a current compiler limit rather than a language rule, it says so.",
  teaser: "Compiler errors and surprises that catch new E programmers, and what to do instead.",
  blocks: [
    {
      kind: "table",
      heading: "Program structure",
      columns: ["Symptom", "Cause and fix"],
      rows: [
        ["kernel block must declare kernalId(\"...\")", "Every kernel needs kernalId(\"name\"). It is spelled kernalId, with an a."],
        ["kernel block must not declare parameters", "Write kernel(), with no parameters."],
        ["acl block must follow a kernel declaration", "Put acl { } and gsm_acl { } after the kernel block."],
        ["program must declare at least one worker", "A .e file needs a kernel and at least one worker."],
        [".em files are include-only", "Compile the .e file that includes the module, not the module."],
        ["Anything that waits on the kernel hangs", "Keep a while (wid = kernel_wait_signal()) { system_dispatch(); } loop at the end of kernel()."],
      ],
    },
    {
      kind: "table",
      heading: "Syntax",
      columns: ["Symptom", "Cause and fix"],
      rows: [
        ["control-flow stack depth mismatch at label E_FOR_HEAD…", "for loops cannot be compiled yet. Use while."],
        ["lex: unexpected character '&'", "There are no binary bitwise operators. Use bit_and_i32, bit_or_i32 and bit_xor_i32 from common/bytes.em."],
        ["Parse error on +=, ++ or <<", "Write x = x + 1, and use shl32 / shr32."],
        ["expected ';' after enum member", "Enum members end with ; not ,"],
        ["type … has a bare top-level body", "Put the statements in a validation { } block, or leave the body empty: {}."],
        ["expected top-level declaration on int f(…) { }", "Functions are declared as function f(…) => int { }."],
        ["parse error on 1.5 or 'A'", "There are no float or character literals. Use the f32 builtins and numeric byte values."],
        ["unexpected character '\\' near a name with accents", "Identifiers must be ASCII in practice. Non-ASCII text is fine inside strings."],
      ],
    },
    {
      kind: "table",
      heading: "State and memory",
      columns: ["Symptom", "Cause and fix"],
      rows: [
        ["static decl … is only allowed inside a worker", "Keep state in the worker and pass values to functions as arguments."],
        ["unknown identifier on a reg variable", "reg locals do not work in the current compiler. Use ordinary locals."],
        ["local decl … must be byte[N] or a declared type", "Local arrays are byte buffers: local byte[16] words; and local_load_i32 / local_store_i32."],
        ["global dynamic pool … is not supported", "Declare the pool inside the worker that owns it, and pass a dynamic_pool_ref to functions."],
        ["ingress type … cannot contain dynamic ref fields", "Messages cannot carry handles. Send a copy of the data instead."],
        ["A change to a received message has no effect", "Received messages are read-only. Copy into a local, change the copy, send that."],
        ["Strange values or corruption after a large local buffer", "The local arena is about 64 KB and overflow is not checked. Move large data into a pool or a GHS object."],
        ["return is not allowed in … body", "A worker cannot return early. Structure it with if / else."],
      ],
    },
    {
      kind: "table",
      heading: "Behaviour",
      columns: ["Surprise", "Explanation"],
      rows: [
        ["-7 % 2 is 1, not -1", "% is floored and / truncates. Use a - (a / b) * b for the C remainder."],
        ["A validator never ran", "Validation only runs when you call validate(x), and the result must be assigned: int ok = validate(x);"],
        ["fault(code, …) is rejected", "The fault code must be an integer literal, not a variable."],
        ["resolve(text) returned a match for unknown text", "The string map assumes its input is one of its keys. Use a string switch for outside input."],
        ["A string literal argument filled in the next int as well", "Passing \"text\" where the next parameter is an int also passes the byte length, while the call has fewer arguments than parameters."],
        ["The sender faulted after a pause", "The receiver's queue was full for 200 ms. Choose signal_full_try or signal_full_drop, or pace the sender."],
        ["An app builds but never appears", "Its host does not know it yet. Check the manifest, install path and registration described in the Hello, world pages."],
      ],
    },
    {
      kind: "callout",
      title: "Run the compiler from the repository root",
      body: "The compiler searches the current directory, then the repository's standard library, then an installed copy in /usr/local/e/include. Run from elsewhere, an older installed copy can be picked up and produce confusing errors.",
    },
  ],
};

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
        ["kernel block must declare kernelId(\"...\")", "Every kernel needs kernelId(\"name\")."],
        ["'kernalId' has been renamed to 'kernelId'", "The keyword was misspelt until December 2026. Older code needs only the new spelling."],
        ["ingress type … needs a validation{} block", "Every type a worker receives needs a validation { } block; it runs before the worker does. A development build also accepts @attributes skip_validation on the type."],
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
        ["expected ';' … near '++'", "++ and -- are statements, not expressions. Write j = i; i++; instead of j = i++;"],
        ["x & 1 == 1 gives the wrong answer", "As in C, & binds looser than ==. Write (x & 1) == 1."],
        ["expected ';' after enum member", "Enum members end with ; not ,"],
        ["type … has a bare top-level body", "Put the statements in a validation { } block, or leave the body empty: {}."],
        ["expected top-level declaration on int f(…) { }", "Functions are declared as function f(…) => int { }."],
        ["parse error on 1.5", "There are no float literals. Use the f32 builtins."],
        ["invalid character literal", "A character literal is one ASCII byte or an escape such as '\\n'. Write other bytes as numbers."],
        ["unexpected character '\\' near a name with accents", "Identifiers must be ASCII in practice. Non-ASCII text is fine inside strings."],
      ],
    },
    {
      kind: "table",
      heading: "State and memory",
      columns: ["Symptom", "Cause and fix"],
      rows: [
        ["static decl … is only allowed inside a worker", "Keep state in the worker and pass values to functions as arguments."],
        ["local decl … must be byte[N] or a declared type", "Local arrays are byte buffers: local byte[16] words; and local_load_i32 / local_store_i32."],
        ["global dynamic pool … is not supported", "Declare the pool inside the worker that owns it, and pass a dynamic_pool_ref to functions."],
        ["ingress type … cannot contain dynamic ref fields", "Messages cannot carry handles. Send a copy of the data instead."],
        ["cannot assign to … a received message is read-only", "Copy the message into a local, change the copy and send that."],
        ["Strange values or corruption after a large local buffer", "The local arena is about 64 KB and overflow is not checked. Move large data into a pool or a GHS object."],
        ["a worker returns no value", "Use a bare return; to leave a worker early. To answer the sender, send a message or use signal_reply."],
      ],
    },
    {
      kind: "table",
      heading: "Behaviour",
      columns: ["Surprise", "Explanation"],
      rows: [
        ["-7 % 2 is 1, not -1", "% is floored and / truncates. Use a - (a / b) * b for the C remainder."],
        ["A validator never ran", "Received messages are validated automatically. Locals and function parameters are checked only where you call validate(x);"],
        ["the fault code must be an integer literal", "fault(code, …) takes a literal or a #define, not a variable."],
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

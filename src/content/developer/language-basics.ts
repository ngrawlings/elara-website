import type { DevPage } from "./types";

export const languageBasics: DevPage = {
  slug: "language-basics",
  group: "language",
  nav: "Basics",
  title: "E language basics",
  headline: "Types, functions and control flow.",
  lede:
    "The everyday parts of E: source files, primitive and declared types, arrays and byte spans, strings, functions, control flow and operators. Every example on this page compiles with the current E compiler.",
  teaser: "Files, types, arrays, strings, functions, control flow and operators.",
  blocks: [
    {
      kind: "text",
      heading: "Source files",
      paragraphs: [
        "An E program is a .e file. It is one translation unit and must declare exactly one kernel block and at least one worker. Shared code lives in .em modules, which hold types, functions and #define constants and can only be included, never compiled on their own.",
        "#include is the C preprocessor's. The compiler looks next to your file first, then in the standard library (stdlib/), so #include \"common/string.em\" pulls in a standard module and #include \"my_types.em\" a project one.",
      ],
    },
    {
      kind: "code",
      lang: "e",
      title: "guide_math.em and a program that uses it",
      code: `// guide_math.em: an include-only module
#define GUIDE_LIMIT 100

type Range(int lo, int hi) {}

inline function guide_min(int a, int b) => int {
  if (a < b) { return a; }
  return b;
}

// program.e
#include "guide_math.em"          // project module, found next to this file
#include "common/bytes.em"        // standard library module

type Start(int v) { validation { return v; } }

kernel() { kernelId("guide.include"); start_worker(w); }

worker w(Start s) {
  int m = guide_min(s.v, GUIDE_LIMIT);
  int low = bit_and_i32(m, 255);
}`,
      caption: "#define names are substituted across the whole include tree, so give public constants a module prefix.",
    },
    {
      kind: "table",
      heading: "Primitive types",
      intro: "int is the working word. Arithmetic on it wraps modulo 2³². Wider and floating-point values go through builtins and the num/ modules.",
      columns: ["Type", "Bytes", "Notes"],
      rows: [
        ["i8, u8, byte, char", "1", "i8 is sign-extended when read; the others are zero-extended."],
        ["i16, u16, short", "2", "i16 and short are sign-extended."],
        ["int, i32, u32, float", "4", "float is a 32-bit bit pattern used through f32_* builtins."],
        ["i64, u64, long, double", "8", "Wide maths goes through builtins and num/wide.em, num/f64.em."],
        ["string, local_ref, gsm_ref, ref, dynamic_pool_ref, dynamic_element_ref", "8", "Two-word handles: an offset and a length, or an index and a generation."],
        ["void", "0", "Return type only."],
      ],
      note: "There are no floating-point literals or operators. 1.5 does not parse; build values with i32_to_f32_bits and combine them with f32_add_bits and its siblings.",
    },
    {
      kind: "code",
      heading: "Declared types",
      intro: "type is the only way to declare a structure. Fields can be written as a parameter list or as a braced list. Named blocks after the fields add a validator, an identity and an audit range table (see Safety and faults).",
      lang: "e",
      title: "types.e (excerpt)",
      code: `type Point(int x, int y) {}

type Child {
  int child_id;
  Point position;
  u8 flags;
  i16 depth;
} {
  validation {
    if (child_id < 0) {
      fault(1000002, "A child can not have a negative id", fault_resettable());
    }
    return child_id;
  }
}

enum Colour {
  RED;
  GREEN;
  BLUE;
}

type Paint {
  Colour colour;
  int[4] mix;
} {}

worker builder(Child msg) {
  local Child c;
  c.child_id = 7;
  c.position.x = 10;
  c.flags = 300;            // a u8 keeps the low byte: 44
  c.depth = -2;             // sign-extended when read back
  local Paint p;
  p.colour = Colour.GREEN;
  p.mix[2] = 5;
  int size = sizeof(Child);
  int kind = typeid(Child); // a stable type id
}`,
      caption: "Enum members end in a semicolon and are read as Name.MEMBER. They count from 0; a member can set its own value, as in RED = 10;, and the ones after it count on. A type body is either empty {} or named blocks; a bare body with statements is rejected.",
    },
    {
      kind: "callout",
      title: "Messages you receive are read-only",
      body: "Assigning to a field of a received message is a compile error. To change a value and send it on, copy it into a local of the same type, change the copy and send that.",
    },
    {
      kind: "code",
      heading: "Arrays and byte spans",
      intro: "A fixed local array is a byte buffer, local byte[N], or a declared type. Functions take string, byte[] and int[] parameters, which the compiler passes as an (offset, length) span and checks at every call site.",
      lang: "e",
      title: "arrays.e (excerpt)",
      code: `function sum_words(int[] words, int count) => int {
  int total = 0;
  int i = 0;
  while (i < count) {
    total = total + local_load_i32(words, i * 4);
    i = i + 1;
  }
  return total;
}

function text_len(string s, int n) => int {
  return n;
}

worker w(Start msg) {
  local byte[16] words;              // fixed size: a literal
  local_store_i32(words, 0, 40);
  local_store_i32(words, 4, 2);
  int total = sum_words(words, 2);   // 42

  int n = msg.count;
  if (n > 256) { n = 256; }
  local byte[n] scratch;             // runtime size: a bare, in-scope int
  memset(scratch, n, 0);

  int len = text_len("héllo");       // the literal also fills n with its byte length, 6
}`,
      caption: "An int[] buffer must be a multiple of 4 bytes. A runtime-sized local takes a plain variable, not an expression: local byte[n * 2] is rejected.",
    },
    {
      kind: "text",
      heading: "Strings",
      paragraphs: [
        "Text in E is UTF-8 bytes. A string is a span, an offset and a byte length, and lengths are always byte lengths. Matching is byte-exact, with no Unicode normalisation.",
        "Functions do not return strings. Formatting is two-pass: ask for the length, allocate the bytes in the caller, then fill them with an _into function. common/string_builder.em offers an append builder and ? templates on top of this.",
        "The lexer rejects malformed UTF-8 in string literals. Non-ASCII text is fine inside strings, but keep identifiers ASCII: the preprocessor mangles non-ASCII names.",
      ],
    },
    {
      kind: "code",
      heading: "Functions",
      intro: "A function is written name first, with the return type after =>. inline functions are merged into the caller. A variadic function puts ... last and reads its extra arguments as 32-bit words.",
      lang: "e",
      title: "functions.e (excerpt)",
      code: `function clamp(int v, int lo, int hi) => int {
  if (v < lo) { return lo; }
  if (v > hi) { return hi; }
  return v;
}

inline function square(int v) => int {
  return v * v;
}

function sum_all(int base, ...) => int {
  int total = base;
  int i = 0;
  while (i < vararg_count()) {
    total = total + vararg_i32(i);
    i = i + 1;
  }
  return total;
}

worker w(Start s) {
  int a = clamp(s.v, 0, 10);
  int b = square(a);
  int c = sum_all(1, 2, 3, 4);   // 10
}`,
      caption: "Ordinary functions may recurse; inline functions may not. A function may return a pool, element, GSM or generic ref, but not a local_ref: pass a caller-owned buffer instead.",
    },
    {
      kind: "code",
      heading: "Control flow",
      intro: "if / else if / else, while, for, switch with fall-through and default, break and continue work as in C.",
      lang: "e",
      title: "control.e (inside a worker)",
      code: `int t = 0;
for (int i = 1; i <= 10; i++) {
  if (i == 3) { continue; }
  t += i;
}

switch (t) {
  case 0: t = 1; break;
  case 1:
  case 2: t = 2; break;
  default: t = -t;
}

if (t > 0) { t = 0; } else if (t < -100) { t = -100; } else { t = t + 1; }`,
    },
    {
      kind: "callout",
      title: "Leaving a worker early",
      body: "A bare return; in a worker ends the work on the current message, and the worker waits for the next one. A worker returns no value, so return x; is an error there, and the kernel block cannot return at all.",
    },
    {
      kind: "code",
      heading: "String switches and the string map",
      intro: "switch works on strings too, comparing the whole key, so unknown text reaches default. A file may also declare one map {} of string keys, read with resolve(text). Both compile to a decision tree over the UTF-8 bits.",
      lang: "e",
      title: "string_switch.e (excerpt)",
      code: `map {
  "str" => 0x100;
  "fsf" => 0x101;
}

function classify(string text) => int {
  return resolve(text);    // assumes text is one of the keys
}

function colour_code(string text) => int {
  switch (text) {
    case "red":
      return 1;
    case "blue":
      return 2;
    default:
      return 0;            // "blu", "", anything else
  }
}`,
      caption: "The map only classifies: an unlisted string can come back as one of the candidates, so validate outside input first or use a string switch. Integer and string cases cannot share one switch.",
    },
    {
      kind: "table",
      heading: "Operators",
      intro: "Operators have C's precedence. Logical operators short-circuit and give 1 or 0.",
      columns: ["You want", "Write in E"],
      rows: [
        ["a && b, a || b, !a", "The same. The right-hand side is skipped when the result is already known."],
        ["a & b, a | b, a ^ b, ~a", "The same. & binds looser than ==, as in C, so write (x & 1) == 1."],
        ["a << n, a >> n", "The same, but >> fills with zeros even when a is negative, and the count is taken modulo 32. rol32 and ror32 in common/bytes.em rotate."],
        ["x += 1, x++", "The same, for every arithmetic and bitwise operator. ++ and -- are statements, not expressions: int j = i++; does not parse."],
        ["'A'", "The same: an int, here 65. One ASCII byte or an escape such as '\\n' or '\\x1b'."],
        ["a / b", "Truncates toward zero, as in C."],
        ["a % b", "Floored, as in Python: the result takes the sign of the divisor. x % 0 is 0 and does not fault."],
      ],
      note: "Because / truncates and % is floored, they do not pair for negative numbers: -7 / 2 is -3 but -7 % 2 is 1. When you need the remainder that matches /, write a - (a / b) * b.",
    },
  ],
};

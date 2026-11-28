import type { DevPage } from "./types";

export const introducingE: DevPage = {
  slug: "introducing-e",
  group: "start",
  nav: "Introducing E",
  title: "Introducing E",
  headline: "E: the language everything else is built on.",
  lede:
    "E is the native language of Elara. The operating system, its desktop and apps, its compiler and the other programming languages on Elara are all written in it. It looks like C, but its structure follows the machine: programs are kernels of workers that exchange typed messages under access lists the machine enforces.",
  teaser: "What E is, why it exists, how other languages are built on it, and a first program.",
  blocks: [
    {
      kind: "text",
      heading: "Why a new language",
      paragraphs: [
        "Elara's machine model has no shared memory between programs, no pointers to forge and no system calls. Programs are made of workers, each of which owns its state and accepts one kind of typed message. Who may send to whom is declared and enforced. A language for this machine has to be able to say all of that directly, and E does: a worker declares the type it accepts, a kernel declares its access list, and a type can carry its own validator.",
        "E compiles to Elara Parallel Assembly (EPA), the machine's instruction set, and is packed into a signed executable. The same program runs on the EPA virtual machine today and is designed to run unchanged on Elara silicon.",
      ],
    },
    {
      kind: "cards",
      heading: "The foundation for every other language",
      intro: "No other language on Elara needs a C compiler or a separate runtime. Each one is an E program: an interpreter or a compiler written in E, built by the E compiler and run as an ordinary Elara kernel. Any language that arrives later is built the same way.",
      cards: [
        {
          title: "Elara Script",
          status: "working",
          body: "A small scripting language for install and uninstall scripts and simple automation. Its lexer, parser and interpreter are E, hosted by the eos command. Version 1: functions, loops and arithmetic are reserved for later versions.",
        },
        {
          title: "JavaScript (node)",
          status: "working",
          body: "A JavaScript engine written in E: a compiler to its own bytecode and a virtual machine that runs it, a garbage-collected heap, and two dozen node: modules. It matches Node on the project's test suite; full conformance, npm and networking are still to come.",
        },
        {
          title: "JavaScript in the browser",
          status: "working",
          body: "The same engine with a DOM and layout bindings, also in E, runs the scripts of web pages in the Elara browser. jQuery's test suite passes apart from painting; some features such as file uploads and cookies are not done yet.",
        },
        {
          title: "E, written in E",
          status: "partial",
          body: "A compiler for E written in E ships with Elara OS as the e2epa and e2epabin commands. It is close to the reference compiler but not yet able to rebuild itself, so the compiler on the development host remains the reference.",
        },
        {
          title: "Python",
          status: "planned",
          body: "Python on Elara is planned, built on E like the others. The shared heap library that the JavaScript engine uses was designed with it in mind. Today Python appears only as tools on the development host.",
        },
      ],
    },
    {
      kind: "code",
      heading: "A first look",
      intro: "This is a complete E program. It declares a message type with a validator, a kernel that names itself and starts one worker, an access list that lets one other kernel send to that worker, and the worker itself.",
      lang: "e",
      title: "hello.e",
      code: `type Hello(int value) {
  validation {
    return value;
  }
}

kernel() {
  kernalId("guide.hello");     // this kernel's name, hashed to a 64-bit identity
  start_worker(greeter);
}

acl {
  "guide.client" -> greeter;    // only guide.client may send to greeter
}

worker greeter(Hello msg) {
  int doubled = msg.value * 2;
  host_signal();                // tell the host (the VM or a test) we ran
}`,
      caption: "kernalId is spelled with an a. The kernel block takes no parameters, and the acl block comes after it.",
    },
    {
      kind: "layers",
      heading: "How an E program is shaped",
      layers: [
        { name: "Kernel", detail: "One per program. Names the program, starts its workers and answers system requests in a wait loop." },
        { name: "Access lists", detail: "acl says which kernels may send to which workers; gsm_acl says who may read or write the shared records this kernel owns." },
        { name: "Workers", detail: "Each accepts one message type or a union. Static state persists between messages; everything else lasts one message." },
        { name: "Types", detail: "Messages, records and state are declared types, optionally with validation, identity and audit blocks." },
        { name: "Functions and modules", detail: "Plain functions, inline functions and .em modules, including the standard library." },
      ],
    },
    {
      kind: "table",
      heading: "If you know C",
      intro: "E will feel familiar, with a few deliberate differences and some current limits.",
      columns: ["In C", "In E"],
      rows: [
        ["int f(int x) { … }", "function f(int x) => int { … }"],
        ["struct", "type, with optional validation, id and audit blocks"],
        ["malloc, pointers, globals", "None. Static worker state, pools owned by one worker, checked handles and shared records"],
        ["Threads and locks", "Workers and messages. Each worker owns its state, so there is nothing to lock"],
        ["for loops", "while loops. for is parsed but cannot yet be compiled"],
        ["&, |, ^, <<, +=, ++", "bit_and_i32 and friends from common/bytes.em, ~ for NOT, and x = x + 1"],
        ["float literals", "None. Floating point goes through builtins and num/"],
        ["errno and return codes", "fault() with a policy, and typed status replies"],
      ],
    },
  ],
};

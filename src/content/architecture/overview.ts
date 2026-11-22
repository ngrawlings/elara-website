import type { Block } from "./types";

export const overviewBlocks: Block[] = [
  {
    kind: "text",
    heading: "One idea, built from the bottom up",
    paragraphs: [
      "Conventional computers share one memory space between many programs and then try to fence them apart. Elara is designed the other way around. Programs are made of small workers that each own private state, share nothing by default, and cooperate only by passing messages and handing over ownership of data. The operating system, the language and the silicon are designed around that single idea.",
      "Everything described in this section is the Elara Parallel Assembly (EPA) virtual machine, which is the reference implementation of the machine today, and the Elara OS and language that run on it. Pages are written from the project's source code, and where a design document and the code disagree, the code wins.",
    ],
  },
  {
    kind: "layers",
    heading: "The stack today",
    layers: [
      { name: "Applications and the Elara OS desktop", detail: "Written in the Elara language. Each app is its own process.", tone: "vm" },
      { name: "Elara OS authorities", detail: "Display, input, storage, network, users and processes, each a small program that owns one thing.", tone: "vm" },
      { name: "EPA virtual machine", detail: "The instruction set, scheduler, memory rules, messaging and access control. A C library, about 44,000 lines.", tone: "vm" },
      { name: "Host", detail: "A C++ application and a virtual I/O chipset on an ordinary computer.", tone: "host" },
      { name: "Elara silicon", detail: "A hardware design that runs in simulation and matches the virtual machine on its test programs. No chip yet.", tone: "future" },
    ],
    caption: "Highlighted layers are the ones that exist and run today.",
  },
  {
    kind: "table",
    heading: "What exists today",
    columns: ["Part", "State", "Detail"],
    rows: [
      ["EPA virtual machine", "Working", "184-entry instruction set, scheduler, memory, messaging, faults and access control. A CPU interpreter."],
      ["Elara OS", "Working on the VM", "Desktop, apps, command line and services. Runs in the virtual machine on a Linux host."],
      ["Language and tools", "Working", "A compiler, assembler, debugger, IDE and project tools. See Language."],
      ["Hardware model", "Partial", "Passes simulation and matches the virtual machine on its test programs."],
      ["FPGA or chip", "Not yet", "No evidence of a board run or fabricated chip."],
      ["GPU execution", "Planned", "A design goal. No GPU code runs today."],
    ],
    note: "Elara is proprietary and still early. The project documents no release dates, and this site states none.",
  },
];

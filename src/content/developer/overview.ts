import type { Block } from "./types";

/** Blocks shown on the developer guide's landing page, above the page index. */
export const overview: Block[] = [
  {
    kind: "cards",
    heading: "Where to start",
    cards: [
      {
        title: "New to Elara",
        body: "Read Introducing E, then Build and install, then write the command Hello, world. It is the shortest complete program and shows the whole cycle from source to an installed program.",
      },
      {
        title: "Building an app",
        body: "Program types compares the four kinds of program. Each Hello, world is a complete project with its install script, and Examples has recipes for files, timers, networking and more.",
      },
      {
        title: "Looking something up",
        body: "OS types lists the messages each authority accepts and returns. The standard library page covers every module. Common mistakes turns compiler errors into fixes.",
      },
    ],
  },
  {
    kind: "callout",
    title: "How this guide was checked",
    body: "Every E example on these pages compiles with the current E compiler (toolchain build 61). The Hello, world programs were also built and packed into .eos packages with the Elara tools; they have not yet been run end to end on Elara OS for this guide. Statements about the language follow the compiler where it and the written specification disagree.",
  },
];

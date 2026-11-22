import type { ArchPage } from "./types";

export const execution: ArchPage = {
  slug: "execution",
  nav: "Execution",
  title: "Execution model",
  headline: "Isolated workers that pass work along.",
  lede:
    "Elara programs are made of small workers that each own their own state and talk by sending messages. The Elara Parallel Assembly (EPA) virtual machine runs them today; the same model is what the silicon is being designed to run.",
  teaser: "Kernels, workers, processes, scheduling and atomic tasks.",
  blocks: [
    {
      kind: "text",
      heading: "What EPA is today",
      paragraphs: [
        "EPA is Elara's instruction set and the virtual machine that executes it. The virtual machine is a C library that runs on an ordinary host CPU, using a fixed pool of threads. Elara OS and every Elara application run on it today.",
        "It is a software interpreter. Some of the project's design documents describe EPA as living on a GPU. That is a design goal. The code that exists and runs is the CPU interpreter, so that is what this site describes.",
      ],
    },
    {
      kind: "cards",
      heading: "The building blocks",
      intro: "Three nested ideas cover the whole execution model.",
      cards: [
        {
          title: "Worker",
          status: "working",
          body: "A worker is a message-driven loop with its own private state: four registers, 32,768 local words, a byte arena, and a hidden call stack. It parks at a single wait point until a message arrives, handles it, and waits again.",
          points: [
            "Nothing a worker owns is addressable by another worker through the instruction set.",
            "There are no threads, mutexes or ambient shared memory in the instruction set. Cooperation happens by message and by handing over ownership.",
          ],
        },
        {
          title: "Kernel",
          status: "working",
          body: "A kernel is one loaded program image. Its first entry block is the kernel's own control code, and up to 255 further entry blocks are workers, so a kernel holds at most 256 workers. The kernel starts workers and coordinates them. Each kernel also gets its own handle table for shared objects.",
        },
        {
          title: "Process",
          status: "working",
          body: "A process groups one or more kernels under one process ID, with an owner and a privilege level. A process that is spawned is registered but inactive until it is explicitly activated, and only then are its kernels given time to run.",
        },
      ],
    },
    {
      kind: "text",
      heading: "Pipeline computing",
      paragraphs: [
        "Elara programs are built as pipelines. A worker that has finished its stage hands the object it holds to the next worker with a single instruction, next within a kernel or far_next across kernels, and goes back to waiting for its next message. The hand-over is zero-copy: ownership of the same bytes moves, and the giver loses access. A chain of these hand-overs is a pipeline, and data flows through it continuously.",
        "There are no locks in a pipeline, because at every moment exactly one worker owns the data, so there is nothing to contend for. A stage does not wait for the stage after it to finish its work. Each worker is an independent loop, and the machine moves the object between them.",
        "Blocking calls, which wait for a reply, are in the instruction set for convenience and for code that reads like ordinary request and reply. They are optional. A pure pipeline never uses them, and writing one that way is possible today. It simply takes more care from a human programmer than request-and-reply code does.",
      ],
    },
    {
      kind: "cards",
      heading: "What makes the flow safe",
      cards: [
        {
          title: "Ownership instead of locks",
          status: "working",
          body: "Mutual exclusion comes from the memory model, not from lock instructions. The instruction set has no mutex, and only the current owner can touch a shared object.",
        },
        {
          title: "Bounded buffers, not unbounded queues",
          status: "working",
          body: "Every hop has a fixed-size inbox, and nothing buffers without limit. A hand-over into a full inbox is a fault for the sender, not a wait, so a pipeline has to be sized and paced for the flow it carries. Signals between kernels differ: they wait briefly and can follow a selectable try or drop policy instead. In both cases a message is never lost silently.",
        },
        {
          title: "Cheap hand-offs",
          status: "working",
          body: "The project measures a hand-over between workers in one kernel at a few microseconds on its development machine, and the scheduler can run the receiving worker directly instead of waking another thread. See Verification for the figures and their caveats.",
        },
        {
          title: "Built to carry forward",
          status: "planned",
          body: "The design intent is that programs written this way carry forward to future machines that execute pipelines natively, because a program names stages and hand-overs and never threads or cores. The virtual machine implements the model today, and native execution is future work.",
        },
      ],
    },
    {
      kind: "diagram",
      id: "pipeline",
    },
    {
      kind: "cards",
      heading: "Scheduling",
      intro: "One scheduler is used in production, and a second is used for debugging.",
      cards: [
        {
          title: "Global thread pool",
          status: "working",
          body: "All kernels share one fixed pool of host threads. An idle thread claims a runnable worker, runs it for a bounded slice, and puts it back.",
          points: [
            "The pool defaults to one thread per online CPU (minimum four) and can be set explicitly.",
            "A worker runs at most 262,144 VM instructions per claim, and pending cross-kernel messages are re-checked every 256 instructions.",
            "At most half the pool (clamped between 4 and 16 threads) works on one kernel at once, so one busy kernel cannot take the whole machine.",
            "Three priority tiers: video, disk I/O and everything else. Higher tiers are served first; within a tier, kernels are served round-robin.",
          ],
        },
        {
          title: "Debug stepper",
          status: "working",
          body: "A synchronous scheduler that advances one instruction per worker per pass. It backs the debugger and the test harness, and makes interleavings reproducible.",
        },
        {
          title: "Fairness, not quotas",
          status: "partial",
          body: "Bounded time slices give every worker a share, but there is no CPU quota or watchdog. A worker that loops forever keeps being given its share. Resource limits per process are not defined yet.",
        },
      ],
    },
    {
      kind: "cards",
      heading: "Atomic tasks: bulk compute",
      intro: "Large, regular computations such as matrix work are written as atomic tasks.",
      cards: [
        {
          title: "How they run",
          status: "working",
          body: "An atomic task is a block of EPA code launched by a worker and executed in parallel items by the VM's own interpreter on a separate CPU pool. The launch is asynchronous, and the worker later waits for the result.",
          points: [
            "The task pool is sized to the machine's cores, up to 64 threads.",
            "A runaway guard faults an item after 2^28 instructions.",
            "While a task is dispatched, the handle table is frozen so items can read shared data without locking.",
          ],
        },
        {
          title: "Native task libraries and GPU backends",
          status: "planned",
          body: "Reference C implementations of some tasks exist, but they are compiled only into the unit-test runner. GPU execution of tasks is a stated goal and does not exist yet.",
        },
      ],
    },
    {
      kind: "cards",
      heading: "Determinism",
      cards: [
        {
          title: "What is exact, and what is not",
          status: "partial",
          body: "Arithmetic is exact where the design says so: 32-bit float operations use a fixed order without fused multiply-add, and the 128-bit float type is a pure integer implementation that is identical on every host. A few 64-bit float functions call the host's math library and are not bit-reproducible across hosts. Thread interleaving under the multi-threaded pool is not deterministic; the single-step scheduler exists to make it so for testing.",
        },
      ],
    },
    {
      kind: "table",
      heading: "Execution backends",
      intro: "Where the instruction set can run, and how far each has got.",
      columns: ["Backend", "What it is", "State"],
      rows: [
        ["Host interpreter", "The C virtual machine. Runs Elara OS and all applications today.", "Working"],
        ["Debug stepper", "Synchronous single-step scheduler for the debugger and tests.", "Working"],
        ["VHDL hardware model", "A simulated hardware implementation of the same instruction set. See Silicon.", "Partial: simulation only"],
        ["GPU / CUDA", "Described in design documents as the long-term target. The code is a compile-only smoke test.", "Planned"],
        ["Just-in-time compiler", "No JIT exists. Speed so far comes from interpreter tuning and compiler optimization.", "Not started"],
      ],
    },
    {
      kind: "callout",
      title: "Reading the project documents",
      body: "Elara's internal design notes include several ambitious documents written before the code. Where they disagree with the implementation, this site follows the implementation as of toolchain build 61 (November 2026).",
    },
  ],
};

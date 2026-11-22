import type { ArchPage } from "./types";

export const messaging: ArchPage = {
  slug: "messaging",
  nav: "Messaging",
  title: "Processes and messaging",
  headline: "Everything crosses a boundary as a message.",
  lede:
    "Programs never share memory implicitly and never make system calls. They send bounded messages, and the machine decides who may send to whom.",
  teaser: "Signals, routing, queues, processes, faults and the device boundary.",
  blocks: [
    {
      kind: "layers",
      heading: "Where it sits in the stack",
      layers: [
        { name: "Applications", detail: "Each app is its own process: desktop apps, command-line tools and services.", tone: "vm" },
        { name: "Elara OS authorities", detail: "Display, input, storage, network, users, processes: ordinary EPA programs that own one thing each and answer messages.", tone: "vm" },
        { name: "EPA virtual machine", detail: "Instruction set, scheduler, handles and shared records, signals and access lists, process registry, fault monitor, TPM model, video controller.", tone: "vm" },
        { name: "Host layer", detail: "C++ host application, a Python virtual I/O chipset, and the host operating system.", tone: "host" },
        { name: "Hardware model", detail: "A VHDL model of the same machine behind the same chip protocol. Simulation only today.", tone: "future" },
      ],
      caption: "The virtual machine is the reference. The hardware model mirrors it, and the project keeps a list of where the two intentionally differ.",
    },
    {
      kind: "cards",
      heading: "Messages",
      cards: [
        {
          title: "Signals",
          status: "working",
          body: "A signal sends a bounded copy of some bytes to a named worker in another kernel. The receiver gets a copy, never a pointer. For large data, the zero-copy hand-over from the Memory page moves ownership instead.",
        },
        {
          title: "Blocking calls",
          status: "working",
          body: "A call waits for a reply. It is a convenience for code that reads like request and reply, and it is optional: pure pipeline designs avoid it. Only the worker that was actually asked can answer, and a call can be answered once. If the callee's process is retired, its waiters are woken. Blocking calls have no timeout of their own.",
        },
        {
          title: "Who sent it",
          status: "working",
          body: "The virtual machine stamps every message with the sender's kernel, worker, process ID and owner. The sender cannot choose or alter these fields.",
        },
      ],
    },
    {
      kind: "cards",
      heading: "Routing and access",
      cards: [
        {
          title: "No router to trust",
          status: "working",
          body: "There is no routing component. Sending resolves the target in the virtual machine itself: registry lookup by name, a check that sender and receiver are allowed to talk across hypervised groups, then the target's access list and the choice of worker.",
        },
        {
          title: "Access lists",
          status: "working",
          body: "A kernel can declare which callers may reach which of its workers, and the machine refuses everyone else at the moment of sending. A denied send faults the sender. Changing access lists at run time requires privilege.",
          points: [
            "Services are expected to declare a list for their workers.",
            "Names are matched by the process registry, so service logic still matters. The access list is one layer of the design, and not the only one.",
          ],
        },
        {
          title: "Privilege",
          status: "working",
          body: "Privilege starts at zero. Spawning and killing processes, administering access lists, setting video modes and binding TPM banks all require a high privilege level, and a program cannot raise its own.",
        },
      ],
    },
    {
      kind: "diagram",
      heading: "What happens to a message",
      id: "message-path",
    },
    {
      kind: "cards",
      heading: "Queues and backpressure",
      cards: [
        {
          title: "Bounded everywhere",
          status: "working",
          body: "Each worker has a pending queue of 1,024 messages and an inbox ring (256 words by default, which holds a few dozen small messages). A sender that overfills a target is blamed, so a program that floods another harms itself. A hand-over with next into a full inbox faults the sender at once. A signal to another kernel waits up to about 200 ms and then faults, unless the sender chose a try or drop policy, which never waits.",
        },
      ],
    },
    {
      kind: "cards",
      heading: "Process lifecycle and faults",
      cards: [
        {
          title: "Spawn, activate, retire",
          status: "working",
          body: "A new process is registered as staged. Only after an explicit activation are its kernels admitted to the scheduler. When a process ends, one retire path removes it from the registry, clears its fault state and its shared records, wakes anyone waiting on it, and notifies the operating system.",
        },
        {
          title: "Classified faults",
          status: "working",
          body: "An illegal operation raises a classified fault. There are three policies. A fault that the program cannot recover from terminates that process, and a process can register a handler with a decision deadline (5 seconds by default) so that a silent handler cannot leave a worker parked forever. Each process keeps its last 32 fault records.",
        },
        {
          title: "Hypervised groups",
          status: "partial",
          body: "Processes can be placed in hypervised groups (process IDs 2000 to 3999), each reporting to a hypervisor service. A send between groups raises an isolation fault. The check is present in the code, but the project has not yet written a direct test for it.",
        },
      ],
    },
    {
      kind: "cards",
      heading: "Reaching devices",
      cards: [
        {
          title: "No syscalls, no raw access",
          status: "working",
          body: "A program reaches the outside world by messaging an operating-system authority that owns the device. At the edge of the virtual machine, a small set of channels carries data out and in: signals to the host, host-injected input, 32-byte chip-protocol packets over a local connection, and frames published through shared records.",
        },
        {
          title: "Chip and host services",
          status: "partial",
          body: "Today the I/O chipset is a Python program. A matching hardware chipset is part of the silicon design and is not built.",
        },
      ],
    },
    {
      kind: "table",
      heading: "Limits at a glance",
      columns: ["Item", "Value"],
      rows: [
        ["Pending messages per worker", "1,024"],
        ["Default inbox ring per worker", "256 words"],
        ["Wait before a blocked cross-kernel sender faults", "about 200 ms (none for next, none with try or drop)"],
        ["Fault decision deadline", "5,000 ms (configurable)"],
        ["Fault records per process", "32"],
        ["Hypervised process IDs", "2000 to 3999"],
        ["Privilege needed for system operations", "100"],
      ],
      note: "No per-message size cap, per-process quota, or blocking-call timeout is defined yet.",
    },
  ],
};

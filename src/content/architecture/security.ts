import type { ArchPage } from "./types";

export const security: ArchPage = {
  slug: "security",
  nav: "Security",
  title: "Security model",
  headline: "Isolation as a property of the machine's shape.",
  lede:
    "Most systems add walls around a shared memory space. Elara starts from the other end: no program has any instruction that can name another program's memory, so there is nothing shared to defend by default.",
  teaser: "The mechanisms, the evidence, and what we do not claim.",
  blocks: [
    {
      kind: "callout",
      title: "The honest summary",
      body: "Designed so that programs cannot reach one another. Enforced today by the virtual machine's guard code. Tested extensively by the project. Not proven, not independently audited, and not yet in silicon.",
    },
    {
      kind: "cards",
      heading: "Six mechanisms, one idea",
      intro: "Each mechanism is implemented in the virtual machine and covered by tests. They are layered so that no single one carries the whole argument.",
      cards: [
        {
          title: "1. Private worker state",
          status: "working",
          body: "Each worker has its own registers, locals, byte arena and hidden call stack. There are no raw pointers and no instruction that names another worker's state.",
        },
        {
          title: "2. Handles that expire",
          status: "working",
          body: "Shared memory is reached only through generation-stamped handles in a per-kernel table. Stale, forged and cross-kernel handles are refused, and range checks are overflow-safe.",
        },
        {
          title: "3. One owner, zero-filled",
          status: "working",
          body: "A shared object has a single owning worker, non-owners are refused, and hand-over strips the giver's access. New allocations arrive zero-filled.",
        },
        {
          title: "4. Copies, never pointers",
          status: "working",
          body: "Programs communicate by bounded copies. The virtual machine, not the message, records who sent it, and access lists are enforced at the moment of sending.",
        },
        {
          title: "5. Authority that cannot be claimed",
          status: "working",
          body: "Privilege starts at zero and a program cannot raise its own. System-level operations such as spawning, killing and changing access lists require a privilege level that is granted from outside.",
        },
        {
          title: "6. Faults stay where they happen",
          status: "working",
          body: "Illegal operations raise classified faults that are handled per worker or per process. Queues are bounded and the sender is blamed, and the call stack's control data is invisible to the program.",
        },
      ],
    },
    {
      kind: "cards",
      heading: "From the instruction set to the desktop",
      cards: [
        {
          title: "Applications have no system calls",
          status: "working",
          body: "Each Elara application is a packed image loaded as its own process. It reaches the operating system only by messaging services, such as the filesystem, process, network, window and user authorities, which see the machine-stamped identity of every caller.",
          points: [
            "The authorities are trusted code and part of the trusted base.",
            "The browser, terminal, editor and development tools are ordinary applications written in the Elara language. A web page's script runs inside the browser, which runs inside the machine's isolation, with no native escape hatch outside the virtual machine.",
          ],
        },
        {
          title: "Code admission",
          status: "partial",
          body: "The process authority can verify developer signatures before launch. By default, signed images are checked and unsigned images still run, and the developer certificate authority is a development placeholder. Mandatory signing is not enforced yet.",
        },
      ],
    },
    {
      kind: "stats",
      heading: "What the tests say",
      items: [
        { value: "391", label: "designed-to-fail fault probes (11,098 generated instances)" },
        { value: "146", label: "positive control programs" },
        { value: "228", label: "C unit tests" },
        { value: "76", label: "Security Test Centre probes" },
      ],
      note: "Last measured on 21 to 22 November 2026 by running the project's prebuilt test binaries: 11,083 of 11,098 generated fault instances passed (15 failures that the project has not yet diagnosed or are stale probes), 218 of 218 C unit tests passed on the runner that was built, and the Security Test Centre host harness passed 14 of 14 checks, covering 70 denial subtests. See Verification for what these do and do not establish.",
    },
    {
      kind: "list",
      heading: "What we do not claim",
      intro: "Security claims need edges. These are the ones this site does not make.",
      items: [
        "That Elara is unhackable, immune, or provably secure. The evidence is tests and design, not formal proof or an independent audit.",
        "That isolation is hardware-enforced today. It is enforced by the software virtual machine. The same rules are the design intent for silicon, and a hardware model matches the virtual machine in simulation, with some enforcement not yet shown there.",
        "That one application can never slow another. The scheduler is fair, but there are no CPU or memory quotas yet.",
        "That freed memory is wiped. Allocations arrive zero-filled, but memory is not scrubbed when it is freed.",
        "That only signed code runs. Signature checking exists, but it is not mandatory by default.",
        "That the virtual machine is free of defects. The project's own test suite has found and fixed real ones, including privilege escalations, which is why it exists.",
      ],
    },
    {
      kind: "text",
      heading: "Where this is enforced",
      paragraphs: [
        "Everything above is enforced by the C virtual machine. A bug in that interpreter is a bug in the boundary, which is why the project invests in probes that are designed to fail: each one attempts an illegal operation and passes only if the machine raises the specific fault. The goal of the silicon work is to move the same rules into hardware, where they cannot be bypassed by a defect in host software. See the Silicon page for how far that has got.",
      ],
    },
  ],
};

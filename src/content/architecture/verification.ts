import type { ArchPage } from "./types";

export const verification: ArchPage = {
  slug: "verification",
  nav: "Verification",
  title: "Verification and status",
  headline: "Measured, with the edges marked.",
  lede:
    "Elara's claims come with their evidence. This page lists what is counted, how it is tested, what the tests do not establish, and the terms under which the project is shared.",
  teaser: "Test counts, benchmarks, licensing and what is still open.",
  blocks: [
    {
      kind: "stats",
      heading: "Counted from the source",
      items: [
        { value: "184", label: "instruction table entries" },
        { value: "43,879", label: "lines of C in the virtual machine" },
        { value: "815", label: "operating system source files in E (about 1.0M lines)" },
        { value: "559", label: "hardware description files (about 293k lines)" },
      ],
      note: "Counted on 22 November 2026 at toolchain build 61, from the project's repository. The repository has about 4,100 commits since 28 April 2026.",
    },
    {
      kind: "table",
      heading: "How it is tested",
      columns: ["Layer", "What it is", "Size"],
      rows: [
        ["C unit tests", "Native tests of the virtual machine's memory, handles, pools and scheduler pieces.", "228 tests"],
        ["Fault probes", "Programs that try an illegal operation and pass only if the machine raises the specific fault. Many are generated fuzz variants.", "391 probe files, 198 of them fuzz templates"],
        ["Positive controls", "Programs that must run cleanly, to prove the probes fail for the right reason.", "146 files"],
        ["Language and toolchain tests", "Programs in the Elara language, mostly checking the self-hosted compiler, builder and command-line tools.", "1,274 files, of which 1,014 test the toolchain"],
        ["Security Test Centre", "A catalogue of attack probes for a running system, with a host harness that executes the denial cases.", "76 probes and 2 scans"],
        ["Operating system checks", "Checks that need a booted Elara OS: Python, shell and in-OS tests.", "133 external and 51 in-OS"],
        ["Hardware simulation", "Testbenches for each hardware component and composition, and cross-kernel parity programs against the virtual machine.", "See Silicon"],
      ],
      note: "The static lints for the instruction set and operand formats run as part of the build. Address and undefined-behavior sanitizer build profiles exist, but no continuous-integration system was found, so full-suite pass rates are what the developers last recorded.",
    },
    {
      kind: "cards",
      heading: "What the tests do not establish",
      cards: [
        {
          title: "Tested, not proven",
          status: "partial",
          body: "The probes are designed to fail and have found real defects, which were fixed. They are not a formal proof, and the project has not had an independent security audit.",
        },
        {
          title: "Virtual machine, not silicon",
          status: "partial",
          body: "The security tests run the software virtual machine. The hardware model is verified separately and some enforcement is not yet shown there.",
        },
        {
          title: "Some results are pending",
          status: "partial",
          body: "A recorded run of every Security Test Centre probe on a fully booted Elara OS is still to come, and a small number of fault-probe instances currently fail and are being triaged.",
        },
      ],
    },
    {
      kind: "table",
      heading: "Performance, as the project measured it",
      intro: "These are developer measurements from the project's own documents. Compare only against runs on the same machine.",
      columns: ["Measurement", "Result", "Notes"],
      rows: [
        ["Interpreter cost per instruction", "about 30 ns, down from about 190 ns", "September 2026, after interpreter tuning. Not re-measured since the later instruction-set changes."],
        ["Worker-to-worker hand-off", "about 7 µs (3.8 µs immediate)", "100,000 round trips through one kernel."],
        ["Hand-off across kernels", "about 17 µs", "Same method."],
        ["Atomic task launch cost", "about 9.8 µs per single item, 0.2 µs in blocks of 64", "65,536 near-empty items."],
        ["Compiled code density", "at or below the instruction count of x86 compiled with gcc -O2 on the project's benchmark kernels", "This compares executed instruction counts, not time."],
      ],
      note: "These figures describe the interpreter on the developers' own hardware and are not a claim about absolute speed. Results for large-model inference are left out because they predate later changes and have not been re-measured.",
    },
    {
      kind: "cards",
      heading: "Terms and status",
      cards: [
        {
          title: "Licence",
          status: "working",
          body: "Elara is proprietary: all rights are reserved, and it is not open source or free software. The instruction set, opcodes and semantics are separately designated a protected architecture. There is no public contribution process yet.",
        },
        {
          title: "Stability",
          status: "working",
          body: "The virtual machine is out of its alpha stage: new work is now stability and security, and the instruction set is stable but not frozen. The project's own checklist records 748 completed items and 156 open ones, and the operating system's secure-update gate for a public alpha is not met yet.",
        },
        {
          title: "Dates",
          status: "planned",
          body: "The project documents no release dates, and neither does this site.",
        },
      ],
    },
  ],
};

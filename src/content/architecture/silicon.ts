import type { ArchPage } from "./types";

export const silicon: ArchPage = {
  slug: "silicon",
  nav: "Silicon",
  title: "Silicon",
  headline: "A hardware design that exists in simulation.",
  lede:
    "Elara is designed to run in hardware. The virtual machine is the reference for how the machine behaves, and a hardware description of the same machine is being built and verified against it. This page says exactly how far that has got.",
  teaser: "The hardware design, and an honest status ladder.",
  blocks: [
    {
      kind: "table",
      heading: "The status ladder",
      intro: "From source code to a chip in someone's hands. Each rung has a different meaning, and we separate them on purpose.",
      columns: ["Stage", "Where it stands"],
      rows: [
        ["Hardware description (VHDL) exists", "Yes. About 160 components, 102 compositions and 60 interface packages."],
        ["Passes simulation", "The project's tracker records 156 of 160 components and 101 of 102 integrations as passed (26 October 2026). One integration is recorded as failed."],
        ["Matches the virtual machine", "18 of 18 cross-kernel test programs match the virtual machine in full in simulation (20 November 2026). 143 of 146 instructions were verified through the integrated core at the project's last table audit, which has since fallen behind the instruction set."],
        ["Synthesizes and fits an FPGA", "Only a front-end synthesis probe. No place-and-route or timing results."],
        ["Runs on an FPGA board", "No evidence in the project."],
        ["Boots the real Elara OS in hardware or its model", "Not yet. The boot harness uses mocked milestones, and the real operating system boots on the virtual machine."],
        ["Fabricated chip", "No. The project documents no foundry, process node, tape-out or die size."],
      ],
      note: "These are the project's own records, taken from its committed documents as of 22 November 2026, and were not re-run for this page. This site states no silicon schedule because the project documents none.",
    },
    {
      kind: "cards",
      heading: "The design",
      cards: [
        {
          title: "Core layout",
          status: "partial",
          body: "The first FPGA target is eight slim core slots, with two full-width engines bonded to slots 0 and 1. The hardware tree is built component by component and does not yet define one unified processor.",
        },
        {
          title: "Memory hierarchy",
          status: "partial",
          body: "Three tiers: core-adjacent L1, L2 for worker-context RAM, and a global on-chip L3 SRAM that holds the shared-record store and video memory with no spill to DRAM. Each running core owns exactly one memory bank binding. The project's stated targets are 128 MiB for the first FPGA and 16 GiB for a first commercial chip. External DRAM is a temporary single channel, and no memory part is chosen.",
        },
        {
          title: "Chip-to-chip links",
          status: "partial",
          body: "Chips talk over eUCI, a protocol layer designed for Elara on top of UCIe, with a daisy-chain topology verified in simulation. The physical UCIe link is not designed: the vendor adapter and physical layer are still to be selected.",
        },
        {
          title: "Boot trust and secure devices",
          status: "partial",
          body: "Boot-time trust is a hash comparison against a value held by a TPM, mirrored in component tests. Secure devices are specified as a USB protocol whose device side is intended for FPGAs, and there is no hardware description for it yet.",
        },
        {
          title: "Intentional differences",
          status: "working",
          body: "The project keeps a written list of where the hardware model differs from the virtual machine on purpose: timing authority, the clock, run length, worker capacity, where full-width instructions are placed, and the video path. The virtual machine remains the authority on behavior and is always the recovery path.",
        },
      ],
    },
    {
      kind: "callout",
      title: "Why the virtual machine comes first",
      body: "Building the machine as software first gave the project a complete, testable reference for the instruction set, the memory rules and the operating system. The hardware work then has a precise target, and every simulation can be compared against it. The cost is that today's security guarantees are the virtual machine's, and the hardware has to earn each one again.",
    },
  ],
};

# Document 3: ElevenLabs Narration (DRAFT v1)

Status: **DRAFT FOR APPROVAL.** Nothing downstream (timings, storyboard, video generation) starts until this script is approved. Prepared 2026-11-21.

Subject: *Why Elara is so secure.* Voice: calm, low, unhurried. Style: premium product storytelling with the credibility of an engineering documentary.

## How every line was checked

- Each spoken claim maps to a claim ID in Document 2, where its source, test evidence and limits are recorded.
- The script states only what the evidence supports. It never says "unhackable", "provably secure", "hardware-enforced" as a present fact, "wiped", or "only signed code runs". Where Elara is *designed to* do something, the script says "designed", and where silicon is meant, it says "being designed".
- Sections 9 and 11 contain the honest caveats in the narrator's voice ("tested, not proven"; "today, these rules are enforced by the virtual machine"). They are deliberate: they make the other claims more believable, and they keep the commercial inside what the evidence can defend.

## Overview

| # | Section | Words | Est. duration |
|---|---|---|---|
| 1 | The Problem With Shared Trust | 69 | 0:30 |
| 2 | A Different Starting Point | 84 | 0:40 |
| 3 | A World Without Addresses | 81 | 0:35 |
| 4 | One Owner at a Time | 53 | 0:25 |
| 5 | Messages, Not Memory | 70 | 0:30 |
| 6 | The Guest List | 62 | 0:30 |
| 7 | Authority Cannot Be Claimed | 60 | 0:30 |
| 8 | When Something Goes Wrong | 73 | 0:35 |
| 9 | Proof by Attack | 81 | 0:35 |
| 10 | An Ordinary Desktop | 77 | 0:35 |
| 11 | Security as Foundation | 77 | 0:35 |
| | **Total** | **787** | **about 6:00** |

Durations assume a slow documentary pace (about 2.3 words per second) plus a short breath at each section start and a pause between paragraphs. They are estimates; precise timings come from the generated audio, in Phase 4 after approval.

## Production notes for ElevenLabs

- **Generate each section as a separate clip.** Paste only the text in the code block. Paragraph breaks (blank lines) are intended pauses.
- **Leave about one second of silence** at the start and end of each clip; trim in the edit.
- **Pronunciation:** the closing line says "Elara Parallel Assembly". "Elara" is used throughout; please confirm how you want it pronounced, and I will add a phonetic spelling for ElevenLabs if needed. "EPA" is not spoken anywhere in this draft.
- **Consistency:** use the same voice, model and settings for all 11 clips, and regenerate any single clip rather than the whole sequence.
- **Music and sound** are intentionally not in the script. They belong in the edit.

---

## Section 1 of 11: The Problem With Shared Trust

**Estimated duration:** 0:30 (69 words)

**Spoken narration** (paste exactly this text into ElevenLabs):

```
Most of the computers we use were designed for a world of trust. Programs live side by side, sharing one machine, and security is added afterwards. Another layer. Another patch. Another wall, around rooms that were never truly separate.

And so a single flaw, in a single program, can become a path to everything else.

We have become very good at repairing that. We have never stopped needing to.
```

**Technical mechanism explained:** Framing only: protection added to a shared system, as opposed to isolation by construction. No Elara claim is made in this section.

**Evidence:** None (context) in Document 2.

**Visual animation suggestion:** Black frame. A tight, precise grid of identical pale rectangles, edge to edge, fills the screen: many programs, one space. One rectangle flickers. Hairline cracks travel across the grid, rectangle to rectangle, in silence. Slow push-in; no glow or particles.

---

## Section 2 of 11: A Different Starting Point

**Estimated duration:** 0:40 (84 words)

**Spoken narration** (paste exactly this text into ElevenLabs):

```
Elara begins somewhere else.

Not with a machine that programs share, and a wall added to keep them apart. But with a machine in which nothing is shared at all, unless it is deliberately given.

Every program runs as its own private world. Its own memory. Its own state. Its own identity. And at the lowest level of the system, there is no instruction that can reach into another program's world.

The separation is not a feature. It is the shape of the machine.
```

**Technical mechanism explained:** Private per-worker state; no raw addresses or pointers in the instruction set; each application is an isolated process with its own namespace and no system calls.

**Evidence:** C1, C18 in Document 2.

**Visual animation suggestion:** The grid parts. Each rectangle separates into its own sealed, thin-bordered cube with clear space around it, drifting apart a few degrees of arc. Nothing connects them. The camera holds still while the geometry reorganises, ending on a single cube centred in black.

---

## Section 3 of 11: A World Without Addresses

**Estimated duration:** 0:35 (81 words)

**Spoken narration** (paste exactly this text into ElevenLabs):

```
In most systems, memory is a map of addresses, and a program with the wrong address can read the wrong thing.

Elara programs do not navigate by address. They hold tickets.

Each ticket names one object, in one program's own table, and carries a number that changes the instant that object is freed. A forged ticket is refused. An old ticket is refused. And every access is checked against the object's boundaries, including the tricks designed to slip past the check.
```

**Technical mechanism explained:** Generation-stamped handles in a per-kernel table; stale and forged handles are refused; range checks written so that offset plus length can never wrap.

**Evidence:** C1, C2, C3 in Document 2.

**Visual animation suggestion:** Inside the cube, a slim silver tag with a small numeral hovers beside a block. The block is released and the numeral increments; the old tag turns hollow. A second, near-identical tag glides toward the block and stops at an exact, thin boundary line with a quiet tick.

---

## Section 4 of 11: One Owner at a Time

**Estimated duration:** 0:25 (53 words)

**Spoken narration** (paste exactly this text into ElevenLabs):

```
Every shared object has exactly one owner. Holding a valid ticket is not enough to touch it. The machine checks who is asking.

When an object must pass to another program, it is not copied and left open. It is handed over, and the giver loses it.

And new memory always arrives empty.
```

**Technical mechanism explained:** Single-owner discipline enforced on every raw load, store and block move; ownership hand-over detaches the object from the giver; allocations are zero-filled.

**Evidence:** C4, C5 in Document 2.

**Visual animation suggestion:** Two cubes. One object outlined in silver sits in the first. A thin line from the second cube reaches toward it and is refused at the surface. Then a slow hand-over: the object's outline dissolves in the first cube and re-forms in the second, a pale blue edge marking the new owner. Next to it, a new block materialises as a clean, blank, evenly lit panel.

---

## Section 5 of 11: Messages, Not Memory

**Estimated duration:** 0:30 (70 words)

**Spoken narration** (paste exactly this text into ElevenLabs):

```
So how do programs cooperate? They send messages.

A message is a copy, carried by the machine from one world to another. The receiver never gets a pointer into the sender's memory, and a flood of messages cannot grow without limit.

Most importantly, the machine itself writes the sender's identity onto every message. A program can claim anything inside its message. It cannot change who the machine says sent it.
```

**Technical mechanism explained:** Bounded copy-based messaging into a new object in the receiver's own table; bounded queues; sender identity stamped by the VM into metadata guest code can read but not write.

**Evidence:** C6, C7, C14 in Document 2.

**Visual animation suggestion:** A slip of light leaves cube A; the original stays put as a faint outline, and a copy travels along a thin line through a small central gate, where a precise silver seal is applied by the gate, not the sender. Cube A reaches toward the seal and the seal does not move.

---

## Section 6 of 11: The Guest List

**Estimated duration:** 0:30 (62 words)

**Spoken narration** (paste exactly this text into ElevenLabs):

```
A service can publish a guest list: exactly which programs may speak to which of its workers.

The check happens at the moment of sending, inside the machine. If a program is not on the list, nothing is delivered. The message never arrives. The sender is stopped.

And changing the list is itself a privileged act, one that ordinary programs cannot perform.
```

**Technical mechanism explained:** Per-target access lists enforced at send time; a denial faults the sender and queues nothing; run-time changes to access lists require privilege.

**Evidence:** C8, C9 in Document 2.

**Visual animation suggestion:** A cube with a small doorway and a fine ledger line beside it. Two sender cubes approach. One passes through cleanly. The other stops at the threshold and its edges dim as the line retracts. A third attempt to edit the ledger from an ordinary cube is refused with a single quiet pulse.

---

## Section 7 of 11: Authority Cannot Be Claimed

**Estimated duration:** 0:30 (60 words)

**Spoken narration** (paste exactly this text into ElevenLabs):

```
Privilege works the same way.

Every program starts with none. An application can ask for power in its own description, and the request is simply ignored. Only the trusted core of the system can hold elevated authority, and a program launched by a user is never given it.

A process cannot promote itself. It can only lower its own rank.
```

**Technical mechanism explained:** Privilege defaults to zero; declared privilege is a request capped by a loader ceiling that is non-zero only for the trusted boot image; spawned programs always run at zero; owner changes can only lower rank.

**Evidence:** C11 in Document 2.

**Visual animation suggestion:** A vertical scale from 0 to 100 drawn as a hairline gauge. Each application cube carries a small 0. One cube attempts to write 100 on itself; the numeral flickers and settles back to 0. At the top of the gauge, a single trusted cube holds its place, lit very slightly more than the rest.

---

## Section 8 of 11: When Something Goes Wrong

**Estimated duration:** 0:35 (73 words)

**Spoken narration** (paste exactly this text into ElevenLabs):

```
Things will go wrong. A program will attempt something it should not.

In Elara, the machine does not look away. It raises a classified fault, stops that program, and records what happened. By design, the failure stays with the program that caused it. Its neighbours keep running.

Programs waiting on a recovering program are released with an error, not left to hang. And a program that floods another with messages harms only itself.
```

**Technical mechanism explained:** Classified faults with fail-stop policy; with no handler, a resettable fault terminates only the faulting process; waiters on a rewound worker are released; queue overflow faults the sender, not the receiver.

**Evidence:** C12, C13, C14 in Document 2.

**Visual animation suggestion:** One cube takes a hairline fracture and dims; the surrounding cubes stay perfectly steady. A waiting cube receives a soft single pulse labelled with a plain 'no answer' mark. Then a stream of slips pours into one cube's queue until it reaches its edge, and the overflow turns back to the sender.

---

## Section 9 of 11: Proof by Attack

**Estimated duration:** 0:35 (81 words)

**Spoken narration** (paste exactly this text into ElevenLabs):

```
Claims of security are easy to make.

So Elara tests itself by attacking itself. Hundreds of probes are designed to fail, each one attempting a specific violation, and each expecting one exact response from the machine. Overflows. Forged identities. Stolen privileges.

In building this suite, real flaws were found and fixed. That is the point. It is tested, not proven, and we say so. But a system that attacks itself, and records what it finds, is one that can keep improving.
```

**Technical mechanism explained:** Designed-to-fail probe suites with exact-fault oracles (hundreds of probe files, thousands of generated instances), plus the Security Test Centre; the suite has found and fixed real defects. Tests are not proof.

**Evidence:** C17 in Document 2.

**Visual animation suggestion:** Real footage of the Security Test Centre running inside Elara OS, probe names scrolling with PASS lines, cut with a procedural shot: a thin probe line strikes a cube's boundary and is met by a single exact marker. A counter ticks up. The last frame holds a small typed line: tested, not proven.

---

## Section 10 of 11: An Ordinary Desktop

**Estimated duration:** 0:35 (77 words)

**Spoken narration** (paste exactly this text into ElevenLabs):

```
None of this asks you to give up the way you work.

Windows. Files. A terminal, a text editor, a browser, a development environment. They are ordinary applications, and each runs in its own private world. They reach the screen, the file system and the network only by asking the services that own them, and those services see who is really asking.

Even the scripts on a web page run inside the browser's world, not beside it.
```

**Technical mechanism explained:** Applications are isolated processes with no system calls; they reach the OS only through messages to authorities, which see the VM-stamped sender; the browser's script engine is itself an EPA library running inside the browser application.

**Evidence:** C18, C19 in Document 2.

**Visual animation suggestion:** Real Elara OS footage, unhurried: a window opens, a file is saved, a terminal runs a command, the browser loads a page. As each app appears, a hairline cube outline fades in around it. In the browser window, a smaller inner outline appears around the page content.

---

## Section 11 of 11: Security as Foundation

**Estimated duration:** 0:35 (77 words)

**Spoken narration** (paste exactly this text into ElevenLabs):

```
Today, these rules are enforced by the Elara Parallel Assembly virtual machine, the foundation on which Elara runs. And Elara's own silicon is being designed to carry the same principles into hardware.

It is a different way to build a computer. Not stronger walls around a shared space, but a machine where nothing is shared unless it is given.

Elara does not simply add security to computing. It is designed to make security part of computing's foundation.
```

**Technical mechanism explained:** Today's enforcement is in the software VM; the VHDL hardware model matches the VM in simulation but covers only part of the design, with route-access-list enforcement and the privilege ceiling not yet shown; no chip exists. Closing statement is thematic, not a technical claim.

**Evidence:** C21 (and the whole argument) in Document 2.

**Visual animation suggestion:** Pull back from the desktop through the cube layer to a single, precise, wireframe silhouette of a processor die outlined faintly, drawn as a design, not a product. It fades as the event horizon logo resolves on black. The closing line appears, set in white.

---

## Questions for review

1. **Tone of the caveats.** Sections 9 and 11 say "tested, not proven" and "today, enforced by the virtual machine". I recommend keeping both. If you would rather the commercial say less about limitations, the evidence limits what can be said instead (see Document 2, "Claims the narration must not make").
2. **Length.** The draft runs about the total above. Do you want it tighter (for example one 90-second cut) or longer?
3. **Section 1.** It describes conventional computing in general terms and makes no statistical claim. Do you want it to name specific classes of attack (for example memory-corruption exploits) to make it more concrete?
4. **Section 6** says a service *can* publish a guest list, because some services currently accept any sender. Would you prefer that nuance, or to hold the section until the access-list defaults are resolved (Document 2, open questions 2 and 3)?
5. **The closing line** is exactly as you specified. Say if you want a short spoken tag after it.
6. **Pronunciation of Elara.**

# ELARA — The Three-Minute Pitch (narration, English)

A short investor pitch for a short attention span, seeded from the other shows: the security show
(04-elevenlabs-voiceover-1-prompt.md), the hardware show (05-hardware-security-narration.md) and the
investor show (07-investor-narration.md). Focus: the Elara computer and its security; the future chip
only briefly. About 400 words, about three minutes (measured: 2.9 min English, 3.0 Spanish, 3.1 German). One slide = one clip. Parsed by
`scripts/gen-pitch-slides.py` (same format as the investor show).
Claims stay hedged as in the source shows ("designed to", "tested, not proven"). The chip is only a stated future
plan (slide 9, the user's wording of 2026-12-10), with no investment status. No closing call to invest
(the sales team makes the ask in person, the user, 2026-12-11); slide 10 is only a thank-you, in the user's words.
No payment terms either: the 60/40 build-to-order sentence was cut from slide 8 (audio trimmed, not re-recorded; the user, 2026-12-12).
Spanish and German: 08-pitch-narration-es.md / -de.md, same sentence counts per slide.

## Slide 01 — One Flaw Away

### On-screen text

**Most computers are one flaw away from everything.**

### Narration

Most computers were designed for a world of trust.

Programs share one machine, and security is added afterwards, layer after layer.

So a single flaw, in a single program, can become a path to everything else.

## Slide 02 — A Different Machine

### On-screen text

**Nothing is shared unless it is given.**

### Narration

Elara starts somewhere else.

It is a computer in which nothing is shared, unless it is deliberately given.

Every program runs as its own private world, with its own memory, its own state and its own identity.

At the lowest level of the system, there is no instruction that can reach into another program's world.

## Slide 03 — Tickets, Not Addresses

### On-screen text

**A forged ticket is refused. An old ticket is refused.**

### Narration

Elara programs do not wander through memory by address.

They hold tickets, and each ticket names exactly one object.

A forged ticket is refused. An old ticket is refused.

Every shared object has one owner, and when it is handed over, the giver loses it.

## Slide 04 — The Machine Signs Every Message

### On-screen text

**Identity is written by the machine, not claimed by the program.**

### Narration

Programs cooperate by sending messages, and the machine itself writes the sender's identity onto every one.

A service decides exactly who may speak to it, and the check happens inside the machine.

Authority cannot be claimed either.

Every program starts with none, and no program can promote itself.

## Slide 05 — Contain, Then Prove

### On-screen text

**A failure stays with the program that caused it.**

### Narration

When something goes wrong, the machine stops that program and records what happened.

By design, the failure stays where it started, and its neighbours keep running.

And Elara tests itself by attacking itself, with hundreds of probes that each expect one exact refusal.

It is tested, not proven, and we say so.

## Slide 06 — Trust at a Physical Boundary

### On-screen text

**The ability to compute is not the authority to communicate.**

### Narration

Elara goes further, down to the hardware.

Its core is designed to have no direct path to the internet.

Communication passes through a trusted hardware adapter, paired by the user, and protected by an encrypted tunnel.

And the user keeps the final authority: to disconnect it physically.

## Slide 07 — An Ordinary Way to Work

### On-screen text

**Windows, files, a browser. On the desk and in the hand.**

### Narration

None of this asks people to change the way they work.

Windows, files, a terminal, a browser and a development environment, each in its own private world.

The same applications can open on a desktop screen or a handheld one.

## Slide 08 — The Business: Elara Computers

### On-screen text

**A computer company from day one.**

### Narration

Elara Computers builds and sells the machines.

It starts with professional and enterprise customers: secure desktops, workstations and enterprise mainframes.

A business can add an Elara mainframe and keep its existing computers as thin clients.

And it uses established processors, so it does not wait for new silicon.

## Slide 09 — Looking Ahead: An Elara Chip

### On-screen text

**Future plans: a chip for native Elara Parallel Assembly execution.**

### Narration

Looking further ahead, there are plans to propose developing a chip for native Elara Parallel Assembly execution.

## Slide 10 — Thank You

### On-screen text

**Thank you for watching.**

### Narration

Thank you for watching this introductory slide show of the Elara platform.

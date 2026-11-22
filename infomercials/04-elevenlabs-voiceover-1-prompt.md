# Voice-over 1: ElevenLabs prompt for the slide show

Source: Document 3 (DRAFT v1), unchanged except for pause tags. One section = one slide = one clip.

## 1. Voice (Voice Design prompt)

Paste into ElevenLabs > Voices > Voice Design:

```
A calm, mature narrator with a low, warm voice and a neutral international English accent. Measured and unhurried, like a premium engineering documentary: confident without selling, precise without sounding technical, with clean diction and natural pauses. Close-microphone studio recording, no reverb, no background noise, no music.
```

Generate the previews, pick one, and save it as `Elara Narrator`. Use this voice for every clip in this voice-over and for the videos later, so the series sounds like one narrator.

## 2. Settings (same for all 11 clips)

| Setting | Value |
|---|---|
| Model | Eleven Multilingual v2 (it honours the `<break>` tags below) |
| Stability | 0.55 |
| Similarity | 0.80 |
| Style exaggeration | 0.15 |
| Speaker boost | on |
| Speed | 0.92 |
| Output | MP3 44.1 kHz 192 kbps (or WAV if you plan to edit) |

Name the files `vo1-slide-01.mp3` to `vo1-slide-11.mp3`. Each slide in the slide show advances when its clip ends.

**Pronunciation of "Elara" (confirmed):** IPA **/ɛˈlɑːrə/**, "E" as in *echo*, then "Lara". Keep it as a rule in your pronunciation dictionary and use the same model you confirmed it on for every clip.

## 3. Clips (paste each block on its own)

### Slide 1: The Problem With Shared Trust
```
Most of the computers we use were designed for a world of trust. Programs live side by side, sharing one machine, and security is added afterwards. Another layer. Another patch. Another wall, around rooms that were never truly separate. <break time="1.2s" />

And so a single flaw, in a single program, can become a path to everything else. <break time="1.2s" />

We have become very good at repairing that. We have never stopped needing to.
```

### Slide 2: A Different Starting Point
```
Elara begins somewhere else. <break time="1.0s" />

Not with a machine that programs share, and a wall added to keep them apart. But with a machine in which nothing is shared at all, unless it is deliberately given. <break time="1.0s" />

Every program runs as its own private world. Its own memory. Its own state. Its own identity. And at the lowest level of the system, there is no instruction that can reach into another program's world. <break time="1.2s" />

The separation is not a feature. It is the shape of the machine.
```

### Slide 3: A World Without Addresses
```
In most systems, memory is a map of addresses, and a program with the wrong address can read the wrong thing. <break time="1.0s" />

Elara programs do not navigate by address. They hold tickets. <break time="1.0s" />

Each ticket names one object, in one program's own table, and carries a number that changes the instant that object is freed. A forged ticket is refused. An old ticket is refused. And every access is checked against the object's boundaries, including the tricks designed to slip past the check.
```

### Slide 4: One Owner at a Time
```
Every shared object has exactly one owner. Holding a valid ticket is not enough to touch it. The machine checks who is asking. <break time="1.0s" />

When an object must pass to another program, it is not copied and left open. It is handed over, and the giver loses it. <break time="1.0s" />

And new memory always arrives empty.
```

### Slide 5: Messages, Not Memory
```
So how do programs cooperate? They send messages. <break time="1.0s" />

A message is a copy, carried by the machine from one world to another. The receiver never gets a pointer into the sender's memory, and a flood of messages cannot grow without limit. <break time="1.0s" />

Most importantly, the machine itself writes the sender's identity onto every message. A program can claim anything inside its message. It cannot change who the machine says sent it.
```

### Slide 6: The Guest List
```
A service can publish a guest list: exactly which programs may speak to which of its workers. <break time="1.0s" />

The check happens at the moment of sending, inside the machine. If a program is not on the list, nothing is delivered. The message never arrives. The sender is stopped. <break time="1.0s" />

And changing the list is itself a privileged act, one that ordinary programs cannot perform.
```

### Slide 7: Authority Cannot Be Claimed
```
Privilege works the same way. <break time="1.0s" />

Every program starts with none. An application can ask for power in its own description, and the request is simply ignored. Only the trusted core of the system can hold elevated authority, and a program launched by a user is never given it. <break time="1.0s" />

A process cannot promote itself. It can only lower its own rank.
```

### Slide 8: When Something Goes Wrong
```
Things will go wrong. A program will attempt something it should not. <break time="1.0s" />

In Elara, the machine does not look away. It raises a classified fault, stops that program, and records what happened. By design, the failure stays with the program that caused it. Its neighbours keep running. <break time="1.0s" />

Programs waiting on a recovering program are released with an error, not left to hang. And a program that floods another with messages harms only itself.
```

### Slide 9: Proof by Attack
```
Claims of security are easy to make. <break time="1.0s" />

So Elara tests itself by attacking itself. Hundreds of probes are designed to fail, each one attempting a specific violation, and each expecting one exact response from the machine. Overflows. Forged identities. Stolen privileges. <break time="1.0s" />

In building this suite, real flaws were found and fixed. That is the point. It is tested, not proven, and we say so. But a system that attacks itself, and records what it finds, is one that can keep improving.
```

### Slide 10: An Ordinary Desktop
```
None of this asks you to give up the way you work. <break time="1.0s" />

Windows. Files. A terminal, a text editor, a browser, a development environment. They are ordinary applications, and each runs in its own private world. They reach the screen, the file system and the network only by asking the services that own them, and those services see who is really asking. <break time="1.0s" />

Even the scripts on a web page run inside the browser's world, not beside it.
```

### Slide 11: Security as Foundation
```
Today, these rules are enforced by the Elara Parallel Assembly virtual machine, the foundation on which Elara runs. And Elara's own silicon is being designed to carry the same principles into hardware. <break time="1.2s" />

It is a different way to build a computer. Not stronger walls around a shared space, but a machine where nothing is shared unless it is given. <break time="1.5s" />

Elara does not simply add security to computing. It is designed to make security part of computing's foundation.
```

## 4. Checking the takes

- Listen for consistent loudness and pace between clips; regenerate a single clip rather than the whole set.
- If a line sounds rushed, lower Speed to 0.88 for that clip only, or lengthen its break.
- Expected total: about 6.4 minutes (787 words); see the timing sheet below.

## 5. Timing sheet

The slide show is cued to these estimates (about 2.4 words per second at Speed 0.92, plus the break tags). Each slide advances when its clip ends, and captions follow the sentence starts scaled to the real clip length. The animations run on the fixed times below, so **a clip within ±10% of its target keeps the pictures on their words**. Check each clip's length after generating it; if one is well off, adjust Speed for that clip, or send me the clips and I will re-cue the scenes to the real audio.

| Slide | Target length | Accept |
|---|---|---|
| 1 The Problem With Shared Trust | 34.4 s | 31–38 s |
| 2 A Different Starting Point | 42.0 s | 38–46 s |
| 3 A World Without Addresses | 38.5 s | 35–42 s |
| 4 One Owner at a Time | 26.4 s | 24–29 s |
| 5 Messages, Not Memory | 33.9 s | 31–37 s |
| 6 The Guest List | 30.1 s | 27–33 s |
| 7 Authority Cannot Be Claimed | 29.3 s | 26–32 s |
| 8 When Something Goes Wrong | 35.6 s | 32–39 s |
| 9 Proof by Attack | 39.9 s | 36–44 s |
| 10 An Ordinary Desktop | 36.8 s | 33–40 s |
| 11 Security as Foundation | 37.1 s | 33–41 s |
| **Total** | **6.4 min** | |

### Slide 1: The Problem With Shared Trust (34.4 s)

- `0:00.3` Most of the computers we use were designed for a world of trust.
- `0:06.2` Programs live side by side, sharing one machine, and security is added afterwards.
- `0:12.0` Another layer.
- `0:13.3` Another patch.
- `0:14.6` Another wall, around rooms that were never truly separate.
- `0:19.7` And so a single flaw, in a single program, can become a path to everything else.
- `0:27.6` We have become very good at repairing that.
- `0:31.4` We have never stopped needing to.

Picture cues: 0:06 program boxes appear · 0:10–0:15 a wall drops on each phrase (afterwards / layer / patch / wall) · 0:16 “around rooms…” · 0:20 the flaw crosses every program.

### Slide 2: A Different Starting Point (42.0 s)

- `0:00.3` Elara begins somewhere else.
- `0:03.1` Not with a machine that programs share, and a wall added to keep them apart.
- `0:09.8` But with a machine in which nothing is shared at all, unless it is deliberately given.
- `0:17.5` Every program runs as its own private world.
- `0:21.3` Its own memory.
- `0:23.0` Its own state.
- `0:24.7` Its own identity.
- `0:26.4` And at the lowest level of the system, there is no instruction that can reach into another program's world.
- `0:35.6` The separation is not a feature.
- `0:38.6` It is the shape of the machine.

Picture cues: 0:10 the shared frame dissolves and the private worlds appear · 0:21 / 0:23 / 0:25 memory, state, identity · 0:28 “no instruction reaches into another world”.

### Slide 3: A World Without Addresses (38.5 s)

- `0:00.3` In most systems, memory is a map of addresses, and a program with the wrong address can read the wrong thing.
- `0:10.2` Elara programs do not navigate by address.
- `0:13.5` They hold tickets.
- `0:15.9` Each ticket names one object, in one program's own table, and carries a number that changes the instant that object is freed.
- `0:25.5` A forged ticket is refused.
- `0:28.0` An old ticket is refused.
- `0:30.6` And every access is checked against the object's boundaries, including the tricks designed to slip past the check.

Picture cues: 0:00 address grid · 0:11 grid fades · 0:13 tickets and object · 0:16 valid ticket · 0:25 forged: refused · 0:28 old: refused.

### Slide 4: One Owner at a Time (26.4 s)

- `0:00.3` Every shared object has exactly one owner.
- `0:03.7` Holding a valid ticket is not enough to touch it.
- `0:08.3` The machine checks who is asking.
- `0:11.9` When an object must pass to another program, it is not copied and left open.
- `0:18.6` It is handed over, and the giver loses it.
- `0:23.4` And new memory always arrives empty.

Picture cues: 0:04 Program B reaches for the object · 0:08 refused · 0:19 hand-over · 0:21 new owner, “refused now” for A · 0:23 zero-filled memory.

### Slide 5: Messages, Not Memory (33.9 s)

- `0:00.3` So how do programs cooperate?
- `0:02.8` They send messages.
- `0:05.2` A message is a copy, carried by the machine from one world to another.
- `0:11.5` The receiver never gets a pointer into the sender's memory, and a flood of messages cannot grow without limit.
- `0:20.5` Most importantly, the machine itself writes the sender's identity onto every message.
- `0:25.9` A program can claim anything inside its message.
- `0:29.7` It cannot change who the machine says sent it.

Picture cues: 0:05 the copy travels through the machine · 0:11 “a copy, never a pointer” · 0:16 bounded queue · 0:22 the machine stamps “from: Sender”.

### Slide 6: The Guest List (30.1 s)

- `0:00.3` A service can publish a guest list: exactly which programs may speak to which of its workers.
- `0:08.5` The check happens at the moment of sending, inside the machine.
- `0:13.5` If a program is not on the list, nothing is delivered.
- `0:18.6` The message never arrives.
- `0:20.7` The sender is stopped.
- `0:23.4` And changing the list is itself a privileged act, one that ordinary programs cannot perform.

Picture cues: 0:04 senders · 0:08 the check · 0:10 permitted message delivered · 0:14 refused message stops · 0:19 “never arrives” · 0:23 privileged list.

### Slide 7: Authority Cannot Be Claimed (29.3 s)

- `0:00.3` Privilege works the same way.
- `0:03.5` Every program starts with none.
- `0:06.0` An application can ask for power in its own description, and the request is simply ignored.
- `0:13.1` Only the trusted core of the system can hold elevated authority, and a program launched by a user is never given it.
- `0:23.4` A process cannot promote itself.
- `0:25.9` It can only lower its own rank.

Picture cues: 0:03 every program at 0 · 0:06 “I need more power” · 0:11 ignored · 0:13 trusted core at 100 · 0:23 “only lower its own rank”.

### Slide 8: When Something Goes Wrong (35.6 s)

- `0:00.3` Things will go wrong.
- `0:02.4` A program will attempt something it should not.
- `0:06.9` In Elara, the machine does not look away.
- `0:10.6` It raises a classified fault, stops that program, and records what happened.
- `0:16.1` By design, the failure stays with the program that caused it.
- `0:21.1` Its neighbours keep running.
- `0:23.9` Programs waiting on a recovering program are released with an error, not left to hang.
- `0:30.6` And a program that floods another with messages harms only itself.

Picture cues: 0:11 one program faults and is contained · 0:16 “stays with the program” · 0:21 neighbours keep running · 0:24 waiting · 0:27 released with an error.

### Slide 9: Proof by Attack (39.9 s)

- `0:00.3` Claims of security are easy to make.
- `0:04.3` So Elara tests itself by attacking itself.
- `0:07.7` Hundreds of probes are designed to fail, each one attempting a specific violation, and each expecting one exact response from the machine.
- `0:17.3` Overflows.
- `0:18.2` Forged identities.
- `0:19.5` Stolen privileges.
- `0:21.4` In building this suite, real flaws were found and fixed.
- `0:26.0` That is the point.
- `0:28.1` It is tested, not proven, and we say so.
- `0:32.3` But a system that attacks itself, and records what it finds, is one that can keep improving.

Picture cues: 0:08 probe grid lights up · 0:21 “real flaws found, and fixed” · 0:28 “tested, not proven”.

### Slide 10: An Ordinary Desktop (36.8 s)

- `0:00.3` None of this asks you to give up the way you work.
- `0:06.4` Windows.
- `0:07.3` Files.
- `0:08.1` A terminal, a text editor, a browser, a development environment.
- `0:12.8` They are ordinary applications, and each runs in its own private world.
- `0:18.2` They reach the screen, the file system and the network only by asking the services that own them, and those services see who is really asking.
- `0:30.1` Even the scripts on a web page run inside the browser's world, not beside it.

Picture cues: 0:08 terminal, editor, browser open · 0:15 “own private world” · 0:18 services · 0:30 page scripts outlined inside the browser.

### Slide 11: Security as Foundation (37.1 s)

- `0:00.3` Today, these rules are enforced by the Elara Parallel Assembly virtual machine, the foundation on which Elara runs.
- `0:08.2` And Elara's own silicon is being designed to carry the same principles into hardware.
- `0:15.4` It is a different way to build a computer.
- `0:19.6` Not stronger walls around a shared space, but a machine where nothing is shared unless it is given.
- `0:28.7` Elara does not simply add security to computing.
- `0:32.5` It is designed to make security part of computing's foundation.

Picture cues: 0:01 VM layer, then OS and applications · 0:08 silicon layer (dashed) · 0:22 “nothing is shared unless it is given” · 0:33 closing line.

// Generated from infomercials/04-elevenlabs-voiceover-1-prompt.md (narration DRAFT v1).
// `at` is the estimated start (seconds) of each sentence in its clip, and `seconds` the
// estimated clip length, at about 2.4 words per second plus the clip's <break> tags.
// The scene animations in Scenes.tsx are cued to the same estimates. When a real clip
// exists the slide advances when the audio ends, and captions follow `at` scaled to the
// clip's real length; without audio, `seconds` drives a timer.
export type Slide = { n: number; title: string; sentences: string[]; at: number[]; words: number; seconds: number; file: string };

export const AUDIO_DIR = "/audio/vo1";

/* Measured length of the recorded clips (seconds), used for the runtime shown on the start screen. */
export const NARRATED_SECONDS = 28.3 + 31.1 + 30.9 + 20.2 + 28.0 + 23.7 + 23.1 + 28.3 + 35.1 + 28.9 + 30.5;

export const slides: Slide[] = [
  {
    "n": 1,
    "title": "The Problem With Shared Trust",
    "sentences": [
      "Most of the computers we use were designed for a world of trust.",
      "Programs live side by side, sharing one machine, and security is added afterwards.",
      "Another layer.",
      "Another patch.",
      "Another wall, around rooms that were never truly separate.",
      "And so a single flaw, in a single program, can become a path to everything else.",
      "We have become very good at repairing that.",
      "We have never stopped needing to."
    ],
    "at": [
      0.3,
      6.2,
      12.0,
      13.3,
      14.6,
      19.7,
      27.6,
      31.4
    ],
    "words": 69,
    "seconds": 34.4,
    "file": "vo1-slide-01.mp3"
  },
  {
    "n": 2,
    "title": "A Different Starting Point",
    "sentences": [
      "Elara begins somewhere else.",
      "Not with a machine that programs share, and a wall added to keep them apart.",
      "But with a machine in which nothing is shared at all, unless it is deliberately given.",
      "Every program runs as its own private world.",
      "Its own memory.",
      "Its own state.",
      "Its own identity.",
      "And at the lowest level of the system, there is no instruction that can reach into another program's world.",
      "The separation is not a feature.",
      "It is the shape of the machine."
    ],
    "at": [
      0.3,
      3.1,
      9.8,
      17.5,
      21.3,
      23.0,
      24.7,
      26.4,
      35.6,
      38.6
    ],
    "words": 84,
    "seconds": 42.0,
    "file": "vo1-slide-02.mp3"
  },
  {
    "n": 3,
    "title": "A World Without Addresses",
    "sentences": [
      "In most systems, memory is a map of addresses, and a program with the wrong address can read the wrong thing.",
      "Elara programs do not navigate by address.",
      "They hold tickets.",
      "Each ticket names one object, in one program's own table, and carries a number that changes the instant that object is freed.",
      "A forged ticket is refused.",
      "An old ticket is refused.",
      "And every access is checked against the object's boundaries, including the tricks designed to slip past the check."
    ],
    "at": [
      0.3,
      10.2,
      13.5,
      15.9,
      25.5,
      28.0,
      30.6
    ],
    "words": 81,
    "seconds": 38.5,
    "file": "vo1-slide-03.mp3"
  },
  {
    "n": 4,
    "title": "One Owner at a Time",
    "sentences": [
      "Every shared object has exactly one owner.",
      "Holding a valid ticket is not enough to touch it.",
      "The machine checks who is asking.",
      "When an object must pass to another program, it is not copied and left open.",
      "It is handed over, and the giver loses it.",
      "And new memory always arrives empty."
    ],
    "at": [
      0.3,
      3.7,
      8.3,
      11.9,
      18.6,
      23.4
    ],
    "words": 53,
    "seconds": 26.4,
    "file": "vo1-slide-04.mp3"
  },
  {
    "n": 5,
    "title": "Messages, Not Memory",
    "sentences": [
      "So how do programs cooperate?",
      "They send messages.",
      "A message is a copy, carried by the machine from one world to another.",
      "The receiver never gets a pointer into the sender's memory, and a flood of messages cannot grow without limit.",
      "Most importantly, the machine itself writes the sender's identity onto every message.",
      "A program can claim anything inside its message.",
      "It cannot change who the machine says sent it."
    ],
    "at": [
      0.3,
      2.8,
      5.2,
      11.5,
      20.5,
      25.9,
      29.7
    ],
    "words": 70,
    "seconds": 33.9,
    "file": "vo1-slide-05.mp3"
  },
  {
    "n": 6,
    "title": "The Guest List",
    "sentences": [
      "A service can publish a guest list: exactly which programs may speak to which of its workers.",
      "The check happens at the moment of sending, inside the machine.",
      "If a program is not on the list, nothing is delivered.",
      "The message never arrives.",
      "The sender is stopped.",
      "And changing the list is itself a privileged act, one that ordinary programs cannot perform."
    ],
    "at": [
      0.3,
      8.5,
      13.5,
      18.6,
      20.7,
      23.4
    ],
    "words": 62,
    "seconds": 30.1,
    "file": "vo1-slide-06.mp3"
  },
  {
    "n": 7,
    "title": "Authority Cannot Be Claimed",
    "sentences": [
      "Privilege works the same way.",
      "Every program starts with none.",
      "An application can ask for power in its own description, and the request is simply ignored.",
      "Only the trusted core of the system can hold elevated authority, and a program launched by a user is never given it.",
      "A process cannot promote itself.",
      "It can only lower its own rank."
    ],
    "at": [
      0.3,
      3.5,
      6.0,
      13.1,
      23.4,
      25.9
    ],
    "words": 60,
    "seconds": 29.3,
    "file": "vo1-slide-07.mp3"
  },
  {
    "n": 8,
    "title": "When Something Goes Wrong",
    "sentences": [
      "Things will go wrong.",
      "A program will attempt something it should not.",
      "In Elara, the machine does not look away.",
      "It raises a classified fault, stops that program, and records what happened.",
      "By design, the failure stays with the program that caused it.",
      "Its neighbours keep running.",
      "Programs waiting on a recovering program are released with an error, not left to hang.",
      "And a program that floods another with messages harms only itself."
    ],
    "at": [
      0.3,
      2.4,
      6.9,
      10.6,
      16.1,
      21.1,
      23.9,
      30.6
    ],
    "words": 73,
    "seconds": 35.6,
    "file": "vo1-slide-08.mp3"
  },
  {
    "n": 9,
    "title": "Proof by Attack",
    "sentences": [
      "Claims of security are easy to make.",
      "So Elara tests itself by attacking itself.",
      "Hundreds of probes are designed to fail, each one attempting a specific violation, and each expecting one exact response from the machine.",
      "Overflows.",
      "Forged identities.",
      "Stolen privileges.",
      "In building this suite, real flaws were found and fixed.",
      "That is the point.",
      "It is tested, not proven, and we say so.",
      "But a system that attacks itself, and records what it finds, is one that can keep improving."
    ],
    "at": [
      0.3,
      4.3,
      7.7,
      17.3,
      18.2,
      19.5,
      21.4,
      26.0,
      28.1,
      32.3
    ],
    "words": 81,
    "seconds": 39.9,
    "file": "vo1-slide-09.mp3"
  },
  {
    "n": 10,
    "title": "An Ordinary Desktop",
    "sentences": [
      "None of this asks you to give up the way you work.",
      "Windows.",
      "Files.",
      "A terminal, a text editor, a browser, a development environment.",
      "They are ordinary applications, and each runs in its own private world.",
      "They reach the screen, the file system and the network only by asking the services that own them, and those services see who is really asking.",
      "Even the scripts on a web page run inside the browser's world, not beside it."
    ],
    "at": [
      0.3,
      6.4,
      7.3,
      8.1,
      12.8,
      18.2,
      30.1
    ],
    "words": 77,
    "seconds": 36.8,
    "file": "vo1-slide-10.mp3"
  },
  {
    "n": 11,
    "title": "Security as Foundation",
    "sentences": [
      "Today, these rules are enforced by the Elara Parallel Assembly virtual machine, the foundation on which Elara runs.",
      "And Elara's own silicon is being designed to carry the same principles into hardware.",
      "It is a different way to build a computer.",
      "Not stronger walls around a shared space, but a machine where nothing is shared unless it is given.",
      "Elara does not simply add security to computing.",
      "It is designed to make security part of computing's foundation."
    ],
    "at": [
      0.3,
      8.2,
      15.4,
      19.6,
      28.7,
      32.5
    ],
    "words": 77,
    "seconds": 37.1,
    "file": "vo1-slide-11.mp3"
  }
];

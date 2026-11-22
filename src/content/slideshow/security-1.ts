// Generated from infomercials/04-elevenlabs-voiceover-1-prompt.md (narration DRAFT v1).
// `seconds` is an estimate used only when a clip's audio file is not present;
// when the real clip exists, the slide advances when the audio ends.
export type Slide = { n: number; title: string; sentences: string[]; words: number; seconds: number; file: string };

export const AUDIO_DIR = "/audio/vo1";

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
    "words": 69,
    "seconds": 33.0,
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
    "words": 84,
    "seconds": 40.2,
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
    "words": 81,
    "seconds": 37.7,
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
    "words": 53,
    "seconds": 25.8,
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
    "words": 70,
    "seconds": 33.0,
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
    "words": 62,
    "seconds": 29.6,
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
    "words": 60,
    "seconds": 28.8,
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
    "words": 73,
    "seconds": 34.3,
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
    "words": 81,
    "seconds": 37.7,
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
    "words": 77,
    "seconds": 36.0,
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
    "words": 77,
    "seconds": 36.7,
    "file": "vo1-slide-11.mp3"
  }
];

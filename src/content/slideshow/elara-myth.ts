// Narration of "Who was Elara?" (infomercials/Elara_Greek_mythology.mp3, script in narration/elara-myth-en.md).
// `at` is when each sentence starts being spoken (seconds into the clip), measured from the recording by
// silence detection and aligned to the script by sentence length (spot-checked against a Whisper transcript of the first half minute). A chapter starts a little
// before its first sentence, so its picture is already in place when the voice arrives.
export type MythSentence = { at: number; text: string };
export type MythChapter = { n: number; title: string; start: number; end: number; sentences: MythSentence[] };

export const MYTH_AUDIO = "/audio/myth/elara-greek-mythology.mp3";
export const MYTH_SECONDS = 162.85;

export const mythChapters: MythChapter[] = [
  {
    n: 1,
    title: "A name in the sky",
    start: 0.0,
    end: 6.31,
    sentences: [
      { at: 0.0, text: "Most people know the name Elara from the sky." },
      { at: 3.51, text: "Far fewer know the woman it belonged to." },
    ],
  },
  {
    n: 2,
    title: "A princess of Boeotia",
    start: 6.31,
    end: 23.66,
    sentences: [
      { at: 6.71, text: "In the old stories, Elara was a princess, the daughter of Orchomenus, a king in Boeotia." },
      { at: 13.35, text: "Some tellers say her father was Minyas instead." },
      { at: 16.58, text: "The sources never quite agree." },
      { at: 18.96, text: "What they do agree on is the part that matters: Zeus loved her." },
    ],
  },
  {
    n: 3,
    title: "Hera's jealousy",
    start: 23.66,
    end: 41.17,
    sentences: [
      { at: 24.06, text: "And where Zeus loved, Hera was never far behind." },
      { at: 28.11, text: "Hera's jealousy was famous." },
      { at: 30.56, text: "It followed Zeus's lovers across the whole Greek world, and it rarely ended well for them." },
      { at: 36.51, text: "Elara was pregnant, and Zeus knew what would happen if his wife found out." },
    ],
  },
  {
    n: 4,
    title: "Hidden beneath the earth",
    start: 41.17,
    end: 55.55,
    sentences: [
      { at: 41.57, text: "So he hid her." },
      { at: 43.47, text: "Not in a tower, and not on a distant island." },
      { at: 46.64, text: "He hid her beneath the earth, in a cave where no watcher could see her." },
      { at: 51.87, text: "Hera, who saw almost everything, never found her." },
    ],
  },
  {
    n: 5,
    title: "The giant",
    start: 55.55,
    end: 81.1,
    sentences: [
      { at: 55.95, text: "But the child could not be hidden for ever." },
      { at: 58.8, text: "He was no ordinary child." },
      { at: 60.95, text: "In some tellings, he grew so vast that Elara could not carry him, and the earth itself gave him birth." },
      { at: 68.3, text: "That is why the poets sometimes call him the son of Gaia, the Earth, and sometimes the son of Zeus." },
      { at: 74.98, text: "Both are true, in their way." },
      { at: 77.28, text: "His name was Tityos, and he was a giant." },
    ],
  },
  {
    n: 6,
    title: "The Odyssey",
    start: 81.1,
    end: 101.37,
    sentences: [
      { at: 81.5, text: "The Odyssey tells us how it ended." },
      { at: 83.91, text: "When Odysseus travels to the underworld, he sees Tityos lying on the ground, stretched across nine acres of it, while two vultures tear at his liver." },
      { at: 94.03, text: "His crime was an attack on the goddess Leto." },
      { at: 97.26, text: "Her children, Apollo and Artemis, answered it with their arrows." },
    ],
  },
  {
    n: 7,
    title: "The woman behind the name",
    start: 101.37,
    end: 119.23,
    sentences: [
      { at: 101.77, text: "Of Elara herself, the stories say almost nothing more." },
      { at: 106.06, text: "She is a mother hidden to protect her child, and a name that survives only because of the people around her." },
      { at: 112.85, text: "In Greek myth, that is how most women are remembered, and it is the part of the story that stays with you." },
    ],
  },
  {
    n: 8,
    title: "A point of light",
    start: 119.23,
    end: 133.8,
    sentences: [
      { at: 119.63, text: "And then, long after the myths had faded, her name came back." },
      { at: 124.42, text: "In nineteen oh five, an astronomer at the Lick Observatory in California, Charles Perrine, photographed a faint point of light moving around Jupiter." },
    ],
  },
  {
    n: 9,
    title: "From number to name",
    start: 133.8,
    end: 147.93,
    sentences: [
      { at: 134.2, text: "Jupiter is the Roman name for Zeus, and its moons carry the names of his loves and his children." },
      { at: 140.54, text: "For seventy years it was simply known as Jupiter Seven." },
      { at: 144.37, text: "In nineteen seventy-five, it was officially given a name." },
    ],
  },
  {
    n: 10,
    title: "A moon called Elara",
    start: 147.93,
    end: 162.85,
    sentences: [
      { at: 148.33, text: "Elara." },
      { at: 149.59, text: "A small, dark rock, about eighty kilometres across, circling the king of the gods once every eight months or so." },
      { at: 157.49, text: "Still in his orbit." },
      { at: 159.39, text: "Still, as in the story, far from his wife." },
    ],
  },
];

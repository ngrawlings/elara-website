// Narration of "¿Quién fue Elara?" (infomercials/Elara_greek_mythology_es.mp3, script in narration/elara-myth-es.md).
// Same ten chapters and 36 sentences as the English show, so the scenes' cues carry over. `at` is when each sentence
// starts being spoken (seconds into the clip), measured by silence detection and aligned to the script by sentence length.
// A chapter starts a little before its first sentence, so its picture is already in place when the voice arrives.
import type { MythChapter } from "./elara-myth";

export const MYTH_AUDIO_ES = "/audio/myth/elara-mitologia-griega.mp3";
export const MYTH_SECONDS_ES = 158.59;

export const mythChaptersEs: MythChapter[] = [
  {
    n: 1,
    title: "Un nombre en el cielo",
    start: 0.0,
    end: 6.95,
    sentences: [
      { at: 0.0, text: "Casi todo el mundo conoce el nombre de Elara por el cielo." },
      { at: 3.64, text: "Muchos menos saben quién fue la mujer a la que perteneció." },
    ],
  },
  {
    n: 2,
    title: "Una princesa de Beocia",
    start: 6.95,
    end: 24.56,
    sentences: [
      { at: 7.35, text: "En los relatos antiguos, Elara era una princesa, hija de Orcómeno, rey de Beocia." },
      { at: 13.22, text: "Según algunos narradores, su padre fue Minias." },
      { at: 16.55, text: "Las fuentes nunca terminan de ponerse de acuerdo." },
      { at: 19.52, text: "En lo que sí coinciden, y es lo que importa, es en esto: Zeus la amó." },
    ],
  },
  {
    n: 3,
    title: "Los celos de Hera",
    start: 24.56,
    end: 41.36,
    sentences: [
      { at: 24.96, text: "Y donde Zeus amaba, Hera nunca andaba lejos." },
      { at: 28.51, text: "Los celos de Hera eran famosos." },
      { at: 30.53, text: "Perseguían a las amantes de Zeus por todo el mundo griego, y rara vez acababan bien para ellas." },
      { at: 36.54, text: "Elara estaba embarazada, y Zeus sabía lo que ocurriría si su esposa se enteraba." },
    ],
  },
  {
    n: 4,
    title: "Oculta bajo la tierra",
    start: 41.36,
    end: 53.61,
    sentences: [
      { at: 41.76, text: "Así que la escondió." },
      { at: 43.3, text: "No en una torre, ni en una isla lejana." },
      { at: 45.95, text: "La ocultó bajo la tierra, en una cueva donde ningún vigía pudiera verla." },
      { at: 50.65, text: "Hera, que lo veía casi todo, nunca la encontró." },
    ],
  },
  {
    n: 5,
    title: "El gigante",
    start: 53.61,
    end: 77.71,
    sentences: [
      { at: 54.01, text: "Pero al niño no se lo podía esconder para siempre." },
      { at: 56.88, text: "No era un niño cualquiera." },
      { at: 58.83, text: "Según algunas versiones, creció tanto que Elara ya no pudo llevarlo, y fue la propia tierra quien lo dio a luz." },
      { at: 65.85, text: "Por eso los poetas lo llaman unas veces hijo de Gea, la Tierra, y otras hijo de Zeus." },
      { at: 72.0, text: "Ambas cosas son ciertas, a su manera." },
      { at: 74.82, text: "Se llamaba Ticio, y era un gigante." },
    ],
  },
  {
    n: 6,
    title: "La Odisea",
    start: 77.71,
    end: 96.43,
    sentences: [
      { at: 78.11, text: "La Odisea nos cuenta cómo terminó." },
      { at: 80.5, text: "Cuando Odiseo viaja al inframundo, ve a Ticio tendido en el suelo, ocupando nueve acres de terreno, mientras dos buitres le desgarran el hígado." },
      { at: 89.57, text: "Su crimen fue atacar a la diosa Leto." },
      { at: 92.31, text: "Los hijos de ella, Apolo y Artemisa, lo castigaron con sus flechas." },
    ],
  },
  {
    n: 7,
    title: "La mujer tras el nombre",
    start: 96.43,
    end: 112.82,
    sentences: [
      { at: 96.83, text: "De la propia Elara, los relatos casi no dicen nada más." },
      { at: 100.48, text: "Es una madre escondida para proteger a su hijo, y un nombre que sobrevive solo por la gente que la rodea." },
      { at: 106.65, text: "En el mito griego, así se recuerda a la mayoría de las mujeres, y es la parte de la historia que se te queda dentro." },
    ],
  },
  {
    n: 8,
    title: "Un punto de luz",
    start: 112.82,
    end: 128.04,
    sentences: [
      { at: 113.22, text: "Y entonces, mucho después de que los mitos se desvanecieran, su nombre volvió." },
      { at: 118.39, text: "En mil novecientos cinco, un astrónomo del Observatorio Lick, en California, Charles Perrine, fotografió un tenue punto de luz que se movía alrededor de Júpiter." },
    ],
  },
  {
    n: 9,
    title: "De número a nombre",
    start: 128.04,
    end: 143.26,
    sentences: [
      { at: 128.44, text: "Júpiter es el nombre romano de Zeus, y sus lunas llevan los nombres de sus amores y de sus hijos." },
      { at: 134.76, text: "Durante setenta años se la conoció simplemente como Júpiter Siete." },
      { at: 139.3, text: "En mil novecientos setenta y cinco recibió oficialmente un nombre." },
    ],
  },
  {
    n: 10,
    title: "Una luna llamada Elara",
    start: 143.26,
    end: 158.59,
    sentences: [
      { at: 143.66, text: "Elara." },
      { at: 144.71, text: "Una roca pequeña y oscura, de unos ochenta kilómetros de ancho, que gira alrededor del rey de los dioses una vez cada ocho meses, más o menos." },
      { at: 153.62, text: "Todavía en su órbita." },
      { at: 155.36, text: "Todavía, como en la historia, lejos de su esposa." },
    ],
  },
];

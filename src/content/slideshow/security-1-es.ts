// Spanish version of the slide show. Sentence texts follow the recorded Spanish narration
// (transcribed from the clips); `at` are the real start times of each sentence in its clip and
// `seconds` the real clip length (ffprobe). Sentences correspond one-to-one with the English
// slides in security-1.ts, which the scene animations use to line each picture up with its words.
import type { Slide } from "./security-1";

export const slidesEs: Slide[] = [
  {
    "n": 1,
    "title": "El problema de la confianza compartida",
    "sentences": [
      "La mayoría de los ordenadores que usamos fueron diseñados para un mundo de confianza.",
      "Los programas conviven uno junto a otro, compartiendo una sola máquina, y la seguridad se añade después.",
      "Otra capa.",
      "Otro parche.",
      "Otro muro, alrededor de habitaciones que nunca estuvieron realmente separadas.",
      "Y así, un solo fallo en un solo programa puede convertirse en un camino hacia todo lo demás.",
      "Nos hemos vuelto muy buenos reparando eso.",
      "Nunca hemos dejado de necesitarlo."
    ],
    "at": [
      0.3,
      5.4,
      12.9,
      14.0,
      15.2,
      20.7,
      28.2,
      31.0
    ],
    "words": 75,
    "seconds": 33.31,
    "file": "vo1-es-slide-01.mp3"
  },
  {
    "n": 2,
    "title": "Un punto de partida distinto",
    "sentences": [
      "Elara comienza en otro lugar.",
      "No con una máquina que los programas comparten, y un muro añadido para mantenerlos separados,",
      "sino con una máquina en la que no se comparte absolutamente nada, a menos que se conceda deliberadamente.",
      "Cada programa se ejecuta como su propio mundo privado.",
      "Su propia memoria.",
      "Su propio estado.",
      "Su propia identidad.",
      "Y en el nivel más bajo del sistema, no existe ninguna instrucción capaz de alcanzar el mundo de otro programa.",
      "La separación no es una característica.",
      "Es la forma de la máquina."
    ],
    "at": [
      0.3,
      2.3,
      8.2,
      15.3,
      18.8,
      20.2,
      21.6,
      23.4,
      30.3,
      33.0
    ],
    "words": 88,
    "seconds": 34.77,
    "file": "vo1-es-slide-02.mp3"
  },
  {
    "n": 3,
    "title": "Un mundo sin direcciones",
    "sentences": [
      "En la mayoría de los sistemas, la memoria es un mapa de direcciones, y un programa con la dirección equivocada puede leer lo que no debe.",
      "Los programas de Elara no navegan por direcciones.",
      "Tienen entradas.",
      "Cada entrada nombra un solo objeto, en la tabla propia de un programa, y lleva un número que cambia en el instante en que ese objeto se libera.",
      "Una entrada falsificada es rechazada.",
      "Una entrada antigua es rechazada.",
      "Y cada acceso se comprueba contra los límites del objeto, incluidos los trucos diseñados para eludir la comprobación."
    ],
    "at": [
      0.3,
      9.0,
      12.4,
      13.9,
      23.0,
      25.9,
      28.3
    ],
    "words": 92,
    "seconds": 35.87,
    "file": "vo1-es-slide-03.mp3"
  },
  {
    "n": 4,
    "title": "Un propietario a la vez",
    "sentences": [
      "Cada objeto compartido tiene exactamente un propietario.",
      "Tener una entrada válida no basta para tocarlo.",
      "La máquina comprueba quién lo pide.",
      "Cuando un objeto debe pasar a otro programa, no se copia ni se deja abierto.",
      "Se entrega, y quien lo entrega lo pierde.",
      "Y la memoria nueva siempre llega vacía."
    ],
    "at": [
      0.3,
      4.4,
      7.3,
      10.0,
      14.8,
      18.1
    ],
    "words": 51,
    "seconds": 20.77,
    "file": "vo1-es-slide-04.mp3"
  },
  {
    "n": 5,
    "title": "Mensajes, no memoria",
    "sentences": [
      "Entonces, ¿cómo cooperan los programas?",
      "Envían mensajes.",
      "Un mensaje es una copia, transportada por la máquina de un mundo a otro.",
      "El receptor nunca recibe un puntero a la memoria del emisor, y una avalancha de mensajes no puede crecer sin límite.",
      "Y lo más importante: la propia máquina escribe la identidad del emisor en cada mensaje.",
      "Un programa puede afirmar lo que quiera dentro de su mensaje.",
      "No puede cambiar quién dice la máquina que lo envió."
    ],
    "at": [
      0.3,
      3.3,
      5.0,
      10.2,
      18.4,
      24.6,
      28.6
    ],
    "words": 78,
    "seconds": 31.63,
    "file": "vo1-es-slide-05.mp3"
  },
  {
    "n": 6,
    "title": "La lista de invitados",
    "sentences": [
      "Un servicio puede publicar una lista de invitados: exactamente qué programas pueden hablar con cuáles de sus trabajadores.",
      "La comprobación ocurre en el momento del envío, dentro de la máquina.",
      "Si un programa no está en la lista, no se entrega nada.",
      "El mensaje nunca llega.",
      "El emisor es detenido.",
      "Y modificar la lista es, en sí mismo, un acto privilegiado que los programas corrientes no pueden realizar."
    ],
    "at": [
      0.3,
      8.0,
      11.9,
      15.8,
      17.7,
      19.8
    ],
    "words": 68,
    "seconds": 26.75,
    "file": "vo1-es-slide-06.mp3"
  },
  {
    "n": 7,
    "title": "La autoridad no se reclama",
    "sentences": [
      "Con el privilegio ocurre lo mismo.",
      "Todo programa empieza sin ninguno.",
      "Una aplicación puede pedir poder en su propia descripción, y la petición simplemente se ignora.",
      "Solo el núcleo de confianza del sistema puede tener autoridad elevada, y un programa lanzado por un usuario nunca la recibe.",
      "Un proceso no puede ascenderse a sí mismo.",
      "Solo puede bajar su propio rango."
    ],
    "at": [
      0.3,
      2.4,
      5.1,
      11.6,
      20.0,
      23.0
    ],
    "words": 61,
    "seconds": 25.31,
    "file": "vo1-es-slide-07.mp3"
  },
  {
    "n": 8,
    "title": "Cuando algo sale mal",
    "sentences": [
      "Las cosas saldrán mal.",
      "Un programa intentará algo que no debe.",
      "En Elara, la máquina no mira hacia otro lado.",
      "Genera un fallo clasificado, detiene ese programa y registra lo ocurrido.",
      "Por diseño, el fallo se queda con el programa que lo causó.",
      "Sus vecinos siguen funcionando.",
      "Los programas que esperan a otro que se está recuperando se liberan con un error, en lugar de quedarse colgados.",
      "Y un programa que inunda a otro de mensajes solo se perjudica a sí mismo."
    ],
    "at": [
      0.3,
      2.1,
      4.9,
      8.4,
      13.5,
      17.5,
      19.6,
      26.1
    ],
    "words": 82,
    "seconds": 31.01,
    "file": "vo1-es-slide-08.mp3"
  },
  {
    "n": 9,
    "title": "Prueba mediante ataque",
    "sentences": [
      "Afirmar que algo es seguro es fácil.",
      "Por eso, Elara se pone a prueba atacándose a sí mismo.",
      "Cientos de pruebas están diseñadas para fallar, cada una intentando una violación concreta, y cada una esperando una respuesta exacta de la máquina.",
      "Desbordamientos.",
      "Identidades falsificadas.",
      "Privilegios robados.",
      "Al construir este conjunto de pruebas, se encontraron fallos reales y se corrigieron.",
      "Ese es el objetivo.",
      "Está probado con pruebas, no demostrado, y lo decimos.",
      "Pero un sistema que se ataca a sí mismo y registra lo que encuentra es un sistema que puede seguir mejorando."
    ],
    "at": [
      0.3,
      3.0,
      6.9,
      17.1,
      18.5,
      20.4,
      22.3,
      27.5,
      29.0,
      33.1
    ],
    "words": 93,
    "seconds": 40.12,
    "file": "vo1-es-slide-09.mp3"
  },
  {
    "n": 10,
    "title": "Un escritorio corriente",
    "sentences": [
      "Nada de esto te pide renunciar a tu forma de trabajar.",
      "Ventanas.",
      "Archivos.",
      "Un terminal, un editor de texto, un navegador, un entorno de desarrollo.",
      "Son aplicaciones corrientes, y cada una se ejecuta en su propio mundo privado.",
      "Acceden a la pantalla, al sistema de archivos y a la red, solo pidiéndoselo a los servicios que los gestionan, y esos servicios ven quién lo pide realmente.",
      "Incluso los scripts de una página web se ejecutan dentro del mundo del navegador, no junto a él."
    ],
    "at": [
      0.3,
      4.0,
      5.0,
      6.1,
      11.2,
      16.4,
      26.4
    ],
    "words": 84,
    "seconds": 32.52,
    "file": "vo1-es-slide-10.mp3"
  },
  {
    "n": 11,
    "title": "La seguridad como cimiento",
    "sentences": [
      "Hoy, estas reglas las aplica la máquina virtual Elara Parallel Assembly, la base sobre la que funciona Elara.",
      "Y el silicio propio de Elara se está diseñando para llevar esos mismos principios al hardware.",
      "Es una forma diferente de construir un ordenador.",
      "No muros más fuertes alrededor de un espacio compartido, sino una máquina donde nada se comparte a menos que se conceda.",
      "Elara no se limita a añadir seguridad a la informática.",
      "Está diseñado para que la seguridad forme parte de su cimiento."
    ],
    "at": [
      0.6,
      7.5,
      13.6,
      16.8,
      25.0,
      28.6
    ],
    "words": 84,
    "seconds": 32.68,
    "file": "vo1-es-slide-11.mp3"
  }
];

/* Measured length of the recorded Spanish clips (seconds). */
export const NARRATED_SECONDS_ES = 344.7;

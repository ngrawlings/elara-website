import type { ArchPage } from "../types";

export const execution: ArchPage = {
  slug: "execution",
  nav: "Ejecución",
  title: "Modelo de ejecución",
  headline: "Workers aislados que se pasan el trabajo unos a otros.",
  lede:
    "Los programas de Elara están formados por pequeños workers que poseen cada uno su propio estado y se comunican enviándose mensajes. La máquina virtual Elara Parallel Assembly (EPA) los ejecuta hoy; ese mismo modelo es el que se está diseñando para que lo ejecute el silicio.",
  teaser: "Kernels, workers, procesos, planificación y tareas atómicas.",
  blocks: [
    {
      kind: "text",
      heading: "Qué es EPA hoy",
      paragraphs: [
        "EPA es el conjunto de instrucciones de Elara y la máquina virtual que lo ejecuta. La máquina virtual es una biblioteca en C que se ejecuta en una CPU anfitriona corriente, con un grupo de hilos de tamaño fijo. Elara OS y todas las aplicaciones de Elara se ejecutan hoy sobre ella.",
        "Es un intérprete por software. Algunos de los documentos de diseño del proyecto describen EPA como algo que vive en una GPU. Eso es un objetivo de diseño. El código que existe y se ejecuta es el intérprete en CPU, así que es lo que describe este sitio.",
      ],
    },
    {
      kind: "cards",
      heading: "Los bloques de construcción",
      intro: "Tres ideas anidadas cubren todo el modelo de ejecución.",
      cards: [
        {
          title: "Worker",
          status: "working",
          body: "Un worker es un bucle dirigido por mensajes con su propio estado privado: cuatro registros, 32,768 palabras locales, una arena de bytes y una pila de llamadas oculta. Se queda detenido en un único punto de espera hasta que llega un mensaje, lo procesa y vuelve a esperar.",
          points: [
            "Nada de lo que posee un worker es direccionable por otro worker a través del conjunto de instrucciones.",
            "El conjunto de instrucciones no tiene hilos, mutex ni memoria compartida implícita. La cooperación se hace mediante mensajes y traspasando la propiedad.",
          ],
        },
        {
          title: "Kernel",
          status: "working",
          body: "Un kernel es una imagen de programa cargada. Su primer bloque de entrada es el código de control del propio kernel, y hasta 255 bloques de entrada más son workers, de modo que un kernel contiene como máximo 256 workers. El kernel arranca los workers y los coordina. Además, cada kernel tiene su propia tabla de identificadores (handles) para los objetos compartidos.",
        },
        {
          title: "Proceso",
          status: "working",
          body: "Un proceso agrupa uno o más kernels bajo un único ID de proceso, con un propietario y un nivel de privilegio. Un proceso que se crea queda registrado pero inactivo hasta que se activa de forma explícita, y solo entonces sus kernels reciben tiempo para ejecutarse.",
        },
      ],
    },
    {
      kind: "text",
      heading: "Computación en pipeline",
      paragraphs: [
        "Los programas de Elara se construyen como pipelines. Un worker que ha terminado su etapa traspasa el objeto que tiene al siguiente worker con una sola instrucción, next dentro de un kernel o far_next entre kernels, y vuelve a esperar su siguiente mensaje. El traspaso es de copia cero: la propiedad de los mismos bytes cambia de manos y quien los entrega pierde el acceso. Una cadena de estos traspasos es un pipeline, y los datos fluyen por él de forma continua.",
        "En un pipeline no hay bloqueos (locks), porque en cada momento exactamente un worker es propietario de los datos, así que no hay nada que disputarse. Una etapa no espera a que la etapa siguiente termine su trabajo. Cada worker es un bucle independiente, y la máquina mueve el objeto entre ellos.",
        "Las llamadas bloqueantes, que esperan una respuesta, están en el conjunto de instrucciones por comodidad y para código que se lee como una petición y respuesta normales. Son opcionales. Un pipeline puro nunca las usa, y hoy ya es posible escribir uno así. Simplemente exige más cuidado a un programador humano que el código de petición y respuesta.",
      ],
    },
    {
      kind: "cards",
      heading: "Qué hace seguro el flujo",
      cards: [
        {
          title: "Propiedad en lugar de bloqueos",
          status: "working",
          body: "La exclusión mutua proviene del modelo de memoria, no de instrucciones de bloqueo. El conjunto de instrucciones no tiene mutex, y solo el propietario actual puede tocar un objeto compartido.",
        },
        {
          title: "Búferes acotados, no colas ilimitadas",
          status: "working",
          body: "Cada salto tiene una bandeja de entrada de tamaño fijo, y nada se almacena en búfer sin límite. Un traspaso hacia una bandeja de entrada llena provoca un fallo en el emisor, no una espera, así que un pipeline debe dimensionarse y regularse según el flujo que transporta. Las señales entre kernels son distintas: esperan brevemente y pueden seguir una política seleccionable de reintento o descarte. En ambos casos, un mensaje nunca se pierde en silencio.",
        },
        {
          title: "Traspasos baratos",
          status: "working",
          body: "El proyecto mide un traspaso entre workers de un mismo kernel en unos pocos microsegundos en su máquina de desarrollo, y el planificador puede ejecutar directamente el worker receptor en lugar de despertar otro hilo. Consulta Verificación para ver las cifras y sus salvedades.",
        },
        {
          title: "Pensado para trasladarse al futuro",
          status: "planned",
          body: "La intención del diseño es que los programas escritos así se trasladen a futuras máquinas que ejecuten pipelines de forma nativa, porque un programa nombra etapas y traspasos, y nunca hilos ni núcleos. La máquina virtual implementa hoy el modelo, y la ejecución nativa es trabajo futuro.",
        },
      ],
    },
    {
      kind: "diagram",
      id: "pipeline",
    },
    {
      kind: "cards",
      heading: "Planificación",
      intro: "En producción se usa un planificador, y un segundo se usa para depurar.",
      cards: [
        {
          title: "Grupo de hilos global",
          status: "working",
          body: "Todos los kernels comparten un único grupo fijo de hilos del anfitrión. Un hilo inactivo reclama un worker ejecutable, lo ejecuta durante un intervalo acotado y lo devuelve.",
          points: [
            "Por defecto el grupo tiene un hilo por cada CPU en línea (mínimo cuatro) y se puede fijar explícitamente.",
            "Un worker ejecuta como máximo 262,144 instrucciones de la VM por reclamación, y los mensajes pendientes entre kernels se vuelven a comprobar cada 256 instrucciones.",
            "Como máximo la mitad del grupo (limitada entre 4 y 16 hilos) trabaja en un mismo kernel a la vez, de modo que un kernel muy ocupado no puede acaparar toda la máquina.",
            "Tres niveles de prioridad: vídeo, E/S de disco y todo lo demás. Los niveles superiores se atienden primero; dentro de un nivel, los kernels se atienden por turnos (round-robin).",
          ],
        },
        {
          title: "Depurador paso a paso",
          status: "working",
          body: "Un planificador síncrono que avanza una instrucción por worker en cada pasada. Respalda el depurador y el banco de pruebas, y hace reproducibles los entrelazados.",
        },
        {
          title: "Equidad, no cuotas",
          status: "partial",
          body: "Los intervalos de tiempo acotados dan a cada worker una parte, pero no hay cuota de CPU ni watchdog. Un worker que entra en un bucle infinito sigue recibiendo su parte. Los límites de recursos por proceso aún no están definidos.",
        },
      ],
    },
    {
      kind: "cards",
      heading: "Tareas atómicas: cómputo masivo",
      intro: "Los cálculos grandes y regulares, como el trabajo con matrices, se escriben como tareas atómicas.",
      cards: [
        {
          title: "Cómo se ejecutan",
          status: "working",
          body: "Una tarea atómica es un bloque de código EPA lanzado por un worker y ejecutado en elementos paralelos por el propio intérprete de la VM en un grupo de CPU aparte. El lanzamiento es asíncrono, y el worker espera el resultado más tarde.",
          points: [
            "El grupo de tareas se dimensiona según los núcleos de la máquina, hasta 64 hilos.",
            "Una protección contra descontrol provoca un fallo en un elemento tras 2^28 instrucciones.",
            "Mientras se despacha una tarea, la tabla de identificadores (handles) queda congelada para que los elementos puedan leer datos compartidos sin bloqueos.",
          ],
        },
        {
          title: "Bibliotecas de tareas nativas y backends de GPU",
          status: "planned",
          body: "Existen implementaciones de referencia en C de algunas tareas, pero solo se compilan dentro del ejecutor de pruebas unitarias. La ejecución de tareas en GPU es un objetivo declarado y todavía no existe.",
        },
      ],
    },
    {
      kind: "cards",
      heading: "Determinismo",
      cards: [
        {
          title: "Qué es exacto y qué no",
          status: "partial",
          body: "La aritmética es exacta donde el diseño lo indica: las operaciones de coma flotante de 32 bits usan un orden fijo sin multiplicación-suma fusionada, y el tipo de coma flotante de 128 bits es una implementación puramente entera que es idéntica en cualquier anfitrión. Algunas funciones de coma flotante de 64 bits llaman a la biblioteca matemática del anfitrión y no son reproducibles bit a bit entre anfitriones. El entrelazado de hilos con el grupo multihilo no es determinista; el planificador de un solo paso existe para que lo sea en las pruebas.",
        },
      ],
    },
    {
      kind: "table",
      heading: "Backends de ejecución",
      intro: "Dónde puede ejecutarse el conjunto de instrucciones y hasta dónde ha llegado cada uno.",
      columns: ["Backend", "Qué es", "Estado"],
      rows: [
        ["Intérprete en el anfitrión", "La máquina virtual en C. Ejecuta hoy Elara OS y todas las aplicaciones.", "Funciona"],
        ["Depurador paso a paso", "Planificador síncrono de un solo paso para el depurador y las pruebas.", "Funciona"],
        ["Modelo de hardware en VHDL", "Una implementación de hardware simulada del mismo conjunto de instrucciones. Consulta Silicio.", "Parcial: solo simulación"],
        ["GPU / CUDA", "Descrito en los documentos de diseño como el objetivo a largo plazo. El código es una prueba de humo que solo se compila.", "Planificado"],
        ["Compilador just-in-time", "No existe ningún JIT. La velocidad lograda hasta ahora proviene del ajuste del intérprete y de la optimización del compilador.", "Sin empezar"],
      ],
    },
    {
      kind: "callout",
      title: "Cómo leer los documentos del proyecto",
      body: "Las notas internas de diseño de Elara incluyen varios documentos ambiciosos escritos antes que el código. Donde discrepan de la implementación, este sitio sigue la implementación tal como estaba en la compilación 61 del toolchain (noviembre de 2026).",
    },
  ],
};

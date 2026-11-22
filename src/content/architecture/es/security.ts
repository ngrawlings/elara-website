import type { ArchPage } from "../types";

export const security: ArchPage = {
  slug: "security",
  nav: "Seguridad",
  title: "Modelo de seguridad",
  headline: "El aislamiento como propiedad de la forma de la máquina.",
  lede:
    "La mayoría de los sistemas levantan muros alrededor de un espacio de memoria compartido. Elara parte del extremo opuesto: ningún programa tiene una instrucción que pueda nombrar la memoria de otro programa, así que por defecto no hay nada compartido que defender.",
  teaser: "Los mecanismos, la evidencia y lo que no afirmamos.",
  blocks: [
    {
      kind: "callout",
      title: "El resumen honesto",
      body: "Diseñado para que los programas no puedan alcanzarse entre sí. Aplicado hoy por el código de guardia de la máquina virtual. Probado de forma extensa por el proyecto. No demostrado, no auditado de forma independiente y todavía no en silicio.",
    },
    {
      kind: "cards",
      heading: "Seis mecanismos, una idea",
      intro: "Cada mecanismo está implementado en la máquina virtual y cubierto por pruebas. Están organizados en capas para que ninguno cargue por sí solo con todo el argumento.",
      cards: [
        {
          title: "1. Estado privado del worker",
          status: "working",
          body: "Cada worker tiene sus propios registros, variables locales, arena de bytes y pila de llamadas oculta. No hay punteros en bruto ni ninguna instrucción que nombre el estado de otro worker.",
        },
        {
          title: "2. Identificadores que caducan",
          status: "working",
          body: "La memoria compartida solo se alcanza mediante identificadores (handles) marcados con una generación, en una tabla por kernel. Los identificadores obsoletos, falsificados y de otro kernel se rechazan, y las comprobaciones de rango son seguras frente a desbordamientos.",
        },
        {
          title: "3. Un propietario, rellenado con ceros",
          status: "working",
          body: "Un objeto compartido tiene un único worker propietario, los que no son propietarios son rechazados y el traspaso retira el acceso a quien lo cede. Las asignaciones nuevas llegan rellenas con ceros.",
        },
        {
          title: "4. Copias, nunca punteros",
          status: "working",
          body: "Los programas se comunican mediante copias acotadas. Quien registra quién envió el mensaje es la máquina virtual, no el mensaje, y las listas de acceso se aplican en el momento del envío.",
        },
        {
          title: "5. Autoridad que no se puede reclamar",
          status: "working",
          body: "El privilegio empieza en cero y un programa no puede elevar el suyo. Las operaciones a nivel de sistema, como crear y terminar procesos y cambiar listas de acceso, requieren un nivel de privilegio que se concede desde fuera.",
        },
        {
          title: "6. Los fallos se quedan donde ocurren",
          status: "working",
          body: "Las operaciones ilegales provocan fallos clasificados que se gestionan por worker o por proceso. Las colas están acotadas y se culpa al emisor, y los datos de control de la pila de llamadas son invisibles para el programa.",
        },
      ],
    },
    {
      kind: "cards",
      heading: "Del conjunto de instrucciones al escritorio",
      cards: [
        {
          title: "Las aplicaciones no tienen llamadas al sistema",
          status: "working",
          body: "Cada aplicación de Elara es una imagen empaquetada que se carga como su propio proceso. Solo llega al sistema operativo enviando mensajes a servicios, como las autoridades de sistema de archivos, procesos, red, ventanas y usuarios, que ven la identidad de cada llamante marcada por la máquina.",
          points: [
            "Las autoridades son código de confianza y forman parte de la base de confianza.",
            "El navegador, el terminal, el editor y las herramientas de desarrollo son aplicaciones corrientes escritas en el lenguaje de Elara. El script de una página web se ejecuta dentro del navegador, que se ejecuta dentro del aislamiento de la máquina, sin ninguna vía de escape nativa fuera de la máquina virtual.",
          ],
        },
        {
          title: "Admisión de código",
          status: "partial",
          body: "La autoridad de procesos puede verificar las firmas de desarrollador antes de lanzar. Por defecto se comprueban las imágenes firmadas y las no firmadas se ejecutan igualmente, y la autoridad certificadora de desarrollador es un marcador de posición de desarrollo. La firma obligatoria todavía no se aplica.",
        },
      ],
    },
    {
      kind: "stats",
      heading: "Lo que dicen las pruebas",
      items: [
        { value: "391", label: "sondas de fallos diseñadas para fallar (11,098 instancias generadas)" },
        { value: "146", label: "programas de control positivo" },
        { value: "228", label: "pruebas unitarias en C" },
        { value: "76", label: "sondas del Security Test Centre" },
      ],
      note: "Última medición el 21 y 22 de noviembre de 2026, ejecutando los binarios de prueba precompilados del proyecto: pasaron 11,083 de las 11,098 instancias de fallo generadas (15 fallos que el proyecto aún no ha diagnosticado o que son sondas obsoletas), pasaron 218 de 218 pruebas unitarias en C en el runner que se compiló, y el arnés host del Security Test Centre pasó 14 de 14 comprobaciones, que cubren 70 subpruebas de denegación. Consulta Verificación para ver qué establecen y qué no establecen.",
    },
    {
      kind: "list",
      heading: "Lo que no afirmamos",
      intro: "Las afirmaciones de seguridad necesitan límites. Estas son las que este sitio no hace.",
      items: [
        "Que Elara sea inhackeable, inmune o demostrablemente segura. La evidencia son pruebas y diseño, no una demostración formal ni una auditoría independiente.",
        "Que el aislamiento esté impuesto por hardware hoy. Lo impone la máquina virtual de software. Las mismas reglas son la intención de diseño para el silicio, y un modelo de hardware coincide con la máquina virtual en simulación, aunque parte de la aplicación de esas reglas todavía no se ha mostrado ahí.",
        "Que una aplicación nunca pueda ralentizar a otra. El planificador es justo, pero todavía no hay cuotas de CPU ni de memoria.",
        "Que la memoria liberada se borre. Las asignaciones llegan rellenas con ceros, pero la memoria no se limpia al liberarse.",
        "Que solo se ejecute código firmado. La comprobación de firmas existe, pero no es obligatoria por defecto.",
        "Que la máquina virtual esté libre de defectos. La propia suite de pruebas del proyecto ha encontrado y corregido defectos reales, incluidas escaladas de privilegios, que es la razón de que exista.",
      ],
    },
    {
      kind: "text",
      heading: "Dónde se aplica esto",
      paragraphs: [
        "Todo lo anterior lo aplica la máquina virtual en C. Un error en ese intérprete es un error en la frontera, y por eso el proyecto invierte en sondas diseñadas para fallar: cada una intenta una operación ilegal y solo pasa si la máquina provoca el fallo concreto. El objetivo del trabajo en silicio es llevar las mismas reglas al hardware, donde un defecto en el software del host no puede eludirlas. Consulta la página Silicio para ver hasta dónde se ha llegado.",
      ],
    },
  ],
};

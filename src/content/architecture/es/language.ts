import type { ArchPage } from "../types";

export const language: ArchPage = {
  slug: "language",
  nav: "Lenguaje",
  title: "Lenguaje y toolchain",
  headline: "Un lenguaje con la forma de la máquina.",
  lede:
    "El software de Elara se escribe en E, un lenguaje de tipado estático similar a C cuya estructura refleja el modelo de ejecución: kernels, workers, mensajes tipados y listas de acceso explícitas. Se compila a ensamblador EPA y se empaqueta en un ejecutable firmado.",
  teaser: "El lenguaje E, la canalización del compilador, las herramientas de desarrollo y el soporte de IA.",
  blocks: [
    {
      kind: "text",
      heading: "Por qué un lenguaje nuevo",
      paragraphs: [
        "Un lenguaje para el modelo de Elara tiene que decir dónde viven los datos, quién puede enviar a quién y qué aspecto tiene un mensaje, ya que la máquina aplica las tres cosas. En E son construcciones normales del código fuente: un worker declara el tipo de mensaje que acepta, un kernel declara su lista de acceso y el trabajo masivo se escribe como una tarea atómica. El compilador comprueba todo lo que puede antes de que la máquina compruebe el resto en tiempo de ejecución.",
        "El propio sistema operativo, incluidos el escritorio, el navegador, el terminal y estas herramientas de desarrollo, está escrito en E: unos 800 archivos fuente y cerca de un millón de líneas.",
      ],
    },
    {
      kind: "code",
      heading: "Cómo es E",
      intro: "Un kernel declara quién puede enviarle mensajes. Un worker recibe un mensaje tipado y envía una copia tipada hacia delante. Ambos ejemplos son código real del proyecto.",
      title: "far_signal_helper.e (extracto)",
      code: `acl {
  "example.far_signal_helper" -> target;
}

function forward_signal(int value) => int {
  local HelperSignal outbound;
  outbound.value = value;
  far_signal("example.far_signal_helper", target, outbound);
  return value;
}

worker entry(HelperSignal ingress) {
  forward_signal(ingress.value);
}`,
      caption: "El bloque acl pone en lista blanca qué kernel remoto puede enviar señales a qué worker local. far_signal envía una copia tipada a un worker con nombre en otro kernel.",
    },
    {
      kind: "code",
      intro: "Los workers guardan su estado en variables estáticas que persisten de un mensaje al siguiente. El compilador genera el bucle de espera.",
      title: "player_avatar.e (extracto)",
      code: `@attributes signal_mail_box_size:16384
worker player_intent_ingress(KeyInput input) {
  static int x;
  static int y;
  static int size;
  int key_code = input.key_code;
  int pressed = input.pressed;

  if (size) {
  } else {
    x = 640;
    y = 360;
    size = 48;
  }`,
    },
    {
      kind: "code",
      intro: "El trabajo masivo se escribe como una tarea atómica: una función, ejecutada sobre muchos elementos virtuales repartidos entre hilos reales.",
      title: "at_async_smoke.e (extracto)",
      code: `at_entry double_it(u32 idx, AtBody body) {
  int i = 0;
  int acc = 0;
  while (i < 20000) {
    acc = acc + i;
    i = i + 1;
  }
  if (idx == 0) {
    ghs_store_i32(body, 4, ghs_load_i32(body, 0) * 2);
  }
}

// launched with:
launch_a = request_at_async(double_it, a, 4, 2);`,
    },
    {
      kind: "cards",
      heading: "El lenguaje en seis ideas",
      cards: [
        {
          title: "Kernels y workers",
          status: "working",
          body: "Un kernel por unidad de código fuente inicia workers y espera. Un worker es un manejador para un mensaje tipado, o para una unión de tipos. El lenguaje no tiene hilos, bloqueos ni variables compartidas.",
        },
        {
          title: "Mensajes tipados y validados",
          status: "working",
          body: "Un tipo declarado es un diseño de mensaje estructurado, con un ID de tipo estable y un validador generado. Los tipos pueden llevar rangos de auditoría, y una compilación de producción rechaza los tipos cuya validación tenga huecos. Un tipo puede marcarse como solo interno para que nunca pueda llegar desde fuera.",
        },
        {
          title: "Estricto sobre dónde viven los datos",
          status: "working",
          body: "Los registros temporales, las variables locales escalares, los objetos tipados de la arena de bytes y el estado estático por worker son clases de almacenamiento distintas, y los tipos de identificador (handle), como las referencias a pools y las referencias a registros compartidos, tienen sus propias reglas. Los identificadores dinámicos no pueden cruzar la frontera de un mensaje.",
        },
        {
          title: "Control de acceso en el código fuente",
          status: "working",
          body: "Los bloques acl declaran quién puede enviar señales a qué worker, y los bloques gsm_acl declaran registros compartidos con nombre y sus permisos de lectura y escritura. El compilador avisa cuando un kernel no tiene bloque acl. Las declaraciones de pipeline hacen que cada envío a un tipo de destino de la lista se compruebe por tipos.",
        },
        {
          title: "Fallos y recuperación",
          status: "working",
          body: "Un programa puede provocar un fallo con una política recuperable, reiniciable o de detención del sistema, registrar manejadores de fallos por proceso y leer su propio historial de fallos. El comportamiento de cola llena por worker es seleccionable: fault, try o drop.",
        },
        {
          title: "Simplicidad deliberada",
          status: "working",
          body: "No hay operadores binarios a nivel de bits (funciones con nombre los proporcionan), no hay literales de coma flotante (la aritmética de float pasa por builtins con nombre sobre patrones de bits exactos), y la división entera y el resto tienen una semántica fija y documentada. Esto mantiene el lenguaje lo bastante pequeño para implementarlo en hardware y para portarlo a sí mismo.",
        },
      ],
    },
    {
      kind: "table",
      heading: "Del código fuente al ejecutable",
      intro: "El compilador es un programa en C que hoy se ejecuta en el host. Se está construyendo un segundo compilador escrito en E.",
      columns: ["Etapa", "Qué hace"],
      rows: [
        ["Preprocesado", "Includes, defines y líneas condicionales, con un mapa de código fuente por línea para que los errores apunten al lugar correcto."],
        ["Análisis léxico y sintáctico", "Tokens con validación estricta de UTF-8, y después un árbol sintáctico de kernels, workers, funciones, tareas atómicas y tipos."],
        ["Análisis semántico", "Diseños de tipos, reglas de tipo de identificador, comprobaciones de listas de acceso, identidad del kernel, expansión de funciones, tablas de reflexión e inferencia de rangos de auditoría."],
        ["Emisión", "Escribe ensamblador EPA, con registros de manifiesto para la identidad del kernel, las listas de acceso, los pools y los puntos de entrada."],
        ["Reducción sin pila", "Reescribe el código de estilo pila a las instrucciones de palabra local del conjunto de instrucciones real, que no tiene pila de operandos."],
        ["Peephole (opcional)", "Propagación de copias y eliminación de escrituras muertas sobre bloques básicos con -O1 y superior."],
        ["Ensamblado y empaquetado", "Un ensamblador guiado por descriptores produce kernels binarios, que se agrupan en un ejecutable ELXPE001 firmado."],
      ],
      note: "Una compilación de proyecto tiene exactamente una unidad raíz llamada entry.e más unidades hijas. En cada herramienta se compila un sello de versión del toolchain, y cambiarlo invalida los binarios obsoletos.",
    },
    {
      kind: "table",
      heading: "Herramientas de desarrollo",
      intro: "Valoradas a partir del código que existe y se ejecuta.",
      columns: ["Herramienta", "Qué es", "Estado"],
      rows: [
        ["Drivers del compilador", "e2epa (de E a ensamblador), e2epabin (de E a ejecutable) y un generador de auditoría.", "Funciona"],
        ["Ensamblador", "De dos pasadas, guiado por descriptores, compartido con la tabla de opcodes del intérprete.", "Funciona"],
        ["Servicio de depuración", "Un pequeño servicio TCP alrededor de la máquina virtual: paso a paso, ejecutar hasta la espera, puntos de interrupción, instantáneas e inspección de bandejas de entrada.", "Funciona"],
        ["Elara IDE", "Un IDE sustancial en Python con editor, árbol de proyecto, compilación y depuración, y una interfaz de control para IA. Necesita el servidor de interfaz independiente.", "Funciona"],
        ["Constructor de proyectos", "Genera la estructura de proyectos de frameworks en C++ y Python, incluido un arnés de depuración.", "Funciona"],
        ["Soporte de editor", "Resaltado de sintaxis de E para VS Code. Sin servidor de lenguaje.", "Funciona (solo resaltado de sintaxis)"],
        ["Motor de JavaScript (EJS)", "Un motor de JavaScript escrito en E, de unas 66,000 líneas, contrastado con Node mediante un script oráculo.", "Parcial"],
        ["Toolchain de E autoalojado", "El compilador, el ensamblador y el escritor de paquetes reimplementados en E para ejecutarse dentro de Elara OS. Todavía no hay herramienta de línea de comandos instalada.", "Parcial"],
        ["Depurador estilo hipervisor", "Un depurador planificado que ejecuta un invitado a velocidad nativa y sale a un monitor.", "Planificado"],
      ],
      note: "El compilador todavía no reduce todas las construcciones. Por ejemplo, los bucles for se analizan pero aún no se pueden compilar, así que el código E usa while; el proyecto mantiene un registro de límites conocidos. Se exige que el compilador falle de forma ruidosa en lugar de generar código incorrecto en silencio.",
    },
    {
      kind: "cards",
      heading: "Nativo de IA, en la práctica",
      intro: "«AI-native» abarca varias cosas distintas. Aquí está cada una y hasta dónde ha llegado.",
      cards: [
        {
          title: "Inferencia escrita en E",
          status: "working",
          body: "Una pila de redes neuronales escrita por completo en E: un formato de modelo, importación de configuración de Hugging Face y de safetensors, un tokenizador, una caché de clave-valor y ejecutores de tareas atómicas por etapa para las capas del transformer. Sigue la arquitectura de decodificador Phi-3. El proyecto documenta la ejecución de un checkpoint de 32 capas que completa correctamente un prompt corto y coincide con un oráculo de referencia. Esa ejecución necesita pesos del modelo que no están en el repositorio, y no la hemos reproducido para esta página, por lo que no publicamos ninguna cifra de velocidad.",
        },
        {
          title: "Claude como cliente de Elara OS",
          status: "working",
          body: "Un cliente de la API de Anthropic, un flujo de inicio de sesión, y una herramienta de línea de comandos y una ventana de asistente escritas en E que se ejecutan dentro de Elara OS. El streaming no está implementado, y el asistente todavía no controla el sistema operativo en nombre del usuario.",
        },
        {
          title: "Acceso de agentes a las apps",
          status: "partial",
          body: "El gestor de ventanas puede servir instantáneas estructuradas de los widgets de una app y entregar entrada para un agente de IA, condicionado a una concesión de consentimiento del usuario limitada en el tiempo. Está construido, y una prueba en vivo sigue pendiente.",
        },
        {
          title: "Uso agéntico de herramientas y aceleración por hardware",
          status: "planned",
          body: "Un bucle de uso de herramientas para el comando Claude, y un plan por etapas para llevar la inferencia a la reducción a tareas atómicas, la ejecución estilo GPU, un chip coprocesador y el modelo de hardware. Ambos son solo planes escritos.",
        },
      ],
    },
    {
      kind: "callout",
      title: "Sin construcciones de IA en el lenguaje",
      body: "El lenguaje E no tiene un tipo tensor ni ninguna palabra clave de aprendizaje automático. El trabajo de IA vive en la biblioteca estándar, en las apps del sistema operativo y en las herramientas de desarrollo, de modo que puede cambiar sin cambiar el conjunto de instrucciones.",
    },
  ],
};

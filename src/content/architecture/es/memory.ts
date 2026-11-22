import type { ArchPage } from "../types";

export const memory: ArchPage = {
  slug: "memory",
  nav: "Memoria",
  title: "Memoria",
  headline: "Memoria que siempre tiene exactamente un propietario.",
  lede:
    "En Elara no hay punteros. Un programa llega a la memoria compartida únicamente a través de identificadores (handles) que la máquina comprueba en cada uso, y cada objeto compartido tiene un solo propietario a la vez.",
  teaser: "Estado privado de los workers, handles, propiedad y registros compartidos.",
  blocks: [
    {
      kind: "layers",
      heading: "Dónde vive la memoria",
      intro: "Desde la máquina entera hasta un único worker.",
      layers: [
        { name: "Máquina", detail: "Un almacén de registros con nombre y control de acceso (GSM) con 65,536 entradas, compartido por todos los procesos." },
        { name: "Proceso", detail: "Un propietario, un nivel de privilegio, una sesión y uno o más kernels." },
        { name: "Kernel", detail: "Una tabla de handles (GHS) con 65,536 ranuras (slots), grupos dinámicos declarados por la imagen y una cola de mensajes acotada para cada worker." },
        { name: "Worker", detail: "Cuatro registros, 64 palabras de argumentos del sistema, 32,768 palabras locales, una arena de bytes, 4,096 marcas de ámbito y una pila de llamadas oculta." },
      ],
      caption: "Una confusión de nombres que conviene conocer: Global Handle Space (GHS) es por kernel. Global Shared Memory (GSM) es el almacén de toda la máquina.",
    },
    {
      kind: "cards",
      heading: "Privada por construcción",
      cards: [
        {
          title: "Memoria privada del worker",
          status: "working",
          body: "Cada worker tiene sus propios registros, palabras locales y arena de bytes. Las instrucciones acceden a ellos solo mediante pequeños índices dentro del registro del propio worker, y el contador de programa es un par (bloque, desplazamiento) cuyos límites se comprueban en cada lectura de instrucción. No hay ninguna instrucción que tome un puntero del anfitrión ni una dirección en bruto.",
          points: [
            "Palabras locales: 32,768 por worker. Arena de bytes: 64 KiB por defecto, fijada por worker según el programa.",
            "La asignación por ámbitos permite al compilador reutilizar espacio a medida que se cierran los ámbitos léxicos.",
            "El estado de un worker ronda los 190 KB, así que un kernel con las 256 ranuras de worker ocupadas supone unos 67 MB de espacio de direcciones. Las páginas sin tocar se devuelven al anfitrión.",
          ],
        },
        {
          title: "Rellena de ceros al asignar",
          status: "working",
          body: "Los objetos compartidos y las arenas nuevas empiezan a cero, de modo que un programa nunca ve lo que dejó uno anterior. La memoria no se borra al liberarse; la puesta a cero ocurre cuando se asigna.",
        },
      ],
    },
    {
      kind: "cards",
      heading: "Objetos compartidos: handles y propiedad",
      cards: [
        {
          title: "Handles con sello de generación (GHS)",
          status: "working",
          body: "Los objetos compartidos son búferes de copia cero en una tabla por kernel. Un handle tiene 64 bits: un índice de ranura de 32 bits y una generación de 32 bits. Cada acceso comprueba que la ranura está dentro del rango, está en uso y que la generación coincide. Liberar una ranura incrementa su generación, de modo que un identificador obsoleto es rechazado en lugar de llegar al siguiente ocupante. La ranura 0 nunca se emite.",
          points: [
            "Tipos de objeto: bytes, enteros de 32 bits, flotantes de 32 bits, píxeles y cadenas.",
            "Las comprobaciones de rango son seguras frente a desbordamientos, incluidos los desplazamientos elegidos para dar la vuelta.",
            "Un handle de un kernel no significa nada en otro, porque cada kernel tiene su propia tabla.",
          ],
        },
        {
          title: "Un propietario a la vez",
          status: "working",
          body: "Cada objeto tiene un único worker propietario, y el acceso directo depende de ello. La propiedad cambia mediante un traspaso explícito, tras el cual se rechaza al propietario anterior. Entre kernels, el traspaso desconecta la memoria de una tabla y la adopta en la otra sin copiarla.",
          points: [
            "Los objetos llevan procedencia: una etiqueta, el origen que los causó, el titular anterior y un ID de estado que se mantiene estable entre traspasos aunque el handle cambie.",
            "La asignación puede devolver un código de error en lugar de provocar un fallo, para los programas que quieran gestionar el agotamiento por sí mismos.",
          ],
        },
        {
          title: "Grupos dinámicos",
          status: "working",
          body: "La memoria ampliable se declara en la imagen del programa, con un worker propietario, un tamaño de elemento y límites de crecimiento, de modo que lo que un worker puede llegar a ocupar se conoce en el momento de la carga. Los handles de grupo incorporan al worker propietario dentro del propio handle.",
        },
      ],
    },
    {
      kind: "diagram",
      heading: "Propiedad, paso a paso",
      intro: "Solo el propietario puede tocar un objeto. Traspasarlo es una sola instrucción, y desde ese momento se rechaza al propietario anterior.",
      id: "handover",
    },
    {
      kind: "diagram",
      heading: "Por qué un identificador obsoleto no puede llegar a un objeto nuevo",
      intro: "Un handle es una ranura y una generación. Liberar una ranura incrementa su generación, así que un handle conservado falla incluso después de que la ranura se reutilice.",
      id: "stale-handle",
    },
    {
      kind: "cards",
      heading: "Registros compartidos: GSM",
      cards: [
        {
          title: "Registros con nombre y control de acceso",
          status: "working",
          body: "GSM es el único almacén de toda la máquina. Los registros se identifican por un hash de nombre de 64 bits y cada uno declara quién puede leerlo o escribirlo, con alcance de proceso, global o de sesión. Las actualizaciones cambian por un nuevo búfer con recuento de referencias, de modo que los lectores ven el contenido antiguo o el nuevo, y una compuerta de primero en entrar, primero en salir ordena a los escritores de cada registro. Los registros se eliminan cuando termina el proceso propietario. Los fotogramas de vídeo viajan por el mismo almacén.",
        },
        {
          title: "Cifrado en línea y vinculación con TPM",
          status: "partial",
          body: "Un conjunto de instrucciones vincula bloques de memoria compartida a un modelo de TPM y sella el estado en un almacenamiento externo no volátil. Están implementadas en la VM como el modelo por software de una función diseñada para el hardware.",
        },
      ],
    },
    {
      kind: "table",
      heading: "Límites de un vistazo",
      intro: "Constantes de arquitectura y valores por defecto, tomados de la implementación.",
      columns: ["Elemento", "Valor"],
      rows: [
        ["Registros por worker", "4"],
        ["Palabras locales por worker", "32,768 (32 bits)"],
        ["Pila de llamadas oculta", "1,024 marcos de 32 bytes (fija)"],
        ["Marcas de ámbito por worker", "4,096"],
        ["Workers por kernel", "256"],
        ["Ranuras de handle por kernel (GHS)", "65,536 (65,535 utilizables)"],
        ["Registros en el almacén de toda la máquina (GSM)", "65,536"],
        ["Bytes copiados a un registro por llamada", "hasta 1,024"],
        ["Mensajes pendientes por worker", "1,024"],
      ],
      note: "Todavía no hay cuotas de memoria ni de CPU por proceso. Un libro de cuentas de memoria por kernel suma el uso con fines de diagnóstico, pero nada hace cumplir un presupuesto a partir de él.",
    },
  ],
};

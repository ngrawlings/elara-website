import type { ArchPage } from "../types";

export const instructionSet: ArchPage = {
  slug: "instruction-set",
  nav: "Conjunto de instrucciones",
  title: "Conjunto de instrucciones",
  headline: "Un conjunto de instrucciones pequeño, de coste fijo y sin pila de operandos.",
  lede:
    "EPA tiene 184 entradas en una única tabla de opcodes que comparten el ensamblador, el intérprete y el modelo de hardware. Cada instrucción en tiempo de ejecución realiza una cantidad acotada de trabajo.",
  teaser: "184 opcodes, los formatos, las familias y ensamblador real.",
  blocks: [
    {
      kind: "stats",
      items: [
        { value: "184", label: "entradas en la tabla de opcodes" },
        { value: "169", label: "instrucciones en tiempo de ejecución" },
        { value: "115", label: "opcodes de un byte (slim)" },
        { value: "69", label: "opcodes de dos bytes (full)" },
      ],
      note: "Contados a partir de la tabla de opcodes en la compilación 61 del toolchain (22 de noviembre de 2026). 15 de las entradas de dos bytes son registros del cargador que describen un programa y nunca se ejecutan.",
    },
    {
      kind: "text",
      heading: "Dos tamaños de instrucción",
      paragraphs: [
        "Las instrucciones de uso frecuente ocupan un byte. Las unidades más grandes o especializadas usan un opcode de dos bytes. El bit más alto del primer byte selecciona cuál, y los bits siguientes de un opcode de un byte lo encaminan a una unidad funcional, igual que haría un decodificador de hardware. Los operandos siguen como campos fijos en little-endian, de modo que la longitud de cada instrucción se conoce a partir de su opcode.",
        "La numeración es un contrato de codificación: cambiarla implica recompilar todas las imágenes de programa. El conjunto es estable, pero no está congelado. Se añadieron y retiraron instrucciones hasta finales de 2026, y los números retirados se dejan sin asignar en lugar de reutilizarse.",
      ],
    },
    {
      kind: "table",
      heading: "Familias de instrucciones",
      intro: "Los recuentos son entradas de la tabla de opcodes. Los ejemplos son mnemónicos reales.",
      columns: ["Familia", "Recuento", "Ejemplos"],
      rows: [
        ["Ruta de datos escalar y de palabras locales", "16", "SET_LW, ALU_LW, JCMP_LW"],
        ["Control y planificación", "16", "JMP, WAIT_FOR_DATA, REQUEST"],
        ["Llamadas, entradas y señales", "15", "CALL, RET, ENTRY_EXEC, FAR_SIGNAL, BLOCKING_SIGNAL"],
        ["Heap local de bytes y grupos dinámicos", "14", "L_SCOPE_ENTER, RLB_MOV4, F64_L"],
        ["Transferencia de kernels y workers", "15", "WORKER_TRX, RESOLVE_WORKER, G_KEEP"],
        ["Espacio de identificadores (objetos compartidos)", "16", "G_ALLOC, G_XFER, G_RECAST"],
        ["Memoria compartida (registros con nombre)", "7", "GSM_PUBLISH_L, GSM_GET, GHS2GSM_COPY_L"],
        ["Contexto, identidad y sistema", "16", "SET_CONTEXT, VM_STATE, BLOCKING_CALL"],
        ["Control de procesos", "9", "PROCESS_SPAWN, PROCESS_KILL, DYNLIB_IMPORT"],
        ["Aritmética de enteros anchos", "13", "ADD_WORDS, MUL_WORDS, RNG_FILL"],
        ["Control virtual chip a chip (eUCI)", "4", "EUCI_LISTEN, EUCI_SEND32_L"],
        ["TPM y memoria compartida con cifrado en línea", "9", "GSM_TPM_BIND, TPM_SPI_NVRAM_SEAL"],
        ["Controlador de vídeo", "8", "VIDEO_PORT_COUNT, VIDEO_MODE_SET_L"],
        ["Coma flotante IEEE-754 de 128 bits", "11", "F128_BIN_L, F128_FMA_L, F128_PARSE_L"],
        ["Registros del cargador (no ejecutables)", "15", "ENTRY_START, KERNEL_ID, FUNC_START"],
      ],
    },
    {
      kind: "cards",
      heading: "Reglas de diseño",
      cards: [
        {
          title: "Sin pila de operandos",
          status: "working",
          body: "Los valores viven en las palabras locales de un worker y en cuatro registros. No hay nada que apilar ni desapilar, lo que facilita implementar el conjunto de instrucciones en hardware.",
        },
        {
          title: "Solo primitivas de tiempo fijo",
          status: "working",
          body: "La regla del proyecto es que el coste de ninguna instrucción puede crecer con un operando. Por ejemplo, las instrucciones de relleno y de blit de pantalla tocan como máximo 16 píxeles de una fila por instrucción, y los bucles masivos se expresan en el lenguaje. Se eliminaron varias instrucciones de hash y de tramos (span) para respetar esta regla.",
        },
        {
          title: "La criptografía no está en el conjunto de instrucciones",
          status: "working",
          body: "No hay opcodes de hash ni de cifrado. Se ofrece aritmética de enteros anchos (hasta 4,096 bits), y las bibliotecas criptográficas del sistema operativo están escritas en el lenguaje Elara sobre ella.",
        },
        {
          title: "Una pila de llamadas oculta",
          status: "working",
          body: "CALL y RET guardan la información de retorno en una pila privada de la VM de exactamente 1,024 marcos de 32 bytes cada uno, que ninguna instrucción puede leer ni escribir. Los tamaños son constantes de arquitectura compartidas con el diseño de hardware.",
        },
        {
          title: "Tipos numéricos exactos",
          status: "working",
          body: "La coma flotante de 32 bits tiene un orden de evaluación fijo, y la de 128 bits es una implementación solo con enteros que da resultados idénticos en cualquier anfitrión. Los usan la hoja de cálculo y las bibliotecas numéricas.",
        },
      ],
    },
    {
      kind: "code",
      heading: "Qué aspecto tiene",
      intro: "Los programas de Elara normalmente se escriben en el lenguaje Elara y se compilan a ensamblador EPA (.epaasm), un formato de texto plano con una instrucción por línea. Este es un programa de prueba real del proyecto que llama a una función y comprueba el resultado.",
      title: "cs_call_ret_basic.epaasm (extracto)",
      code: `SET_LW 0 7              ; local[0] = 7
SET_LW 1 9              ; local[1] = 9
CALL 5 2 0              ; call function 5 with 2 argument words from local[0]
STORE_LR 2 r0           ; keep the result
JCMP_LW 128 9 2 16 fail ; if result != 16, jump to fail
HOST_SIGNAL             ; report success to the host
fail:
END
ENTRY_END
FUNC_START 5 8
LOAD_RL r0 0            ; first argument
LOAD_RL r1 1            ; second argument
ALU_LW 0 0 3 0 1        ; local[3] = local[0] + local[1] (i32 add)
RET_LW 3                ; return local[3]
FUNC_END`,
      caption: "El orden y los anchos de los operandos provienen de una única tabla de descriptores, de modo que el ensamblador, el intérprete y el modelo de hardware coinciden.",
    },
    {
      kind: "cards",
      heading: "Imágenes de programa y carga",
      cards: [
        {
          title: "Cómo se carga un programa",
          status: "working",
          body: "El cargador recorre la imagen una sola vez, decodifica el ancho de cada instrucción y rechaza opcodes truncados o desconocidos, y luego construye tablas de búsqueda para funciones y tareas atómicas, de modo que las llamadas no tengan que recorrer la imagen. Las imágenes pueden ser un blob plano, un paquete (bundle) o el contenedor firmado que se usa para las aplicaciones, que además registra la generación de Elara a la que va dirigido. Una imagen compilada para otra generación se rechaza.",
        },
        {
          title: "La interfaz del kernel",
          status: "working",
          body: "El intérprete ejecuta por sí mismo la parte local de cada instrucción, y llama hacia fuera a través de una tabla de 52 hooks para todo lo que necesita estado del sistema: arrancar workers, enviar señales entre kernels, crear procesos, etcétera. Es la costura entre el conjunto de instrucciones y los servicios del kernel, y es donde se conectaría un backend distinto.",
        },
      ],
    },
  ],
};

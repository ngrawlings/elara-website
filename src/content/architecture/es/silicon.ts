import type { ArchPage } from "../types";

export const silicon: ArchPage = {
  slug: "silicon",
  nav: "Silicio",
  title: "Silicio",
  headline: "Un diseño de hardware que existe en simulación.",
  lede:
    "Elara está diseñada para ejecutarse en hardware. La máquina virtual es la referencia de cómo se comporta la máquina, y se está construyendo y verificando contra ella una descripción de hardware de la misma máquina. Esta página dice con exactitud hasta dónde se ha llegado.",
  teaser: "El diseño de hardware y una escalera de estado honesta.",
  blocks: [
    {
      kind: "table",
      heading: "La escalera de estado",
      intro: "Desde el código fuente hasta un chip en manos de alguien. Cada peldaño tiene un significado distinto, y los separamos a propósito.",
      columns: ["Etapa", "Dónde está"],
      rows: [
        ["Existe la descripción de hardware (VHDL)", "Sí. Unos 160 componentes, 102 composiciones y 60 paquetes de interfaz."],
        ["Pasa la simulación", "El seguimiento del proyecto registra 156 de 160 componentes y 101 de 102 integraciones como superados (26 de octubre de 2026). Una integración figura como fallida."],
        ["Coincide con la máquina virtual", "18 de 18 programas de prueba entre kernels coinciden por completo con la máquina virtual en simulación (20 de noviembre de 2026). 143 de 146 instrucciones se verificaron a través del núcleo integrado en la última auditoría de tabla del proyecto, que desde entonces ha quedado por detrás del conjunto de instrucciones."],
        ["Se sintetiza y cabe en una FPGA", "Solo una sonda de síntesis de front-end. Sin resultados de colocación y enrutado ni de temporización."],
        ["Se ejecuta en una placa FPGA", "Sin evidencia en el proyecto."],
        ["Arranca el Elara OS real en hardware o en su modelo", "Todavía no. El arnés de arranque usa hitos simulados, y el sistema operativo real arranca en la máquina virtual."],
        ["Chip fabricado", "No. El proyecto no documenta ninguna fundición, nodo de proceso, tape-out ni tamaño de die."],
      ],
      note: "Estos son los registros del propio proyecto, tomados de sus documentos confirmados a fecha de 22 de noviembre de 2026, y no se volvieron a ejecutar para esta página. Este sitio no indica ningún calendario de silicio porque el proyecto no documenta ninguno.",
    },
    {
      kind: "cards",
      heading: "El diseño",
      cards: [
        {
          title: "Disposición de núcleos",
          status: "partial",
          body: "El primer objetivo FPGA son ocho ranuras de núcleo delgadas, con dos motores de ancho completo unidos a las ranuras 0 y 1. El árbol de hardware se construye componente a componente y todavía no define un procesador unificado.",
        },
        {
          title: "Jerarquía de memoria",
          status: "partial",
          body: "Tres niveles: L1 adyacente al núcleo, L2 para la RAM de contexto de los workers, y una SRAM L3 global en el chip que contiene el almacén de registros compartidos y la memoria de vídeo, sin volcado a DRAM. Cada núcleo en ejecución es dueño de exactamente un enlace a un banco de memoria. Los objetivos declarados del proyecto son 128 MiB para la primera FPGA y 16 GiB para un primer chip comercial. La DRAM externa es un único canal temporal, y no se ha elegido ninguna pieza de memoria.",
        },
        {
          title: "Enlaces entre chips",
          status: "partial",
          body: "Los chips se comunican mediante eUCI, una capa de protocolo diseñada para Elara sobre UCIe, con una topología en cadena (daisy-chain) verificada en simulación. El enlace físico UCIe no está diseñado: el adaptador del proveedor y la capa física aún están por seleccionar.",
        },
        {
          title: "Confianza de arranque y dispositivos seguros",
          status: "partial",
          body: "La confianza en el arranque es una comparación de hash con un valor guardado por un TPM, reflejada en pruebas de componentes. Los dispositivos seguros se especifican como un protocolo USB cuyo lado de dispositivo está pensado para FPGAs, y todavía no hay una descripción de hardware para él.",
        },
        {
          title: "Diferencias intencionadas",
          status: "working",
          body: "El proyecto mantiene una lista escrita de los puntos en que el modelo de hardware difiere de la máquina virtual a propósito: autoridad de temporización, el reloj, la duración de ejecución, la capacidad de workers, dónde se colocan las instrucciones de ancho completo y la ruta de vídeo. La máquina virtual sigue siendo la autoridad sobre el comportamiento y es siempre la vía de recuperación.",
        },
      ],
    },
    {
      kind: "callout",
      title: "Por qué la máquina virtual va primero",
      body: "Construir primero la máquina como software dio al proyecto una referencia completa y comprobable del conjunto de instrucciones, las reglas de memoria y el sistema operativo. El trabajo de hardware tiene así un objetivo preciso, y cada simulación puede compararse con él. El coste es que las garantías de seguridad de hoy son las de la máquina virtual, y el hardware tiene que ganarse de nuevo cada una.",
    },
  ],
};

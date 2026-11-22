import type { Block } from "../types";

export const overviewBlocks: Block[] = [
  {
    kind: "text",
    heading: "Una idea, construida desde abajo",
    paragraphs: [
      "Los ordenadores convencionales comparten un único espacio de memoria entre muchos programas y luego intentan separarlos con barreras. Elara está diseñada al revés. Los programas están hechos de pequeños workers que poseen cada uno un estado privado, no comparten nada por defecto y cooperan solo pasándose mensajes y traspasando la propiedad de los datos. El sistema operativo, el lenguaje y el silicio están diseñados en torno a esa única idea.",
      "Todo lo descrito en esta sección es la máquina virtual Elara Parallel Assembly (EPA), que hoy es la implementación de referencia de la máquina, y el Elara OS y el lenguaje que se ejecutan sobre ella. Las páginas se escriben a partir del código fuente del proyecto y, cuando un documento de diseño y el código discrepan, prevalece el código.",
    ],
  },
  {
    kind: "layers",
    heading: "La pila hoy",
    layers: [
      { name: "Aplicaciones y el escritorio de Elara OS", detail: "Escritas en el lenguaje de Elara. Cada app es su propio proceso.", tone: "vm" },
      { name: "Autoridades de Elara OS", detail: "Pantalla, entrada, almacenamiento, red, usuarios y procesos, cada una un pequeño programa que es dueño de una sola cosa.", tone: "vm" },
      { name: "Máquina virtual EPA", detail: "El conjunto de instrucciones, el planificador, las reglas de memoria, la mensajería y el control de acceso. Una biblioteca en C de unas 44,000 líneas.", tone: "vm" },
      { name: "Host", detail: "Una aplicación en C++ y un chipset virtual de E/S en un ordenador corriente.", tone: "host" },
      { name: "Silicio de Elara", detail: "Un diseño de hardware que se ejecuta en simulación y coincide con la máquina virtual en sus programas de prueba. Todavía no hay chip.", tone: "future" },
    ],
    caption: "Las capas resaltadas son las que existen y se ejecutan hoy.",
  },
  {
    kind: "table",
    heading: "Lo que existe hoy",
    columns: ["Parte", "Estado", "Detalle"],
    rows: [
      ["Máquina virtual EPA", "Funciona", "Conjunto de instrucciones de 184 entradas, planificador, memoria, mensajería, fallos y control de acceso. Un intérprete de CPU."],
      ["Elara OS", "Funciona en la máquina virtual", "Escritorio, apps, línea de comandos y servicios. Se ejecuta en la máquina virtual sobre un host Linux."],
      ["Lenguaje y herramientas", "Funciona", "Un compilador, ensamblador, depurador, IDE y herramientas de proyecto. Consulta Lenguaje."],
      ["Modelo de hardware", "Parcial", "Pasa la simulación y coincide con la máquina virtual en sus programas de prueba."],
      ["FPGA o chip", "Todavía no", "Sin evidencia de una ejecución en placa ni de un chip fabricado."],
      ["Ejecución en GPU", "Planificado", "Un objetivo de diseño. Hoy no se ejecuta ningún código en GPU."],
    ],
    note: "Elara es propietaria y aún está en una fase temprana. El proyecto no documenta fechas de lanzamiento, y este sitio no indica ninguna.",
  },
];

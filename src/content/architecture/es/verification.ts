import type { ArchPage } from "../types";

export const verification: ArchPage = {
  slug: "verification",
  nav: "Verificación",
  title: "Verificación y estado",
  headline: "Medido, con los límites marcados.",
  lede:
    "Las afirmaciones de Elara vienen con su evidencia. Esta página enumera qué se cuenta, cómo se prueba, qué no establecen las pruebas y los términos bajo los que se comparte el proyecto.",
  teaser: "Recuentos de pruebas, benchmarks, licencia y lo que sigue abierto.",
  blocks: [
    {
      kind: "stats",
      heading: "Contado desde el código fuente",
      items: [
        { value: "184", label: "entradas en la tabla de instrucciones" },
        { value: "43,879", label: "líneas de C en la máquina virtual" },
        { value: "815", label: "archivos fuente del sistema operativo en E (unos 1.0M de líneas)" },
        { value: "559", label: "archivos de descripción de hardware (unas 293k líneas)" },
      ],
      note: "Contado el 22 de noviembre de 2026 en la compilación 61 del toolchain, a partir del repositorio del proyecto. El repositorio tiene unos 4,100 commits desde el 28 de abril de 2026.",
    },
    {
      kind: "table",
      heading: "Cómo se prueba",
      columns: ["Capa", "Qué es", "Tamaño"],
      rows: [
        ["Pruebas unitarias en C", "Pruebas nativas de las piezas de memoria, identificadores, pools y planificador de la máquina virtual.", "228 pruebas"],
        ["Sondas de fallos", "Programas que intentan una operación ilegal y solo pasan si la máquina provoca el fallo concreto. Muchos son variantes de fuzzing generadas.", "391 archivos de sonda, 198 de ellos plantillas de fuzzing"],
        ["Controles positivos", "Programas que deben ejecutarse sin errores, para demostrar que las sondas fallan por la razón correcta.", "146 archivos"],
        ["Pruebas del lenguaje y del toolchain", "Programas en el lenguaje de Elara, que comprueban sobre todo el compilador autoalojado, el constructor y las herramientas de línea de comandos.", "1,274 archivos, de los cuales 1,014 prueban el toolchain"],
        ["Security Test Centre", "Un catálogo de sondas de ataque para un sistema en ejecución, con un arnés host que ejecuta los casos de denegación.", "76 sondas y 2 escaneos"],
        ["Comprobaciones del sistema operativo", "Comprobaciones que necesitan un Elara OS arrancado: pruebas en Python, en shell y dentro del propio SO.", "133 externas y 51 dentro del SO"],
        ["Simulación de hardware", "Testbenches para cada componente y composición de hardware, y programas de paridad entre kernels contra la máquina virtual.", "Consulta Silicio"],
      ],
      note: "Los lints estáticos del conjunto de instrucciones y de los formatos de operandos se ejecutan como parte de la compilación. Existen perfiles de compilación con sanitizadores de direcciones y de comportamiento indefinido, pero no se encontró ningún sistema de integración continua, así que las tasas de éxito de la suite completa son lo que los desarrolladores registraron por última vez.",
    },
    {
      kind: "cards",
      heading: "Lo que las pruebas no establecen",
      cards: [
        {
          title: "Probado, no demostrado",
          status: "partial",
          body: "Las sondas están diseñadas para fallar y han encontrado defectos reales, que se corrigieron. No son una demostración formal, y el proyecto no ha tenido una auditoría de seguridad independiente.",
        },
        {
          title: "Máquina virtual, no silicio",
          status: "partial",
          body: "Las pruebas de seguridad ejecutan la máquina virtual de software. El modelo de hardware se verifica por separado y parte de la aplicación de las reglas todavía no se ha mostrado ahí.",
        },
        {
          title: "Algunos resultados están pendientes",
          status: "partial",
          body: "Aún falta una ejecución registrada de todas las sondas del Security Test Centre sobre un Elara OS completamente arrancado, y un pequeño número de instancias de sondas de fallos fallan actualmente y están en proceso de triaje.",
        },
      ],
    },
    {
      kind: "table",
      heading: "Rendimiento, tal como lo midió el proyecto",
      intro: "Son mediciones de los desarrolladores tomadas de los propios documentos del proyecto. Compara solo con ejecuciones en la misma máquina.",
      columns: ["Medición", "Resultado", "Notas"],
      rows: [
        ["Coste del intérprete por instrucción", "unos 30 ns, desde unos 190 ns", "Septiembre de 2026, tras la optimización del intérprete. No se ha vuelto a medir desde los cambios posteriores en el conjunto de instrucciones."],
        ["Traspaso de worker a worker", "unos 7 µs (3.8 µs inmediato)", "100,000 viajes de ida y vuelta a través de un kernel."],
        ["Traspaso entre kernels", "unos 17 µs", "Mismo método."],
        ["Coste de lanzamiento de una tarea atómica", "unos 9.8 µs por elemento individual, 0.2 µs en bloques de 64", "65,536 elementos casi vacíos."],
        ["Densidad del código compilado", "igual o inferior al recuento de instrucciones de x86 compilado con gcc -O2 en los kernels de benchmark del proyecto", "Esto compara recuentos de instrucciones ejecutadas, no tiempo."],
      ],
      note: "Estas cifras describen el intérprete en el hardware propio de los desarrolladores y no son una afirmación sobre la velocidad absoluta. Se omiten los resultados de inferencia con modelos grandes porque son anteriores a cambios posteriores y no se han vuelto a medir.",
    },
    {
      kind: "cards",
      heading: "Términos y estado",
      cards: [
        {
          title: "Licencia",
          status: "working",
          body: "Elara es propietaria: todos los derechos están reservados, y no es de código abierto ni software libre. El conjunto de instrucciones, los opcodes y la semántica se designan por separado como una arquitectura protegida. Todavía no hay un proceso de contribución público.",
        },
        {
          title: "Estabilidad",
          status: "working",
          body: "La máquina virtual ha salido de su etapa alfa: el trabajo nuevo se centra ahora en la estabilidad y la seguridad, y el conjunto de instrucciones es estable pero no está congelado. La propia lista de comprobación del proyecto registra 748 elementos completados y 156 abiertos, y la puerta de actualización segura del sistema operativo para una alfa pública todavía no se cumple.",
        },
        {
          title: "Fechas",
          status: "planned",
          body: "El proyecto no documenta fechas de lanzamiento, y este sitio tampoco.",
        },
      ],
    },
  ],
};

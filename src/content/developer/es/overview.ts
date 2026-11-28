import type { Block } from "../types";

/** Bloques que se muestran en la página de inicio de la guía para desarrolladores, encima del índice de páginas. */
export const overview: Block[] = [
  {
    kind: "cards",
    heading: "Por dónde empezar",
    cards: [
      {
        title: "Nuevo en Elara",
        body: "Lee Presentación de E, después Compilar e instalar, y luego escribe el comando «Hola, mundo». Es el programa completo más corto y muestra todo el ciclo, desde el código fuente hasta un programa instalado.",
      },
      {
        title: "Crear una app",
        body: "Tipos de programa compara las cuatro clases de programa. Cada «Hola, mundo» es un proyecto completo con su script de instalación, y Ejemplos tiene recetas para archivos, temporizadores, redes y más.",
      },
      {
        title: "Consultar algo",
        body: "Tipos del sistema lista los mensajes que acepta y devuelve cada autoridad. La página de la biblioteca estándar cubre todos los módulos. Errores comunes convierte los errores del compilador en soluciones.",
      },
    ],
  },
  {
    kind: "callout",
    title: "Cómo se ha comprobado esta guía",
    body: "Todos los ejemplos de E de estas páginas compilan con el compilador de E actual (build 61 del toolchain). Los programas «Hola, mundo» también se compilaron y se empaquetaron en paquetes .eos con las herramientas de Elara; todavía no se han ejecutado de principio a fin en Elara OS para esta guía. Lo que se dice sobre el lenguaje sigue al compilador allí donde este y la especificación escrita no coinciden.",
  },
];

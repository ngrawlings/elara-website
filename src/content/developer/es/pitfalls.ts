import type { DevPage } from "../types";

export const pitfalls: DevPage = {
  slug: "pitfalls",
  group: "reference",
  nav: "Errores comunes",
  title: "Errores comunes",
  headline: "Lo que pilla desprevenido a quien empieza con E.",
  lede:
    "La mayoría de estos casos producen un error claro del compilador; unos pocos compilan y luego se comportan mal. Se recogen aquí para que puedas reconocerlos rápido. Cuando la causa es un límite actual del compilador y no una regla del lenguaje, se indica.",
  teaser: "Errores del compilador y sorpresas que pillan a quien empieza a programar en E, y qué hacer en su lugar.",
  blocks: [
    {
      kind: "table",
      heading: "Estructura del programa",
      columns: ["Síntoma", "Causa y solución"],
      rows: [
        ["kernel block must declare kernelId(\"...\")", "Todo kernel necesita kernelId(\"name\")."],
        ["'kernalId' has been renamed to 'kernelId'", "La palabra clave estuvo mal escrita hasta diciembre de 2026. El código antiguo solo necesita la nueva grafía."],
        ["ingress type … needs a validation{} block", "Todo tipo que recibe un worker necesita un bloque validation { }, que se ejecuta antes que el worker. Una compilación de desarrollo acepta también @attributes skip_validation en el tipo."],
        ["kernel block must not declare parameters", "Escribe kernel(), sin parámetros."],
        ["acl block must follow a kernel declaration", "Pon acl { } y gsm_acl { } después del bloque kernel."],
        ["program must declare at least one worker", "Un archivo .e necesita un kernel y al menos un worker."],
        [".em files are include-only", "Compila el archivo .e que incluye el módulo, no el módulo."],
        ["Todo lo que espera al kernel se queda colgado", "Mantén un bucle while (wid = kernel_wait_signal()) { system_dispatch(); } al final de kernel()."],
      ],
    },
    {
      kind: "table",
      heading: "Sintaxis",
      columns: ["Síntoma", "Causa y solución"],
      rows: [
        ["expected ';' … near '++'", "++ y -- son instrucciones, no expresiones. Escribe j = i; i++; en lugar de j = i++;"],
        ["x & 1 == 1 da un resultado incorrecto", "Como en C, & tiene menor precedencia que ==. Escribe (x & 1) == 1."],
        ["expected ';' after enum member", "Los miembros de un enum terminan en ; y no en ,"],
        ["type … has a bare top-level body", "Pon las sentencias en un bloque validation { }, o deja el cuerpo vacío: {}."],
        ["expected top-level declaration con int f(…) { }", "Las funciones se declaran como function f(…) => int { }."],
        ["Error de análisis con 1.5", "No hay literales de coma flotante. Usa los builtins f32."],
        ["invalid character literal", "Un literal de carácter es un byte ASCII o un escape como '\\n'. Escribe los demás bytes como números."],
        ["unexpected character '\\' junto a un nombre con tildes", "En la práctica, los identificadores deben ser ASCII. El texto no ASCII no da problemas dentro de las cadenas."],
      ],
    },
    {
      kind: "table",
      heading: "Estado y memoria",
      columns: ["Síntoma", "Causa y solución"],
      rows: [
        ["static decl … is only allowed inside a worker", "Mantén el estado en el worker y pasa los valores a las funciones como argumentos."],
        ["local decl … must be byte[N] or a declared type", "Los arrays locales son búferes de bytes: local byte[16] words; y local_load_i32 / local_store_i32."],
        ["global dynamic pool … is not supported", "Declara el pool dentro del worker que es su dueño, y pasa un dynamic_pool_ref a las funciones."],
        ["ingress type … cannot contain dynamic ref fields", "Los mensajes no pueden llevar handles. Envía una copia de los datos en su lugar."],
        ["cannot assign to … a received message is read-only", "Copia el mensaje en una variable local, cambia la copia y envía esa."],
        ["Valores extraños o corrupción tras un búfer local grande", "La arena local tiene unos 64 KB y el desbordamiento no se comprueba. Mueve los datos grandes a un pool o a un objeto GHS."],
        ["a worker returns no value", "Usa return; sin valor para salir antes de un worker. Para responder al remitente, envía un mensaje o usa signal_reply."],
      ],
    },
    {
      kind: "table",
      heading: "Comportamiento",
      columns: ["Sorpresa", "Explicación"],
      rows: [
        ["-7 % 2 es 1, no -1", "% redondea hacia abajo y / trunca. Usa a - (a / b) * b para obtener el resto de C."],
        ["Un validador no se ejecutó nunca", "Los mensajes recibidos se validan automáticamente. Las variables locales y los parámetros de función solo se comprueban donde llamas a validate(x);"],
        ["the fault code must be an integer literal", "fault(code, …) admite un literal o un #define, no una variable."],
        ["resolve(text) devolvió una coincidencia para un texto desconocido", "El mapa de cadenas da por hecho que su entrada es una de sus claves. Usa un switch de cadenas para la entrada externa."],
        ["Un argumento literal de cadena rellenó también el int siguiente", "Pasar \"text\" donde el siguiente parámetro es un int también pasa la longitud en bytes, cuando la llamada tiene menos argumentos que parámetros."],
        ["El emisor provocó un fallo tras una pausa", "La cola del receptor estuvo llena durante 200 ms. Elige signal_full_try o signal_full_drop, o regula el ritmo del emisor."],
        ["Una app compila pero nunca aparece", "Su host todavía no la conoce. Revisa el manifiesto, la ruta de instalación y el registro descritos en las páginas «Hola, mundo»."],
      ],
    },
    {
      kind: "callout",
      title: "Ejecuta el compilador desde la raíz del repositorio",
      body: "El compilador busca en el directorio actual, después en la biblioteca estándar del repositorio y después en una copia instalada en /usr/local/e/include. Si lo ejecutas desde otro sitio, puede tomar una copia instalada más antigua y producir errores confusos.",
    },
  ],
};

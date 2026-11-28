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
        ["kernel block must declare kernalId(\"...\")", "Todo kernel necesita kernalId(\"name\"). Se escribe kernalId, con a."],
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
        ["control-flow stack depth mismatch at label E_FOR_HEAD…", "Los bucles for todavía no se pueden compilar. Usa while."],
        ["lex: unexpected character '&'", "No hay operadores binarios a nivel de bits. Usa bit_and_i32, bit_or_i32 y bit_xor_i32 de common/bytes.em."],
        ["Error de análisis con +=, ++ o <<", "Escribe x = x + 1, y usa shl32 / shr32."],
        ["expected ';' after enum member", "Los miembros de un enum terminan en ; y no en ,"],
        ["type … has a bare top-level body", "Pon las sentencias en un bloque validation { }, o deja el cuerpo vacío: {}."],
        ["expected top-level declaration con int f(…) { }", "Las funciones se declaran como function f(…) => int { }."],
        ["Error de análisis con 1.5 o 'A'", "No hay literales de coma flotante ni de carácter. Usa los builtins f32 y valores numéricos de byte."],
        ["unexpected character '\\' junto a un nombre con tildes", "En la práctica, los identificadores deben ser ASCII. El texto no ASCII no da problemas dentro de las cadenas."],
      ],
    },
    {
      kind: "table",
      heading: "Estado y memoria",
      columns: ["Síntoma", "Causa y solución"],
      rows: [
        ["static decl … is only allowed inside a worker", "Mantén el estado en el worker y pasa los valores a las funciones como argumentos."],
        ["unknown identifier en una variable reg", "Las variables locales reg no funcionan en el compilador actual. Usa variables locales normales."],
        ["local decl … must be byte[N] or a declared type", "Los arrays locales son búferes de bytes: local byte[16] words; y local_load_i32 / local_store_i32."],
        ["global dynamic pool … is not supported", "Declara el pool dentro del worker que es su dueño, y pasa un dynamic_pool_ref a las funciones."],
        ["ingress type … cannot contain dynamic ref fields", "Los mensajes no pueden llevar handles. Envía una copia de los datos en su lugar."],
        ["Un cambio en un mensaje recibido no tiene efecto", "Los mensajes recibidos son de solo lectura. Cópialo en una variable local, cambia la copia y envía esa."],
        ["Valores extraños o corrupción tras un búfer local grande", "La arena local tiene unos 64 KB y el desbordamiento no se comprueba. Mueve los datos grandes a un pool o a un objeto GHS."],
        ["return is not allowed in … body", "Un worker no puede volver antes de tiempo. Estructúralo con if / else."],
      ],
    },
    {
      kind: "table",
      heading: "Comportamiento",
      columns: ["Sorpresa", "Explicación"],
      rows: [
        ["-7 % 2 es 1, no -1", "% redondea hacia abajo y / trunca. Usa a - (a / b) * b para obtener el resto de C."],
        ["Un validador no se ejecutó nunca", "La validación solo se ejecuta cuando llamas a validate(x), y el resultado debe asignarse: int ok = validate(x);"],
        ["fault(code, …) se rechaza", "El código de fallo debe ser un literal entero, no una variable."],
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

import type { DevPage } from "../types";

export const languageBasics: DevPage = {
  slug: "language-basics",
  group: "language",
  nav: "Fundamentos",
  title: "Fundamentos del lenguaje E",
  headline: "Tipos, funciones y flujo de control.",
  lede:
    "Las partes cotidianas de E: archivos fuente, tipos primitivos y declarados, arrays y tramos de bytes, cadenas, funciones, flujo de control y operadores. Todos los ejemplos de esta página compilan con el compilador de E actual.",
  teaser: "Archivos, tipos, arrays, cadenas, funciones, flujo de control y operadores.",
  blocks: [
    {
      kind: "text",
      heading: "Archivos fuente",
      paragraphs: [
        "Un programa en E es un archivo .e. Es una unidad de traducción y debe declarar exactamente un bloque kernel y al menos un worker. El código compartido vive en módulos .em, que contienen tipos, funciones y constantes #define y solo pueden incluirse, nunca compilarse por sí solos.",
        "#include es el del preprocesador de C. El compilador busca primero junto a tu archivo y después en la biblioteca estándar (stdlib/), de modo que #include \"common/string.em\" trae un módulo estándar y #include \"my_types.em\" uno del proyecto.",
      ],
    },
    {
      kind: "code",
      lang: "e",
      title: "guide_math.em y un programa que lo usa",
      code: `// guide_math.em: an include-only module
#define GUIDE_LIMIT 100

type Range(int lo, int hi) {}

inline function guide_min(int a, int b) => int {
  if (a < b) { return a; }
  return b;
}

// program.e
#include "guide_math.em"          // project module, found next to this file
#include "common/bytes.em"        // standard library module

type Start(int v) { validation { return v; } }

kernel() { kernelId("guide.include"); start_worker(w); }

worker w(Start s) {
  int m = guide_min(s.v, GUIDE_LIMIT);
  int low = bit_and_i32(m, 255);
}`,
      caption: "Los nombres #define se sustituyen en todo el árbol de inclusiones, así que pon un prefijo de módulo a las constantes públicas.",
    },
    {
      kind: "table",
      heading: "Tipos primitivos",
      intro: "int es la palabra de trabajo. Su aritmética da la vuelta módulo 2³². Los valores más anchos y de coma flotante pasan por builtins y por los módulos num/.",
      columns: ["Tipo", "Bytes", "Notas"],
      rows: [
        ["i8, u8, byte, char", "1", "i8 se extiende con signo al leerse; los demás se extienden con ceros."],
        ["i16, u16, short", "2", "i16 y short se extienden con signo."],
        ["int, i32, u32, float", "4", "float es un patrón de bits de 32 bits que se usa mediante los builtins f32_*."],
        ["i64, u64, long, double", "8", "La aritmética ancha pasa por builtins y por num/wide.em y num/f64.em."],
        ["string, local_ref, gsm_ref, ref, dynamic_pool_ref, dynamic_element_ref", "8", "Identificadores de dos palabras: un desplazamiento y una longitud, o un índice y una generación."],
        ["void", "0", "Solo como tipo de retorno."],
      ],
      note: "No hay literales ni operadores de coma flotante. 1.5 no se analiza; construye los valores con i32_to_f32_bits y combínalos con f32_add_bits y sus hermanas.",
    },
    {
      kind: "code",
      heading: "Tipos declarados",
      intro: "type es la única forma de declarar una estructura. Los campos pueden escribirse como lista de parámetros o como lista entre llaves. Los bloques con nombre tras los campos añaden un validador, una identidad y una tabla de rangos de auditoría (consulta Seguridad y fallos).",
      lang: "e",
      title: "types.e (extracto)",
      code: `type Point(int x, int y) {}

type Child {
  int child_id;
  Point position;
  u8 flags;
  i16 depth;
} {
  validation {
    if (child_id < 0) {
      fault(1000002, "A child can not have a negative id", fault_resettable());
    }
    return child_id;
  }
}

enum Colour {
  RED;
  GREEN;
  BLUE;
}

type Paint {
  Colour colour;
  int[4] mix;
} {}

worker builder(Child msg) {
  local Child c;
  c.child_id = 7;
  c.position.x = 10;
  c.flags = 300;            // a u8 keeps the low byte: 44
  c.depth = -2;             // sign-extended when read back
  local Paint p;
  p.colour = Colour.GREEN;
  p.mix[2] = 5;
  int size = sizeof(Child);
  int kind = typeid(Child); // a stable type id
}`,
      caption: "Los miembros de un enum terminan en punto y coma y se leen como Name.MEMBER. Se numeran desde 0; un miembro puede fijar su propio valor, como en RED = 10;, y los siguientes continúan desde ahí. El cuerpo de un tipo es {} vacío o bloques con nombre; un cuerpo suelto con instrucciones se rechaza.",
    },
    {
      kind: "callout",
      title: "Los mensajes que recibes son de solo lectura",
      body: "Asignar un valor a un campo de un mensaje recibido es un error de compilación. Para cambiar un valor y reenviarlo, cópialo en una variable local del mismo tipo, cambia la copia y envía esa.",
    },
    {
      kind: "code",
      heading: "Arrays y tramos de bytes",
      intro: "Un array local fijo es un búfer de bytes, local byte[N], o un tipo declarado. Las funciones aceptan parámetros string, byte[] e int[], que el compilador pasa como un tramo (desplazamiento, longitud) y comprueba en cada punto de llamada.",
      lang: "e",
      title: "arrays.e (extracto)",
      code: `function sum_words(int[] words, int count) => int {
  int total = 0;
  int i = 0;
  while (i < count) {
    total = total + local_load_i32(words, i * 4);
    i = i + 1;
  }
  return total;
}

function text_len(string s, int n) => int {
  return n;
}

worker w(Start msg) {
  local byte[16] words;              // fixed size: a literal
  local_store_i32(words, 0, 40);
  local_store_i32(words, 4, 2);
  int total = sum_words(words, 2);   // 42

  int n = msg.count;
  if (n > 256) { n = 256; }
  local byte[n] scratch;             // runtime size: a bare, in-scope int
  memset(scratch, n, 0);

  int len = text_len("héllo");       // the literal also fills n with its byte length, 6
}`,
      caption: "Un búfer int[] debe ser múltiplo de 4 bytes. Una variable local de tamaño en tiempo de ejecución acepta una variable simple, no una expresión: local byte[n * 2] se rechaza.",
    },
    {
      kind: "text",
      heading: "Cadenas",
      paragraphs: [
        "En E, el texto son bytes UTF-8. Un string es un tramo, un desplazamiento y una longitud en bytes, y las longitudes son siempre en bytes. La comparación es exacta byte a byte, sin normalización Unicode.",
        "Las funciones no devuelven cadenas. El formateo es en dos pasadas: se pide la longitud, se reservan los bytes en el llamante y después se rellenan con una función _into. common/string_builder.em ofrece sobre esto un constructor por anexado y plantillas con ?.",
        "El analizador léxico rechaza el UTF-8 mal formado en los literales de cadena. El texto no ASCII está bien dentro de las cadenas, pero mantén los identificadores en ASCII: el preprocesador estropea los nombres no ASCII.",
      ],
    },
    {
      kind: "code",
      heading: "Funciones",
      intro: "Una función se escribe con el nombre primero y el tipo de retorno después de =>. Las funciones inline se fusionan en el llamante. Una función variádica pone ... al final y lee sus argumentos extra como palabras de 32 bits.",
      lang: "e",
      title: "functions.e (extracto)",
      code: `function clamp(int v, int lo, int hi) => int {
  if (v < lo) { return lo; }
  if (v > hi) { return hi; }
  return v;
}

inline function square(int v) => int {
  return v * v;
}

function sum_all(int base, ...) => int {
  int total = base;
  int i = 0;
  while (i < vararg_count()) {
    total = total + vararg_i32(i);
    i = i + 1;
  }
  return total;
}

worker w(Start s) {
  int a = clamp(s.v, 0, 10);
  int b = square(a);
  int c = sum_all(1, 2, 3, 4);   // 10
}`,
      caption: "Las funciones normales pueden ser recursivas; las funciones inline no. Una función puede devolver una referencia de pool, de elemento, de GSM o genérica, pero no un local_ref: pasa en su lugar un búfer propiedad del llamante.",
    },
    {
      kind: "code",
      heading: "Flujo de control",
      intro: "if / else if / else, while, for, switch con caída entre casos y default, break y continue funcionan como en C.",
      lang: "e",
      title: "control.e (dentro de un worker)",
      code: `int t = 0;
for (int i = 1; i <= 10; i++) {
  if (i == 3) { continue; }
  t += i;
}

switch (t) {
  case 0: t = 1; break;
  case 1:
  case 2: t = 2; break;
  default: t = -t;
}

if (t > 0) { t = 0; } else if (t < -100) { t = -100; } else { t = t + 1; }`,
    },
    {
      kind: "callout",
      title: "Salir antes de un worker",
      body: "Un return; sin valor en un worker termina el trabajo con el mensaje actual, y el worker espera el siguiente. Un worker no devuelve ningún valor, así que return x; es allí un error, y el bloque kernel no puede usar return.",
    },
    {
      kind: "code",
      heading: "Switch sobre cadenas y el mapa de cadenas",
      intro: "switch también funciona con cadenas y compara la clave entera, de modo que el texto desconocido llega a default. Un archivo también puede declarar un map {} de claves de cadena, que se lee con resolve(text). Ambos se compilan a un árbol de decisión sobre los bits UTF-8.",
      lang: "e",
      title: "string_switch.e (extracto)",
      code: `map {
  "str" => 0x100;
  "fsf" => 0x101;
}

function classify(string text) => int {
  return resolve(text);    // assumes text is one of the keys
}

function colour_code(string text) => int {
  switch (text) {
    case "red":
      return 1;
    case "blue":
      return 2;
    default:
      return 0;            // "blu", "", anything else
  }
}`,
      caption: "El mapa solo clasifica: una cadena que no está en la lista puede volver como uno de los candidatos, así que valida antes la entrada externa o usa un switch sobre cadenas. Los casos enteros y de cadena no pueden compartir un mismo switch.",
    },
    {
      kind: "table",
      heading: "Operadores",
      intro: "Los operadores tienen la precedencia de C. Los lógicos se evalúan en cortocircuito y dan 1 o 0.",
      columns: ["Quieres", "En E escribes"],
      rows: [
        ["a && b, a || b, !a", "Lo mismo. El lado derecho se omite cuando el resultado ya se conoce."],
        ["a & b, a | b, a ^ b, ~a", "Lo mismo. & tiene menor precedencia que ==, como en C, así que escribe (x & 1) == 1."],
        ["a << n, a >> n", "Lo mismo, pero >> rellena con ceros incluso si a es negativo, y la cantidad se toma módulo 32. rol32 y ror32 de common/bytes.em rotan."],
        ["x += 1, x++", "Lo mismo, con todos los operadores aritméticos y de bits. ++ y -- son instrucciones, no expresiones: int j = i++; no se analiza."],
        ["'A'", "Lo mismo: un int, aquí 65. Un byte ASCII o un escape como '\\n' o '\\x1b'."],
        ["a / b", "Trunca hacia cero, como en C."],
        ["a % b", "Redondeado hacia abajo, como en Python: el resultado toma el signo del divisor. x % 0 es 0 y no provoca un fallo."],
      ],
      note: "Como / trunca y % redondea hacia abajo, no casan con números negativos: -7 / 2 es -3, pero -7 % 2 es 1. Cuando necesites el resto que corresponde a /, escribe a - (a / b) * b.",
    },
  ],
};

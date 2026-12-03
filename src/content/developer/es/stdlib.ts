import type { DevPage } from "../types";

export const stdlib: DevPage = {
  slug: "stdlib",
  group: "reference",
  nav: "Biblioteca estándar",
  title: "La biblioteca estándar de E",
  headline: "La biblioteca estándar, módulo a módulo.",
  lede:
    "La biblioteca estándar de E es código fuente E corriente, que se incluye con #include y se compila dentro de tu programa. Abarca bytes y cadenas, formato y registro, hashing y aleatoriedad, números de más de 32 bits, registros y tablas, gráficos y el entorno de formularios que usan las apps gráficas.",
  teaser: "Cada módulo de la stdlib: para qué sirve, sus funciones principales y sus límites.",
  blocks: [
    {
      kind: "text",
      heading: "Cómo funciona la biblioteca",
      paragraphs: [
        "Incluye un módulo por su ruta bajo stdlib/, por ejemplo #include \"common/string.em\". Cada módulo tiene una guarda de inclusión, así que incluirlo dos veces no causa problemas. Un módulo de tu proyecto con la misma ruta tiene prioridad.",
        "Ningún builtin realiza una cantidad de trabajo ilimitada en una sola instrucción. Las sumas de comprobación sobre un tramo, los rellenos aleatorios, la aritmética de tramos y el relleno de rectángulos son bucles de la biblioteca estándar sobre primitivas de tiempo fijo. Así el coste de cada instrucción de la máquina sigue siendo predecible, y por eso existen módulos como crc32c.em, rng.em, span_f32.em y ghs_rect.em.",
        "E no tiene control de visibilidad, así que los módulos también exportan sus funciones auxiliares. Las tablas siguientes enumeran las funciones pensadas para las aplicaciones.",
      ],
    },
    {
      kind: "table",
      heading: "common/bytes.em: bytes y bits",
      intro: "La capa base para cadenas, protocolos binarios y registros. La incluyen unos 150 programas de Elara OS.",
      columns: ["Función", "Qué hace"],
      rows: [
        ["byte_load(off), byte_store(off, value)", "Lee o escribe un byte de la memoria local."],
        ["byte_fill(off, len, value), memset(off, len, value), byte_zero(off, len)", "Rellena un tramo."],
        ["byte_copy(dst, dst_cap, src, len), memcpy(...)", "Copia, nunca más allá de dst_cap. Devuelve los bytes escritos."],
        ["byte_move(dst, dst_cap, src, len)", "Copia segura cuando los tramos se solapan."],
        ["byte_compare(a, a_len, b, b_len), byte_equal(...)", "Comparación lexicográfica; 1 si son iguales."],
        ["byte_find(off, len, value), byte_count(off, len, value)", "Primer índice de un byte; número de veces que aparece."],
        ["bit_and_i32, bit_or_i32, bit_xor_i32, bit_not_i32", "Los operadores &, |, ^ y ~ en forma de función."],
        ["shl32, shr32, rol32, ror32(value, count)", "Desplazamientos y rotaciones. A diferencia de << y >>, un desplazamiento de 32 o más, o uno negativo, da 0."],
        ["word_byte0 … word_byte3(w)", "El byte N de una palabra, siempre entre 0 y 255, incluso cuando la palabra es negativa."],
        ["u32_load_le, u16_load_le, u32_store_le, u32_byteswap", "Acceso little-endian e inversión del orden de bytes para formatos de transmisión."],
        ["local_bytes_copy_safe(dst, dst_off, src, src_off, len)", "Copia rápida, palabra a palabra, entre dos búferes local_ref con cualquier alineación."],
      ],
    },
    {
      kind: "table",
      heading: "Cadenas, formato y registro",
      columns: ["Módulo y función", "Qué hace"],
      rows: [
        ["common/string.em: unicode_copy_into, unicode_concat_into", "Copia o une tramos UTF-8 en un búfer propiedad del llamante, truncando según su capacidad. Las funciones hermanas _len indican cuántos bytes hacen falta."],
        ["common/string.em: unicode_codepoint_count", "Número de puntos de código, en lugar de bytes."],
        ["common/string.em: i32_decimal_len, i32_decimal_into", "Escribe un entero como texto decimal."],
        ["common/string.em: unicode_format_len, unicode_format_into", "Formatea texto con marcadores {} que se rellenan con argumentos enteros."],
        ["common/string_builder.em: string_builder_begin, _append_string, _append_i32, _append_decimal_i32", "Un constructor por anexado sobre un búfer local. Las escrituras más allá del final se descartan y se señalan, pero la longitud sigue contando, de modo que sabes qué tamaño necesitabas."],
        ["common/string_builder.em: string_template_begin, _string, _i32, _finish", "Rellena uno a uno los marcadores ? de una plantilla (?? es un ? literal)."],
        ["common/exlog.em: exlog(format, len, ...), exlogt(type, level, format, len, ...)", "Escribe una línea en el registro del sistema de Elara OS, con marcadores {}. Una llamada a exlogt filtrada no hace ningún trabajo de formato."],
        ["common/egress.em: fmt_len, fmt_into, log", "Formato, y una línea de registro sin procesar en el canal host de la máquina virtual. Las apps de Elara OS normalmente usan exlog en su lugar."],
      ],
    },
    {
      kind: "table",
      heading: "Hashing, sumas de comprobación y aleatoriedad",
      columns: ["Módulo y función", "Qué hace"],
      rows: [
        ["common/hash.em: hash_u32_local_bytes, hash_u32_ghs_bytes, hash_u64_local_bytes", "FNV-1a, de 32 o 64 bits, sobre bytes locales o compartidos. hash_u32(\"literal\") se calcula en tiempo de compilación. No es criptográfico."],
        ["common/crc32c.em: crc32c_block_local, crc32c_block_ghs", "CRC-32C sobre un tramo. Inicializa con 0xFFFFFFFF, encadena tramos e invierte al final."],
        ["common/rng.em: rng_fill(dst, len)", "Bytes de la fuente aleatoria de la máquina. Úsalo para todo lo que deba ser impredecible."],
        ["common/random.em: prng_seed, prng_next, prng_next_range", "Un pequeño generador determinista (Park–Miller) para juegos y pruebas. El llamante guarda el estado. Nunca para secretos."],
        ["elara-os/epa/lib/crypto/", "SHA-256 y SHA-512 son E normal en la biblioteca del sistema operativo; no hay instrucciones de hash."],
      ],
    },
    {
      kind: "table",
      heading: "Números: num/",
      intro: "Las palabras de E son de 32 bits. Los enteros más anchos y la coma flotante viven en búferes locales propiedad del llamante y se manipulan mediante builtins que estos módulos envuelven.",
      columns: ["Módulo", "Qué ofrece"],
      rows: [
        ["num/wide.em", "Enteros de 64 y 128 bits como tramos de palabras little-endian: suma, resta, comparación, desplazamiento, multiplicación; multiplicación 32×32→64; multiplicación modular de Montgomery."],
        ["num/f64.em", "IEEE binary64, el tipo numérico de Elara Sheets. Un double es una ranura de 8 bytes en un búfer local. Las operaciones básicas son IEEE exactas; incluye análisis y formato."],
        ["num/f128.em", "IEEE binary128 por software, idéntico bit a bit en todos los hosts, además de sumas y productos escalares que acumulan en binary128 y redondean una sola vez a binary64."],
        ["common/span_f32.em", "Productos escalares, productos matriz-vector y operaciones elemento a elemento sobre tramos f32 o bf16, con un orden de reducción fijo para que los resultados sean reproducibles."],
      ],
    },
    {
      kind: "table",
      heading: "Registros, tablas y datos",
      columns: ["Módulo", "Qué ofrece"],
      rows: [
        ["common/indexed_records.em", "Un mapa dentro del worker de claves de hasta 256 bits a registros de bytes, almacenado en cuatro pools que proporcionas tú. Usa las funciones indexed_records_temporary_*; los datos persistentes van en el servicio indexed-records (consulta Tipos del sistema)."],
        ["common/relational_sql.em", "Una primera capa relacional sobre registros indexados: tablas, columnas de enteros y de texto, filas y celdas, y un analizador para una única forma de sentencia SELECT por clave primaria. No es un motor SQL general."],
        ["pjson/pjson.em", "Un lector JSON que acepta y rechaza exactamente lo mismo que json.load de Python, creado para ports nativos de herramientas de Python. Para los archivos de configuración de Elara OS usa en su lugar el analizador JSON del sistema operativo en elara-os/epa/lib/json."],
        ["common/vl_identifier.em", "Identificadores de longitud variable empaquetados como UTF-8, para ids jerárquicos."],
        ["common/reflect.em", "Reflexión de tipos; consulta Seguridad y fallos."],
      ],
    },
    {
      kind: "table",
      heading: "Sistema, fallos y señales",
      columns: ["Módulo", "Qué ofrece"],
      rows: [
        ["common/system.em", "system_dispatch(), que se llama desde el bucle de espera del kernel para responder a las peticiones de memoria (asignar, liberar, borrar y comprobar pools). Casi todos los programas lo incluyen."],
        ["common/types.em", "SystemOperation y SystemOperationType, el contenido que gestiona system_dispatch()."],
        ["common/fault_handler.em", "Registra un manejador de fallos del proceso, decide entre recuperar o terminar y lee el historial de fallos. Definir ELARA_DEFAULT_FAULT_HANDLER añade un worker manejador ya hecho."],
        ["common/signals.em", "Nombres para las políticas de cola llena: signal_full_fault, signal_full_try, signal_full_drop."],
      ],
    },
    {
      kind: "table",
      heading: "Gráficos",
      columns: ["Módulo", "Qué ofrece"],
      rows: [
        ["common/bitmap.em", "Píxeles RGBA32 en memoria local: rgba(), leer y escribir un píxel, borrar, rellenar un rectángulo, blit, mezcla alfa. La memoria local es pequeña, así que esto sirve para iconos y teselas."],
        ["common/ghs_rect.em", "Relleno de rectángulos, blit de glifos, mezcla y copias RGB escaladas sobre búferes de fotograma guardados como objetos compartidos (GHS). Lo usan el compositor y las rutas de pintado."],
        ["common/ghs_lend.em", "Prestar un objeto compartido a otro worker del mismo kernel y recuperarlo."],
        ["gfx3d/", "Una canalización 3D determinista en E puro: matemáticas, cámara, escena con nivel de detalle, descarte y ordenación en una lista de dibujo que dibuja el compositor de Elara OS. Cada valor es un patrón de bits f32."],
      ],
    },
    {
      kind: "cards",
      heading: "Bibliotecas más grandes",
      cards: [
        {
          title: "dev/ui: el entorno de formularios",
          status: "working",
          body: "El catálogo de widgets, la maquetación y el entorno de formularios sobre los que se construye toda app gráfica de Elara OS. Los formularios se diseñan como archivos .form.json y se compilan a E; tu código lee y cambia los widgets con ui_set_text, ui_value, ui_checked, ui_set_enabled y sus hermanas, y bifurca según el id de widget de cada evento. Consulta el «Hola, mundo» gráfico.",
        },
        {
          title: "nn/: redes neuronales",
          status: "partial",
          body: "Una pila de transformer escrita por completo en E: formato de modelo, importación y traducción desde Hugging Face, tokenizador, planificación y ejecutores para atención, MLP, normalización y muestreo. Tómalo como una versión preliminar: un área avanzada que todavía está cambiando.",
        },
        {
          title: "dev/compiler, dev/assembler, dev/builder",
          status: "partial",
          body: "El toolchain de E escrito en E, que se incluye en Elara OS como los comandos e2epa, e2epabin y epa-builder. Son interioridades de las herramientas, no una API para aplicaciones, y el compilador en C del host de desarrollo sigue siendo la referencia.",
        },
      ],
    },
    {
      kind: "callout",
      title: "Aún sin documentar",
      body: "common/hashmap.em y common/template.em existen en la biblioteca, pero nada en Elara OS los usa todavía y no se han verificado con el compilador actual. Se documentarán cuando lo estén.",
    },
  ],
};

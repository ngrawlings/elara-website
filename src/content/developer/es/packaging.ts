import type { DevPage } from "../types";

export const packaging: DevPage = {
  slug: "packaging",
  group: "apps",
  nav: "Empaquetado",
  title: "Paquetes y Elara Script",
  headline: "Distribuir un programa: paquetes .eos y run.es.",
  lede:
    "Los programas se distribuyen como paquetes .eos. Un paquete contiene el ejecutable, los archivos que necesite y run.es, un breve Elara Script que indica cómo instalarlo y desinstalarlo. Elara Script es pequeño a propósito: instala y registra programas, y nada más.",
  teaser: "El formato .eos, el paquete más pequeño y el lenguaje de instalación Elara Script.",
  blocks: [
    {
      kind: "text",
      heading: "Qué hay en un paquete",
      paragraphs: [
        "Un archivo .eos es un archivo tar comprimido con gzip, con run.es en la raíz, los archivos que instala y una carpeta deps/ opcional para dependencias privadas. Solo se permiten archivos y carpetas normales, sin .. en ninguna ruta.",
        "elara_dev.py pack lo construye a partir del bloque package de epa_config.json y lo firma con tu identidad de desarrollador. El ID de bundle y la versión de run.es deben coincidir con ese bloque, o pack se niega.",
      ],
    },
    {
      kind: "code",
      heading: "El paquete más pequeño",
      intro: "Un paquete no necesita ningún programa. Este instala un único archivo de texto.",
      lang: "text",
      title: "examples/eos/hello",
      code: `hello/
  run.es
  share/hello.txt

# run.es
bundle  org.elara.hello
name    "Hello"
version 1.0.0
kind    app
elara   ">=0.1.0 <1.0.0"

on install
  copy "share" "$APP_HOME/share"
  if file "$APP_HOME/share/hello.txt"
    echo "Hello $APP_VERSION installed in $APP_HOME"
  else
    fail "share/hello.txt was not copied"
  end
end

on uninstall
  echo "Goodbye from $APP_NAME"
end`,
    },
    {
      kind: "code",
      lang: "text",
      title: "empaquetar, comprobar, instalar",
      code: `python3 tools/eos_pack.py examples/eos/hello hello.eos
python3 tools/eos_pack.py --check hello.eos
sudo eos install hello.eos
cat /elara/apps/org.elara.hello/share/hello.txt
sudo eos uninstall org.elara.hello`,
    },
    {
      kind: "table",
      heading: "Elara Script: la cabecera",
      columns: ["Línea", "Significado"],
      rows: [
        ["bundle <id>", "El ID del paquete, p. ej. org.example.hello. Da nombre al directorio propio de la app, /elara/apps/<id>/."],
        ["name \"<name>\"", "El nombre visible."],
        ["version <x.y.z>", "La versión del paquete."],
        ["kind app | command | service | library", "Lo que proporciona principalmente el paquete."],
        ["elara \"<range>\"", "Qué versiones de Elara OS admite, p. ej. \">=0.1.0 <1.0.0\"."],
        ["requires <id> \"<range>\"", "Un paquete del que depende."],
      ],
    },
    {
      kind: "table",
      heading: "Elara Script: instrucciones",
      intro: "Las instrucciones van en bloques on install … end y on uninstall … end. Se proporcionan variables como $APP_HOME, $APP_NAME y $APP_VERSION; una variable no definida es un error.",
      columns: ["Instrucción", "Qué hace"],
      rows: [
        ["copy \"<from>\" \"<to>\"", "Copia un archivo o una carpeta del paquete al directorio propio."],
        ["mkdir, remove, chmod", "Gestionan carpetas y archivos dentro del directorio propio."],
        ["set, echo, fail", "Establece una variable, imprime una línea, se detiene con un error."],
        ["register app | command | service | panel | menu | user …", "Registra el programa en el sistema operativo (consulta cada «Hola, mundo»)."],
        ["unregister …", "Deshace un registro hecho por este paquete."],
        ["if <condition> … else … end", "Condiciones: exists, file, dir, equals, version y not."],
      ],
      note: "Todas las escrituras se limitan a $APP_HOME; cualquier otra se rechaza. Tras la instalación, eos sella el directorio propio: pasa a ser de solo lectura y propiedad del sistema, así que una app debe guardar sus propios datos en otro sitio. No hay bucles, funciones ni aritmética; esas palabras están reservadas para versiones posteriores.",
    },
    {
      kind: "list",
      heading: "Errores habituales",
      items: [
        "Un ID de bundle o una versión en run.es distintos de los de epa_config.json.",
        "Registrar un ejecutable que sigue en el paquete en lugar de haberse copiado a $APP_HOME.",
        "Escribir ajustes o cachés en el directorio propio de la app. Queda sellado tras la instalación.",
        "Las claves de lanzamiento y de menú tienen de 1 a 16 bytes de letras, dígitos, - y _: sin puntos.",
        "Probar un script reinstalando cada vez. sudo eos run <dir>/run.es install lo ejecuta en su sitio y solo informa de las líneas register.",
      ],
    },
  ],
};

import type { DevPage } from "../types";

export const toolchain: DevPage = {
  slug: "toolchain",
  group: "start",
  nav: "Compilar e instalar",
  title: "Compilar, empaquetar e instalar",
  headline: "Del archivo fuente al programa instalado.",
  lede:
    "Un programa de Elara pasa del código fuente en E a un ejecutable firmado, después a un paquete .eos con un pequeño script de instalación, y se instala con eos. Puedes hacer todo esto en un equipo de desarrollo con las herramientas de Elara, o dentro del propio Elara OS con su IDE y su compilador integrado.",
  teaser: "Los compiladores, la estructura de un proyecto, la compilación, el empaquetado con .eos, la instalación y cómo ver la salida.",
  blocks: [
    {
      kind: "layers",
      heading: "Del código fuente al programa instalado",
      layers: [
        { name: "Código fuente en E (.e, .em)", detail: "Tu programa, sus módulos y la biblioteca estándar." },
        { name: "e2epa", detail: "Compila un archivo .e a ensamblador EPA. Útil por sí solo para comprobar un archivo." },
        { name: "e2epabin", detail: "Compila y empaqueta uno o varios kernels en un ejecutable ELXPE firmado, .epa.bin." },
        { name: "epa-builder", detail: "Compila todos los destinos de un proyecto a partir de su epa_config.json." },
        { name: "Paquete .eos", detail: "El ejecutable, sus archivos y un script de instalación run.es, en un único archivo comprimido." },
        { name: "eos install", detail: "Comprueba el paquete, lo copia en el directorio propio de la app, lo registra y sella ese directorio." },
      ],
    },
    {
      kind: "code",
      heading: "Crear, compilar y empaquetar un proyecto",
      intro: "En un equipo de desarrollo, elara_dev.py (en elara-os/tools) crea un proyecto a partir de una plantilla, lo compila y lo empaqueta. Las clases son gui, command, service, game2d, game3d y llm.",
      lang: "text",
      title: "equipo de desarrollo",
      code: `python3 tools/elara_dev.py new ~/hello --id org.example.hello --kind command
python3 tools/elara_dev.py build ~/hello    # compile; also generates forms, translations and runs the GUI lint
python3 tools/elara_dev.py pack  ~/hello    # build/org.example.hello-0.1.0.eos, signed with your developer identity
python3 tools/elara_dev.py all   ~/hello    # build and pack in one step`,
      caption: "build primero recompila la imagen de referencia compartida (common_kernels.bin) con la que se enlazan los programas. Debe proceder del mismo toolchain que el compilador, así que no reutilices una antigua. La primera compilación tarda un rato.",
    },
    {
      kind: "code",
      intro: "Dentro de Elara OS, File › New Project en el IDE escribe los mismos archivos en ~/Projects/<name>, y la capa de desarrollador instala un proyecto de ejemplo en ~/Projects/hello. El compilador forma parte del sistema.",
      lang: "text",
      title: "terminal de Elara OS",
      code: `epa-builder --project ~/Projects/hello --e2epabin /usr/bin/e2epabin
sudo eos install ~/Projects/hello/build/org.example.hello-0.1.0.eos
hello                                   # run the installed command`,
    },
    {
      kind: "table",
      heading: "Qué contiene un proyecto",
      columns: ["Archivo", "Función"],
      rows: [
        ["src/entry.e", "El código fuente del programa: su kernel, sus workers y sus listas de acceso."],
        ["epa_config.json", "Destinos de compilación: el archivo fuente, la clase de ejecutable, la ruta de instalación, las referencias y el bloque package (id, version, name, kernels, files)."],
        ["package/run.es", "El Elara Script que instala y desinstala el programa y lo registra en el sistema operativo."],
        ["src/<name>.form.json", "Solo apps con interfaz gráfica: la disposición de la ventana, compilada a <name>.form.em."],
        ["src/locales/*.json", "Traducciones opcionales. en.json es obligatorio y se compila como respaldo."],
      ],
    },
    {
      kind: "table",
      heading: "Clases de ejecutable",
      intro: "executable.kind en epa_config.json indica a la compilación y al sistema operativo qué es un destino.",
      columns: ["Clase", "Es", "Se registra en run.es con"],
      rows: [
        ["command-line-executable", "Un comando que se ejecuta desde Bash o SSH", "register command <name> <exe>"],
        ["user-space-app", "Una app con ventanas", "register app <key> <exe> y, opcionalmente, register menu"],
        ["service-executable", "Un servicio en segundo plano de larga duración", "register service <name> <exe> [boot|manual] [user <account>]"],
        ["control-panel-plugin", "Una página del Control Panel", "register panel <id> \"<title>\" <exe>"],
        ["dynamic-library", "Un kernel al que otros programas envían mensajes", "un paquete de biblioteca y líneas requires (versión preliminar)"],
      ],
    },
    {
      kind: "text",
      heading: "Dónde viven los programas",
      paragraphs: [
        "Cada paquete instalado recibe su propio directorio, /elara/apps/<package id>/. El instalador copia allí los archivos y después sella el directorio: pertenece al sistema y es de solo lectura, así que nada, ni siquiera la propia app, puede cambiarlo después. Guarda los datos de usuario en el directorio personal del usuario y los datos de servicio en /var/lib/<account>, nunca en el directorio de la app.",
        "El registro añade un manifiesto y entradas en el índice de lanzamiento. La autoridad de procesos se niega a lanzar nada que no las tenga, así que un programa que compila pero nunca se registra no puede iniciarse.",
      ],
    },
    {
      kind: "code",
      heading: "Instalar y gestionar paquetes",
      lang: "text",
      title: "terminal de Elara OS",
      code: `sudo eos install hello.eos       # check, copy, register, seal
eos list                          # installed packages
eos info org.example.hello
eos verify org.example.hello      # check the sealed files
sudo eos uninstall org.example.hello
sudo eos run hello/run.es install # try a script in place while writing it`,
      caption: "Códigos de salida de eos: 0 correcto, 1 error, 2 uso, 3 no es root, 4 paquete no válido, 5 falta una dependencia, 6 el script ha fallado.",
    },
    {
      kind: "list",
      heading: "Ver qué hace tu programa",
      items: [
        "Comandos: la salida aparece en el terminal o en la sesión SSH que los ejecutó.",
        "Registros: exlog(\"loaded {} items\", count) escribe en el registro del sistema. En un equipo de desarrollo que ejecuta la máquina virtual, las líneas de registro aparecen en su salida con el prefijo epa:, y los fallos como líneas EPA-FAULT.",
        "Servicios: service status <name>, o lee el registro de estado que el servicio publica en memoria compartida.",
        "Apps con interfaz gráfica: lánzalas desde el menú Start una vez instaladas con una línea register menu.",
        "Pruebas: el ejecutor de pruebas unitarias de EPA ejecuta un programa compilado y comprueba las señales al host que emite; así se prueba el propio lenguaje.",
      ],
    },
    {
      kind: "cards",
      heading: "Editores y herramientas",
      cards: [
        { title: "Elara IDE", body: "Dentro de Elara OS: proyectos, el diseñador de formularios y compilaciones con el compilador integrado." },
        { title: "Visual Studio Code", body: "Resaltado de sintaxis para archivos .e y .em con vscode-e-highlighter, del repositorio de Elara." },
        { title: "Diseñador de formularios", body: "Diseña visualmente las ventanas de la interfaz gráfica; el resultado es un archivo .form.json que compila la build." },
        { title: "GUI lint", body: "elara_gui_lint revisa los proyectos con interfaz gráfica en busca de los errores comunes: texto empaquetado, orden de los workers y entradas que faltan en la lista de acceso." },
      ],
    },
  ],
};

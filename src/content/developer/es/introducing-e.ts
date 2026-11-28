import type { DevPage } from "../types";

export const introducingE: DevPage = {
  slug: "introducing-e",
  group: "start",
  nav: "Presentación de E",
  title: "Presentación de E",
  headline: "E: el lenguaje sobre el que se construye todo lo demás.",
  lede:
    "E es el lenguaje nativo de Elara. El sistema operativo, su escritorio y sus apps, su compilador y los demás lenguajes de programación de Elara están escritos en él. Se parece a C, pero su estructura sigue a la máquina: los programas son kernels de workers que intercambian mensajes tipados bajo listas de acceso que la máquina hace cumplir.",
  teaser: "Qué es E, por qué existe, cómo se construyen otros lenguajes sobre él y un primer programa.",
  blocks: [
    {
      kind: "text",
      heading: "Por qué un lenguaje nuevo",
      paragraphs: [
        "El modelo de máquina de Elara no tiene memoria compartida entre programas, ni punteros que falsificar, ni llamadas al sistema. Los programas están hechos de workers, cada uno de los cuales es dueño de su estado y acepta una sola clase de mensaje tipado. Quién puede enviar a quién se declara y se hace cumplir. Un lenguaje para esta máquina tiene que poder expresar todo eso directamente, y E lo hace: un worker declara el tipo que acepta, un kernel declara su lista de acceso y un tipo puede llevar su propio validador.",
        "E se compila a Elara Parallel Assembly (EPA), el conjunto de instrucciones de la máquina, y se empaqueta en un ejecutable firmado. El mismo programa se ejecuta hoy en la máquina virtual EPA y está diseñado para ejecutarse sin cambios en el silicio de Elara.",
      ],
    },
    {
      kind: "cards",
      heading: "La base de todos los demás lenguajes",
      intro: "Ningún otro lenguaje de Elara necesita un compilador de C ni un runtime aparte. Cada uno es un programa en E: un intérprete o un compilador escrito en E, compilado por el compilador de E y ejecutado como un kernel corriente de Elara. Cualquier lenguaje que llegue más adelante se construirá del mismo modo.",
      cards: [
        {
          title: "Elara Script",
          status: "working",
          body: "Un pequeño lenguaje de scripting para scripts de instalación y desinstalación y para automatizaciones sencillas. Su analizador léxico, su analizador sintáctico y su intérprete son E, alojados por el comando eos. Versión 1: las funciones, los bucles y la aritmética quedan reservados para versiones posteriores.",
        },
        {
          title: "JavaScript (node)",
          status: "working",
          body: "Un motor de JavaScript escrito en E: un compilador a su propio bytecode y una máquina virtual que lo ejecuta, un heap con recolección de basura y un par de docenas de módulos node:. Coincide con Node en el conjunto de pruebas del proyecto; la conformidad completa, npm y las redes aún están por llegar.",
        },
        {
          title: "JavaScript en el navegador",
          status: "working",
          body: "El mismo motor, con enlaces al DOM y al diseño de página, también en E, ejecuta los scripts de las páginas web en el navegador de Elara. El conjunto de pruebas de jQuery pasa salvo el pintado; algunas funciones, como la subida de archivos y las cookies, todavía no están hechas.",
        },
        {
          title: "E, escrito en E",
          status: "partial",
          body: "Un compilador de E escrito en E se incluye con Elara OS como los comandos e2epa y e2epabin. Está cerca del compilador de referencia, pero todavía no es capaz de recompilarse a sí mismo, así que el compilador del host de desarrollo sigue siendo la referencia.",
        },
        {
          title: "Python",
          status: "planned",
          body: "Python en Elara está planificado, construido sobre E como los demás. La biblioteca de heap compartido que usa el motor de JavaScript se diseñó pensando en él. Hoy Python solo aparece como herramientas en el host de desarrollo.",
        },
      ],
    },
    {
      kind: "code",
      heading: "Un primer vistazo",
      intro: "Este es un programa completo en E. Declara un tipo de mensaje con un validador, un kernel que se pone nombre a sí mismo e inicia un worker, una lista de acceso que permite a otro kernel enviar a ese worker, y el propio worker.",
      lang: "e",
      title: "hello.e",
      code: `type Hello(int value) {
  validation {
    return value;
  }
}

kernel() {
  kernalId("guide.hello");     // this kernel's name, hashed to a 64-bit identity
  start_worker(greeter);
}

acl {
  "guide.client" -> greeter;    // only guide.client may send to greeter
}

worker greeter(Hello msg) {
  int doubled = msg.value * 2;
  host_signal();                // tell the host (the VM or a test) we ran
}`,
      caption: "kernalId se escribe con a. El bloque kernel no recibe parámetros, y el bloque acl va después de él.",
    },
    {
      kind: "layers",
      heading: "Qué forma tiene un programa en E",
      layers: [
        { name: "Kernel", detail: "Uno por programa. Da nombre al programa, inicia sus workers y responde a las peticiones del sistema en un bucle de espera." },
        { name: "Listas de acceso", detail: "acl indica qué kernels pueden enviar a qué workers; gsm_acl indica quién puede leer o escribir los registros compartidos de los que este kernel es dueño." },
        { name: "Workers", detail: "Cada uno acepta un tipo de mensaje o una unión. El estado estático persiste entre mensajes; todo lo demás dura un mensaje." },
        { name: "Tipos", detail: "Los mensajes, los registros y el estado son tipos declarados, opcionalmente con bloques de validación, identidad y auditoría." },
        { name: "Funciones y módulos", detail: "Funciones normales, funciones inline y módulos .em, incluida la biblioteca estándar." },
      ],
    },
    {
      kind: "table",
      heading: "Si sabes C",
      intro: "E te resultará familiar, con algunas diferencias deliberadas y algunos límites actuales.",
      columns: ["En C", "En E"],
      rows: [
        ["int f(int x) { … }", "function f(int x) => int { … }"],
        ["struct", "type, con bloques opcionales validation, id y audit"],
        ["malloc, punteros, globales", "Nada de eso. Estado estático del worker, pools que pertenecen a un solo worker, identificadores (handles) comprobados y registros compartidos"],
        ["Hilos y bloqueos", "Workers y mensajes. Cada worker es dueño de su estado, así que no hay nada que bloquear"],
        ["Bucles for", "Bucles while. for se analiza, pero todavía no se puede compilar"],
        ["&, |, ^, <<, +=, ++", "bit_and_i32 y compañía de common/bytes.em, ~ para NOT, y x = x + 1"],
        ["Literales float", "Ninguno. La coma flotante pasa por builtins y num/"],
        ["errno y códigos de retorno", "fault() con una política, y respuestas de estado tipadas"],
      ],
    },
  ],
};

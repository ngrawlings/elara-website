import type { DevPage } from "../types";

export const programTypes: DevPage = {
  slug: "program-types",
  group: "apps",
  nav: "Tipos de programa",
  title: "Clases de programa de Elara OS",
  headline: "Cuatro clases de programa, un solo modelo.",
  lede:
    "Elara OS ejecuta cuatro clases de programa que puedes escribir e instalar: comandos, apps con ventanas, servicios en segundo plano y páginas del Control Panel. Se diferencian en quién las inicia y qué mensajes intercambian. Por debajo son lo mismo: un ejecutable EPA empaquetado cuyos workers hablan con el sistema operativo mediante mensajes tipados.",
  teaser: "Comandos, apps con interfaz gráfica, servicios y plugins del Control Panel comparados, y lo que tienen en común.",
  blocks: [
    {
      kind: "table",
      heading: "De un vistazo",
      columns: ["Clase", "La inicia", "Recibe primero", "Termina"],
      rows: [
        ["Comando", "Bash, el terminal o SSH", "CommandStartRequest", "Tras un CommandExitEvent y un ProcessTerminateRequest"],
        ["App con interfaz gráfica", "La shell, desde el menú Start o por su clave de lanzamiento", "ShellAppPaintRequest, y después eventos de entrada y de widgets", "Cuando se cierra su ventana principal"],
        ["Servicio", "El gestor de servicios, al arrancar o con service start", "ServiceStartRequest", "Con ServiceStopRequest, tras responder"],
        ["Plugin del Control Panel", "El Control Panel, cuando se selecciona su página", "ControlPanelPluginAttach", "Con el Control Panel"],
      ],
    },
    {
      kind: "list",
      heading: "Lo que comparten todos los programas",
      items: [
        "kernel() da nombre al programa con kernalId, inicia sus workers y repite un bucle sobre kernel_wait_signal(), llamando a system_dispatch().",
        "acl lista qué kernels pueden enviar a qué worker. Las respuestas también son entregas: el worker que envió una petición necesita una entrada para la autoridad que responderá, salvo que esté abierto a \"*\".",
        "El estado que debe durar más de un mensaje es static, dentro del worker que es su dueño.",
        "Los workers se numeran en el orden en que se declaran. Una vez registrado el número de un worker en el sistema operativo, no lo muevas: declara al final del archivo los workers que añadas más tarde.",
        "Todo programa registra un manejador de fallos. Las plantillas usan el manejador estándar por defecto.",
        "Todo mensaje rechazado o ignorado se notifica con os_drop, nunca se descarta en silencio.",
      ],
    },
    {
      kind: "code",
      heading: "El esqueleto común",
      intro: "Todas las plantillas parten de esta forma. Los includes del final añaden el manejador de fallos por defecto.",
      lang: "e",
      title: "esqueleto",
      code: `#include "common/system.em"

kernel() {
  kernalId("org.example.hello.v0.1.x");
  start_worker(hello_ingress);
  start_worker(default_fault_handler);
  fault_handler_register(worker_id(default_fault_handler));
  int source_wid;
  while (source_wid = kernel_wait_signal()) {
    system_dispatch();
  }
}

acl {
  "elara.os.entry" -> default_fault_handler;
  "*" -> hello_ingress;
}

@attributes signal_mail_box_size:2048
worker hello_ingress(SomeRequest request) {
  // ...
}

#include "elara-os/epa/common/fault_protocol.em"
#define ELARA_DEFAULT_FAULT_HANDLER
#include "common/fault_handler.em"`,
      caption: "Los ids de kernel de las plantillas siguen el formato <package id>.v<major>.<minor>.x. Los includes usan la raíz de includes de Elara OS, donde elara-os/epa/… contiene las cabeceras de protocolo del sistema operativo.",
    },
    {
      kind: "cards",
      heading: "También en Elara",
      cards: [
        {
          title: "Bibliotecas dinámicas",
          status: "partial",
          body: "Un kernel al que otros programas llegan por nombre con far_signal, cargado por la autoridad de procesos antes que la app que lo necesita, ya sea una vez para todo el sistema o en privado para una sola app. Los decodificadores de imágenes funcionan así. Empaquetar tu propia biblioteca todavía no está documentado.",
        },
        {
          title: "Paquetes solo de datos",
          status: "working",
          body: "Un paquete .eos puede contener solo archivos: fuentes tipográficas, temas, datos de ejemplo. Su run.es los copia en su directorio.",
        },
        {
          title: "Elara Script",
          status: "working",
          body: "El lenguaje de los scripts de instalación run.es. Instala y registra programas; no es un lenguaje para escribirlos. Consulta Empaquetado.",
        },
      ],
    },
    {
      kind: "callout",
      title: "Cómo se han comprobado estos ejemplos",
      body: "Cada «Hola, mundo» de esta sección se compiló y se empaquetó en un paquete .eos con el toolchain actual de Elara, y se comprobó su script de instalación. Todavía no se han ejecutado de principio a fin en Elara OS para esta guía.",
    },
  ],
};

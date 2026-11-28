import type { DevPage } from "../types";

export const helloCommand: DevPage = {
  slug: "hello-command",
  group: "apps",
  nav: "Un comando",
  title: "«Hola, mundo»: un comando",
  headline: "Tu primer comando.",
  lede:
    "Un comando es un programa de vida corta que se ejecuta desde Bash, el terminal o una sesión SSH. Recibe una única petición de inicio, escribe su salida como eventos, notifica un código de salida y pide a la autoridad de procesos que lo termine. Esta es la plantilla de comando que crea elara_dev.py new --kind command.",
  teaser: "Un comando que imprime una línea, con su script de instalación y los errores que debes evitar.",
  blocks: [
    {
      kind: "code",
      heading: "El programa",
      lang: "e",
      title: "src/entry.e",
      code: `#include "elara-os/epa/app/cli/command_protocol.em"
#include "elara-os/epa/registry/process/process_protocol.em"
#include "common/bytes.em"
#include "common/system.em"

// Copies text into a stdout event's payload (which starts at byte 16) and returns the byte count.
function hellocommand_put_text(local_ref out, local_ref text, int n) => int {
  int i = 0;
  if (n > 512) { n = 512; }
  while (i < n) {
    local_store_u8(out, 16 + i, local_load_u8(text, i));
    i = i + 1;
  }
  return n;
}

kernel() {
  kernalId("org.example.hellocommand.v0.1.x");
  start_worker(hellocommand_command_ingress);

  start_worker(default_fault_handler);
  fault_handler_register(worker_id(default_fault_handler));
  int source_wid;
  while (source_wid = kernel_wait_signal()) {
    system_dispatch();
  }
}

acl {
  "elara.os.entry" -> default_fault_handler;
  "*" -> hellocommand_command_ingress;
}

@attributes signal_mail_box_size:2048
worker hellocommand_command_ingress(CommandStartRequest request) {
  local CommandStdoutEvent out;
  local CommandExitEvent done;
  local ProcessTerminateRequest terminate_request;
  int count = hellocommand_put_text(out, "Hello from Hello command 0.1.0\\n");

  out.request_id = request.request_id;
  out.stream_id = command_stream_stdout;
  out.byte_count = count;
  out.flags = 0;
  if (request.stdout_pid > 0) {
    if (request.stdout_worker > 0) {
      far_signal(request.stdout_pid, 0, request.stdout_worker, out);
    }
  }

  done.request_id = request.request_id;
  done.exit_code = command_exit_ok;
  done.flags = 0;
  done.reserved = 0;
  if (request.stdout_pid > 0) {
    if (request.stdout_worker > 0) {
      far_signal(request.stdout_pid, 0, request.stdout_worker, done);
    }
  }

  terminate_request.request_id = request.request_id;
  terminate_request.pid = current_process_id();
  terminate_request.flags = 0;
  far_signal("elara.os.process", process_authority_default_worker, terminate_request);
  retire_worker();
}

#include "elara-os/epa/common/fault_protocol.em"
#define ELARA_DEFAULT_FAULT_HANDLER
#include "common/fault_handler.em"`,
    },
    {
      kind: "steps",
      heading: "Cómo funciona",
      steps: [
        "Bash inicia el proceso y envía a su único worker un CommandStartRequest. La petición indica adónde debe ir la salida: stdout_pid y stdout_worker, y lo mismo para stderr y stdin.",
        "El worker copia su texto en un CommandStdoutEvent. El literal de cadena rellena tanto text como n, porque un literal pasado antes de un parámetro int también aporta su longitud en bytes.",
        "Envía el evento de salida y después un CommandExitEvent con el código de salida command_exit_ok, repitiendo en ambos el request_id de la petición de inicio.",
        "Por último, pide a la autoridad de procesos que termine el proceso con un ProcessTerminateRequest y retira su worker.",
      ],
    },
    {
      kind: "code",
      heading: "El script de instalación",
      intro: "register command instala /usr/bin/hellocommand y su entrada en el índice de lanzamiento, para que Bash pueda encontrarlo por su nombre.",
      lang: "text",
      title: "package/run.es",
      code: `bundle  org.example.hellocommand
name    "Hello command"
version 0.1.0
kind    command
elara   ">=0.1.0 <1.0.0"

on install
  copy "hellocommand.epa.bin" "$APP_HOME/hellocommand.epa.bin"
  register command hellocommand "$APP_HOME/hellocommand.epa.bin"
  echo "$APP_NAME $APP_VERSION installed in $APP_HOME"
end

on uninstall
  unregister command hellocommand
end`,
    },
    {
      kind: "code",
      heading: "Compilar, instalar, ejecutar",
      lang: "text",
      title: "terminal",
      code: `python3 tools/elara_dev.py all ~/hellocommand          # development machine
sudo eos install build/org.example.hellocommand-0.1.0.eos   # Elara OS
hellocommand
Hello from Hello command 0.1.0`,
    },
    {
      kind: "list",
      heading: "Errores habituales",
      items: [
        "No repetir el request_id en cada evento de salida y en el evento de salida final. Bash los empareja por él.",
        "Escribir más de 512 bytes en un solo CommandStdoutEvent. Divide la salida larga en varios eventos.",
        "Olvidar el CommandExitEvent, el ProcessTerminateRequest o retire_worker(). La shell se queda esperando para siempre.",
        "Esperar argumentos ya analizados. argv llega como bytes sin procesar, empaquetados de cuatro en cuatro por palabra y empezando por el nombre del comando; cada comando lo divide por su cuenta (consulta Ejemplos).",
        "Nombres de comando con caracteres que no sean letras, dígitos, -, . y _, o de más de 40 bytes: Bash responde command not found.",
      ],
    },
  ],
};

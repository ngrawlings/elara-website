import type { DevPage } from "../types";

export const helloService: DevPage = {
  slug: "hello-service",
  group: "apps",
  nav: "Un servicio",
  title: "«Hola, mundo»: un servicio",
  headline: "Tu primer servicio en segundo plano.",
  lede:
    "Un servicio es un proceso de larga duración sin ventana. El gestor de servicios lo inicia al arrancar o a petición y le envía peticiones de inicio y de parada; el servicio responde a cada una y publica su estado como un registro compartido que cualquier programa puede leer.",
  teaser: "Un servicio que responde a peticiones de inicio y de parada y publica su estado en memoria compartida.",
  blocks: [
    {
      kind: "code",
      heading: "El programa",
      lang: "e",
      title: "src/entry.e",
      code: `#include "elara-os/epa/app/service/service_protocol.em"
#include "elara-os/epa/registry/process/process_protocol.em"
#include "common/bytes.em"
#include "common/system.em"

#define helloservice_status_key "org.example.helloservice.status"
#define helloservice_status_magic 7444001

type ServiceStatusRecord(int magic, int running, int pid, int state) {
  validation {
      return magic;
  }
}

function helloservice_publish_status(int running, int state) => int {
  local ServiceStatusRecord status;
  status.magic = helloservice_status_magic;
  status.running = running;
  status.pid = current_process_id();
  status.state = state;
  gsm_update(helloservice_status_key, status);
  return state;
}

kernel() {
  kernelId("org.example.helloservice.v0.1.x");
  start_worker(helloservice_service_ingress);
  start_worker(default_fault_handler);
  fault_handler_register(worker_id(default_fault_handler));
  int source_wid;
  while (source_wid = kernel_wait_signal()) {
    system_dispatch();
  }
}

acl {
  "elara.os.entry" -> default_fault_handler;
  // The service manager and the user-facing service command may both send lifecycle requests.
  "*" -> helloservice_service_ingress;
}

gsm_acl {
  global "org.example.helloservice.status" -> *.* r;
}

@attributes signal_mail_box_size:2048
worker helloservice_service_ingress(ServiceStartRequest|ServiceStopRequest event) {
  static int running;
  static int state;
  local ServiceStartResult started;
  local ServiceStopResult stopped;
  local ProcessTerminateRequest terminate;
  int event_type = typeof(event);
  int reply_pid = current_payload_load_i32(4);
  int reply_worker = current_payload_load_i32(8);

  if (event_type == typeid(ServiceStartRequest)) {
    if (running == 1) {
      started.status = service_status_already_running;
    } else {
      running = 1;
      state = service_state_running;
      helloservice_publish_status(running, state);
      started.status = service_status_ok;
    }
    started.request_id = current_payload_load_i32(0);
    started.service_pid = current_process_id();
    started.state = state;
    started.detail = 0;
    if (reply_pid > 0) {
      if (reply_worker > 0) {
        far_signal(reply_pid, 0, reply_worker, started);
      }
    }
  }

  if (event_type == typeid(ServiceStopRequest)) {
    stopped.request_id = current_payload_load_i32(0);
    stopped.service_pid = current_process_id();
    stopped.detail = 0;
    if (running != 1) {
      stopped.status = service_status_not_running;
    } else {
      stopped.status = service_status_ok;
    }
    stopped.state = service_state_stopped;
    running = 0;
    state = service_state_stopped;
    helloservice_publish_status(running, state);
    if (reply_pid > 0) {
      if (reply_worker > 0) {
        far_signal(reply_pid, 0, reply_worker, stopped);
      }
    }
    terminate.request_id = stopped.request_id;
    terminate.pid = current_process_id();
    terminate.flags = 0;
    far_signal("elara.os.process", process_authority_default_worker, terminate);
    retire_worker();
  }
}

#include "elara-os/epa/common/fault_protocol.em"
#define ELARA_DEFAULT_FAULT_HANDLER
#include "common/fault_handler.em"`,
      caption: "Las peticiones de inicio y de parada comparten sus primeros campos (request_id, reply_pid, reply_worker), así que el worker los lee por desplazamiento con current_payload_load_i32, sea cual sea el tipo que haya llegado.",
    },
    {
      kind: "steps",
      heading: "Cómo funciona",
      steps: [
        "El gestor de servicios lanza el proceso y envía un ServiceStartRequest que indica adónde debe ir la respuesta.",
        "El worker se marca como en ejecución, publica un ServiceStatusRecord con gsm_update y responde con ServiceStartResult. Un servicio real solo responde que está en ejecución cuando su recurso está listo, por ejemplo después de que llegue su TcpListenResult.",
        "El bloque gsm_acl permite a todos los programas leer el registro de estado global; solo este kernel puede escribirlo.",
        "Con ServiceStopRequest publica el estado detenido, responde y solo entonces termina su propio proceso.",
      ],
    },
    {
      kind: "code",
      heading: "El script de instalación",
      intro: "register service da a conocer el programa al gestor de servicios. register user crea una cuenta bloqueada con la que se ejecuta, con un directorio privado /var/lib/hellosvc.",
      lang: "text",
      title: "package/run.es",
      code: `bundle  org.example.helloservice
name    "Hello service"
version 0.1.0
kind    service
elara   ">=0.1.0 <1.0.0"

on install
  copy "helloservice.epa.bin" "$APP_HOME/helloservice.epa.bin"
  register user hellosvc
  register service helloservice "$APP_HOME/helloservice.epa.bin" manual user hellosvc
  echo "$APP_NAME $APP_VERSION installed; start it with: sudo service start helloservice"
end

on uninstall
  unregister service helloservice
end`,
      caption: "boot (el valor por defecto) inicia el servicio justo después de la instalación y en cada arranque; manual espera a service start. Sin user, un servicio se ejecuta como root. Al desinstalar, primero se detiene el servicio, esperando hasta 15 segundos. El run.es de la plantilla de servicio omite hoy la línea register service: añádela.",
    },
    {
      kind: "code",
      heading: "Ejecútalo",
      lang: "text",
      title: "terminal de Elara OS",
      code: `sudo eos install org.example.helloservice-0.1.0.eos
sudo service start helloservice
service status helloservice
sudo service stop helloservice`,
    },
    {
      kind: "list",
      heading: "Errores habituales",
      items: [
        "Notificar que está en ejecución antes de que el servicio pueda realmente atender.",
        "Terminar el proceso antes de responder a ServiceStopRequest.",
        "Publicar el estado con un nombre del que el servicio no es dueño, o sin una concesión de lectura en gsm_acl, de modo que nadie más puede leerlo. El nombre debe ser un literal.",
        "Ejecutarse como root cuando bastaría una cuenta dedicada.",
        "Nombres de servicio con caracteres que no sean letras, dígitos, - y _, o de más de 32 bytes. Se pueden registrar como máximo 16 servicios.",
      ],
    },
  ],
};

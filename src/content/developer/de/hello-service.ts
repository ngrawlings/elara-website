import type { DevPage } from "../types";

export const helloService: DevPage = {
  slug: "hello-service",
  group: "apps",
  nav: "Ein Dienst",
  title: "Hallo, Welt: ein Dienst",
  headline: "Dein erster Hintergrunddienst.",
  lede:
    "Ein Dienst ist ein lang laufender Prozess ohne Fenster. Der Dienstmanager startet ihn beim Booten oder auf Anfrage und sendet ihm Start- und Stopp-Anfragen; der Dienst beantwortet jede davon und veröffentlicht seinen Status als geteilten Datensatz, den jedes Programm lesen kann.",
  teaser: "Ein Dienst, der Start- und Stopp-Anfragen beantwortet und seinen Status im geteilten Speicher veröffentlicht.",
  blocks: [
    {
      kind: "code",
      heading: "Das Programm",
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
  kernalId("org.example.helloservice.v0.1.x");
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
      caption: "Start- und Stopp-Anfragen haben dieselben ersten Felder (request_id, reply_pid, reply_worker), daher liest der Worker sie über ihren Offset mit current_payload_load_i32, gleich welcher Typ eingetroffen ist.",
    },
    {
      kind: "steps",
      heading: "So funktioniert es",
      steps: [
        "Der Dienstmanager startet den Prozess und sendet eine ServiceStartRequest, die angibt, wohin die Antwort gehen soll.",
        "Der Worker markiert sich als laufend, veröffentlicht mit gsm_update einen ServiceStatusRecord und antwortet mit ServiceStartResult. Ein echter Dienst meldet „läuft“ erst, wenn seine Ressource bereit ist, zum Beispiel nachdem sein TcpListenResult eingetroffen ist.",
        "Der gsm_acl-Block erlaubt jedem Programm, den globalen Statusdatensatz zu lesen; schreiben kann ihn nur dieser Kernel.",
        "Bei ServiceStopRequest veröffentlicht er den gestoppten Zustand, antwortet und beendet erst dann seinen eigenen Prozess.",
      ],
    },
    {
      kind: "code",
      heading: "Das Installationsskript",
      intro: "register service macht das Programm dem Dienstmanager bekannt. register user legt ein gesperrtes Konto an, unter dem es läuft, mit einem privaten Verzeichnis /var/lib/hellosvc.",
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
      caption: "boot (der Standard) startet den Dienst direkt nach der Installation und bei jedem Booten; manual wartet auf service start. Ohne user läuft ein Dienst als root. Die Deinstallation stoppt den Dienst zuerst und wartet bis zu 15 Sekunden. Im run.es der Dienstvorlage fehlt derzeit die Zeile register service: Füge sie hinzu.",
    },
    {
      kind: "code",
      heading: "Ausführen",
      lang: "text",
      title: "Elara-OS-Terminal",
      code: `sudo eos install org.example.helloservice-0.1.0.eos
sudo service start helloservice
service status helloservice
sudo service stop helloservice`,
    },
    {
      kind: "list",
      heading: "Häufige Fehler",
      items: [
        "„Läuft“ melden, bevor der Dienst tatsächlich bereit ist.",
        "Den Prozess beenden, bevor auf ServiceStopRequest geantwortet wurde.",
        "Den Status unter einem Namen veröffentlichen, der nicht dem Dienst gehört, oder ohne Leserecht im gsm_acl, sodass niemand sonst ihn lesen kann. Der Name muss ein Literal sein.",
        "Als root laufen, wenn ein eigenes Konto genügen würde.",
        "Dienstnamen mit anderen Zeichen als Buchstaben, Ziffern, - und _ oder länger als 32 Bytes. Höchstens 16 Dienste können registriert werden.",
      ],
    },
  ],
};

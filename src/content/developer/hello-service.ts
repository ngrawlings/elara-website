import type { DevPage } from "./types";

export const helloService: DevPage = {
  slug: "hello-service",
  group: "apps",
  nav: "A service",
  title: "Hello, world: a service",
  headline: "Your first background service.",
  lede:
    "A service is a long-running process with no window. The service manager starts it at boot or on request and sends it start and stop requests; the service answers each one and publishes its status as a shared record that any program can read.",
  teaser: "A service that answers start and stop requests and publishes its status in shared memory.",
  blocks: [
    {
      kind: "code",
      heading: "The program",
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
      caption: "Start and stop requests share their first fields (request_id, reply_pid, reply_worker), so the worker reads them by offset with current_payload_load_i32 whichever type arrived.",
    },
    {
      kind: "steps",
      heading: "How it works",
      steps: [
        "The service manager launches the process and sends a ServiceStartRequest naming where the reply should go.",
        "The worker marks itself running, publishes a ServiceStatusRecord with gsm_update and replies with ServiceStartResult. A real service replies running only once its resource is ready, for example after its TcpListenResult arrives.",
        "The gsm_acl block lets every program read the global status record; only this kernel can write it.",
        "On ServiceStopRequest it publishes the stopped state, replies, and only then ends its own process.",
      ],
    },
    {
      kind: "code",
      heading: "The install script",
      intro: "register service tells the service manager about the program. register user creates a locked account for it to run as, with a private directory /var/lib/hellosvc.",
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
      caption: "boot (the default) starts the service straight after installation and at every boot; manual waits for service start. Without user, a service runs as root. Uninstalling stops the service first, waiting up to 15 seconds. The service template's run.es currently leaves out the register service line: add it.",
    },
    {
      kind: "code",
      heading: "Run it",
      lang: "text",
      title: "Elara OS terminal",
      code: `sudo eos install org.example.helloservice-0.1.0.eos
sudo service start helloservice
service status helloservice
sudo service stop helloservice`,
    },
    {
      kind: "list",
      heading: "Common mistakes",
      items: [
        "Reporting running before the service can actually serve.",
        "Ending the process before replying to ServiceStopRequest.",
        "Publishing status under a name the service does not own, or without a gsm_acl read grant, so nobody else can read it. The name must be a literal.",
        "Running as root when a dedicated account would do.",
        "Service names outside letters, digits, - and _, or longer than 32 bytes. At most 16 services can be registered.",
      ],
    },
  ],
};

import type { DevPage } from "../types";

export const helloCommand: DevPage = {
  slug: "hello-command",
  group: "apps",
  nav: "Ein Befehl",
  title: "Hallo, Welt: ein Befehl",
  headline: "Dein erster Befehl.",
  lede:
    "Ein Befehl ist ein kurzlebiges Programm, das aus Bash, dem Terminal oder einer SSH-Sitzung ausgeführt wird. Es erhält eine Startanfrage, schreibt seine Ausgabe als Ereignisse, meldet einen Exit-Code und bittet die Prozessbefugnis, es zu beenden. Das ist die Befehlsvorlage, die elara_dev.py new --kind command anlegt.",
  teaser: "Ein Befehl, der eine Zeile ausgibt, mit seinem Installationsskript und den Fehlern, die du vermeiden solltest.",
  blocks: [
    {
      kind: "code",
      heading: "Das Programm",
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
  kernelId("org.example.hellocommand.v0.1.x");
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
      heading: "Wie es funktioniert",
      steps: [
        "Bash startet den Prozess und sendet seinem einzigen Worker eine CommandStartRequest. Die Anfrage sagt, wohin die Ausgabe gehen soll: stdout_pid und stdout_worker, und dasselbe für stderr und stdin.",
        "Der Worker kopiert seinen Text in ein CommandStdoutEvent. Das String-Literal füllt sowohl text als auch n, denn ein Literal, das vor einem int-Parameter übergeben wird, liefert auch seine Länge in Bytes.",
        "Er sendet das Ausgabeereignis, dann ein CommandExitEvent mit dem Exit-Code command_exit_ok, und gibt bei beiden die request_id der Startanfrage zurück.",
        "Zum Schluss bittet er die Prozessbefugnis mit einer ProcessTerminateRequest, den Prozess zu beenden, und legt seinen Worker still.",
      ],
    },
    {
      kind: "code",
      heading: "Das Installationsskript",
      intro: "register command installiert /usr/bin/hellocommand und seinen Eintrag im Startindex, damit Bash ihn per Namen finden kann.",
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
      heading: "Bauen, installieren, ausführen",
      lang: "text",
      title: "Terminal",
      code: `python3 tools/elara_dev.py all ~/hellocommand          # development machine
sudo eos install build/org.example.hellocommand-0.1.0.eos   # Elara OS
hellocommand
Hello from Hello command 0.1.0`,
    },
    {
      kind: "list",
      heading: "Häufige Fehler",
      items: [
        "Die request_id nicht bei jedem Ausgabeereignis und beim Exit-Ereignis zurückzugeben. Bash ordnet sie darüber zu.",
        "Mehr als 512 Bytes in ein einziges CommandStdoutEvent zu schreiben. Teile lange Ausgaben auf mehrere Ereignisse auf.",
        "Das CommandExitEvent, die ProcessTerminateRequest oder retire_worker() zu vergessen. Die Shell wartet dann ewig.",
        "Geparste Argumente zu erwarten. argv kommt als rohe Bytes an, vier pro Wort gepackt, beginnend mit dem Befehlsnamen; jeder Befehl zerlegt es selbst (siehe „Beispiele“).",
        "Befehlsnamen mit anderen Zeichen als Buchstaben, Ziffern, -, . und _ oder mit mehr als 40 Bytes: Bash meldet command not found.",
      ],
    },
  ],
};

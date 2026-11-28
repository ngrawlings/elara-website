import type { DevPage } from "./types";

export const helloCommand: DevPage = {
  slug: "hello-command",
  group: "apps",
  nav: "A command",
  title: "Hello, world: a command",
  headline: "Your first command.",
  lede:
    "A command is a short-lived program run from Bash, the terminal or an SSH session. It receives one start request, writes its output as events, reports an exit code and asks the process authority to end it. This is the command template that elara_dev.py new --kind command creates.",
  teaser: "A command that prints a line, with its install script and the mistakes to avoid.",
  blocks: [
    {
      kind: "code",
      heading: "The program",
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
      heading: "How it works",
      steps: [
        "Bash starts the process and sends its one worker a CommandStartRequest. The request says where output should go: stdout_pid and stdout_worker, and the same for stderr and stdin.",
        "The worker copies its text into a CommandStdoutEvent. The string literal fills both text and n, because a literal passed before an int parameter also supplies its byte length.",
        "It sends the output event, then one CommandExitEvent with exit code command_exit_ok, echoing the start request's request_id on both.",
        "Finally it asks the process authority to end the process with a ProcessTerminateRequest and retires its worker.",
      ],
    },
    {
      kind: "code",
      heading: "The install script",
      intro: "register command installs /usr/bin/hellocommand and its launch-index entry, so Bash can find it by name.",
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
      heading: "Build, install, run",
      lang: "text",
      title: "terminal",
      code: `python3 tools/elara_dev.py all ~/hellocommand          # development machine
sudo eos install build/org.example.hellocommand-0.1.0.eos   # Elara OS
hellocommand
Hello from Hello command 0.1.0`,
    },
    {
      kind: "list",
      heading: "Common mistakes",
      items: [
        "Not echoing request_id on every output event and on the exit event. Bash matches them by it.",
        "Writing more than 512 bytes in one CommandStdoutEvent. Split long output into several events.",
        "Forgetting the CommandExitEvent, the ProcessTerminateRequest or retire_worker(). The shell then waits for ever.",
        "Expecting parsed arguments. argv arrives as raw bytes packed four to a word, starting with the command name; each command splits it itself (see Examples).",
        "Command names outside letters, digits, -, . and _, or longer than 40 bytes: Bash reports command not found.",
      ],
    },
  ],
};

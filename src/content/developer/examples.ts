import type { DevPage } from "./types";

export const examples: DevPage = {
  slug: "examples",
  group: "reference",
  nav: "Examples",
  title: "Examples",
  headline: "Recipes from real Elara OS code.",
  lede:
    "Short recipes for the things most programs need: arguments, files, timers, JSON, asking another program, launching one, networking, logging and shared state. Each is an excerpt from a working Elara OS program, named under the code, so you can read the complete version in the source.",
  teaser: "Arguments, files, timers, JSON, requests, launching, TCP, logging and shared state.",
  blocks: [
    {
      kind: "code",
      heading: "Read command-line arguments",
      intro: "argv arrives in CommandStartRequest as raw bytes packed four to a word, starting at byte 40 of the message. The first word is the command name. Each command splits the bytes itself.",
      lang: "e",
      title: "elara-os/epa/app/cli/echo/entry.e (excerpt)",
      code: `int argv_len = request.argv_len;                        // clamp to 0..256
word = current_payload_load_i32(40 + (scan / 4) * 4);   // argv is packed 4 bytes per word
ch = echo_command_byte_from_word(word, scan - word_offset);`,
    },
    {
      kind: "code",
      heading: "Read a whole file",
      intro: "The app file library runs the open, read and close requests for you. Start an operation, then pass it every file reply your worker receives until it reports done or failed.",
      lang: "e",
      title: "elara-os/epa/app/shell/desktop_prefs.em (excerpt)",
      code: `if (af_gen == 0) {
  ghs_alloc_bytes(af_bytes, af_idx, af_gen);
  af_init(af_idx, af_gen, file_io_session_app_pid_worker(current_process_id(), worker_id(my_ingress)), my_rq_base);
}
af_set_path(af_idx, af_gen, path, path_len);
af_load_begin(af_idx, af_gen, read_max);

// in the worker, for each reply:
if (event_type == typeid(FileIoResponse))     { result = af_on_response(af_idx, af_gen); }
if (event_type == typeid(FileIoDataResponse)) { result = af_on_data(af_idx, af_gen); }
if (result == af_r_done) {
  use(af_result_i(af_idx, af_gen), af_result_g(af_idx, af_gen), af_result_len(af_idx, af_gen));
  ghs_free_raw(af_result_i(af_idx, af_gen), af_result_g(af_idx, af_gen));   // you free a loaded file
}`,
      caption: "Paths are absolute and at most 120 bytes. Only one operation runs at a time per state block. Reads larger than 512 bytes arrive as FileIoLargeDataResponse, so accept that type too. The worker needs an acl entry for \"elara.os.filesystem\" unless it is open to \"*\".",
    },
    {
      kind: "code",
      heading: "Write a file",
      intro: "af_save_begin opens the parent folder, creates the file, writes it in chunks, truncates and closes. af_append_begin adds to the end instead.",
      lang: "e",
      title: "elara-os/epa/app/shell/desktop_prefs.em (excerpt)",
      code: `if (af_busy(af_idx, af_gen) == 1) {
  save_pending = 1;                  // try again when the current operation finishes
} else if (set_path(af_idx, af_gen) == 1) {
  af_save_begin(af_idx, af_gen, save_idx, save_gen, build_file(save_idx, save_gen, bits));
}`,
      caption: "Leave the data buffer unchanged until the save finishes. The parent folder must exist. Save user data under the user's home, never in the app's sealed home.",
    },
    {
      kind: "code",
      heading: "Run something every second",
      intro: "Ask the timer authority to send your worker an event. With the repeat flag it fires every interval_ms; with interval 0 it fires once. Your arg0 and arg1 come back in every event.",
      lang: "e",
      title: "elara-os/epa/lib/game3d/eg_clock.em (excerpt)",
      code: `local IoChipsetTimerRequest timer;
timer.magic = io_chipset_timer_request_magic;
timer.opcode = io_chipset_timer_opcode_start;
timer.request_id = my_timer_rq;
timer.target_pid = current_process_id();
timer.target_kernel_uid_lo = current_kernel_uid_low();
timer.target_kernel_uid_hi = current_kernel_uid_high();
timer.target_worker = worker_id(my_ingress);
timer.delay_ms = 1000;
timer.interval_ms = 1000;
timer.flags = io_chipset_timer_flag_repeat;
timer.arg0 = 0;
timer.arg1 = 0;
far_signal("elara.os.io_chipset.timer", io_chipset_timer_request_worker_id, timer);

// in my_ingress:
if (typeof(event) == typeid(IoChipsetTimerEvent)) {
  if (current_payload_load_i32(4) == my_timer_rq) { /* tick */ }
}`,
      caption: "Add \"elara.os.io_chipset.timer\" -> my_ingress; to the acl. Cancel with io_chipset_timer_opcode_cancel. For a timeout, arm a fresh one-shot timer id per request so an old timer cannot end a newer request.",
    },
    {
      kind: "code",
      heading: "Parse a JSON file",
      intro: "Elara OS configuration is read with the OS JSON parser. Keys are matched as packed bytes; json_object_get_literal8 takes up to eight characters and the key's length.",
      lang: "e",
      title: "elara-os/epa/app/shell/desktop_prefs.em (excerpt)",
      code: `local JsonParseResult parsed;
if (json_parse(input_idx, input_gen, input_len, parsed) != 1) { return defaults; }
if (json_node_kind(parsed.nodes_idx, parsed.nodes_gen, parsed.root_node) == json_kind_object) {
  node = json_object_get_literal8(parsed.nodes_idx, parsed.nodes_gen, parsed.strings_idx, parsed.strings_gen,
                                  parsed.root_node, 109, 97, 115, 99, 111, 116, 0, 0, 6);   // "mascot"
  if (json_node_kind(parsed.nodes_idx, parsed.nodes_gen, node) == json_kind_true) { /* … */ }
}
ghs_free_raw(parsed.nodes_idx, parsed.nodes_gen);
ghs_free_raw(parsed.strings_idx, parsed.strings_gen);`,
      caption: "elara-os/epa/lib/json/json_parser.em. Numbers keep only their integer part; a failed parse returns 0 and does not fault; documents are limited to depth 32, 256 nodes and 4096 bytes of strings. Free both buffers afterwards.",
    },
    {
      kind: "code",
      heading: "Ask another program and use the answer",
      intro: "whoami asks the user authority for the name of the user running it. The request carries a request id and a reply route; the same worker accepts the reply and keeps the caller's details in static variables meanwhile.",
      lang: "e",
      title: "elara-os/epa/app/cli/whoami/entry.e (excerpt)",
      code: `worker whoami_command_ingress(CommandStartRequest|UserLookupResult event) {
  static int request_id;
  static int stdout_pid;
  static int stdout_worker;               // remember where the output goes
  if (event_type == typeid(CommandStartRequest)) {
    lookup.request_id = whoami_lookup_request;
    lookup.opcode = user_lookup_opcode_uid;
    lookup.uid = current_process_owner_uid();
    lookup.reply_pid = current_process_id();
    lookup.reply_worker = worker_id(whoami_command_ingress);
    far_signal("elara.os.user", user_lookup_ingress_worker_id, lookup);
  }
  if (event_type == typeid(UserLookupResult)) {
    if (current_payload_load_i32(4) == user_status_ok) {
      name_len = current_payload_load_i32(16);
      // … write the name to stdout, then exit
    }
  }
}`,
    },
    {
      kind: "code",
      heading: "Launch an app",
      intro: "GUI apps are launched by their registered key. The process authority looks the key up in the launch index and replies with a ProcessPathLaunchResult, carrying the new process id, to the worker that asked.",
      lang: "e",
      title: "based on elara-os/epa/app/cli/relaunch/entry.e",
      code: `function launch_app(int request_id, local_ref key, int key_len) => int {
  local ProcessKeyLaunchRequest key_launch;
  int i = 0;
  key_launch.request_id = request_id;
  key_launch.requested_pid = 0;           // any free pid
  key_launch.mount_id = 1;
  key_launch.flags = 0;
  key_launch.key_len = key_len;
  while (i < 64) {
    local_store_i32(key_launch, process_key_launch_request_key_offset + i, 0);
    i = i + 4;
  }
  i = 0;
  while (i < key_len) {
    local_store_u8(key_launch, process_key_launch_request_key_offset + i, local_load_u8(key, i));
    i = i + 1;
  }
  far_signal("elara.os.process", process_key_launch_worker_id, key_launch);
  return 1;
}

worker launcher(Go|ProcessPathLaunchResult event) {
  if (typeof(event) == typeid(Go)) {
    launch_app(77001, "helloform");
  }
  if (typeof(event) == typeid(ProcessPathLaunchResult)) {
    if (current_payload_load_i32(0) == 77001) {   // our request id
      int spawned_pid = current_payload_load_i32(8);
      int status = current_payload_load_i32(12);   // process_path_launch_status_ok is 0
    }
  }
}`,
      caption: "Include elara-os/epa/registry/process/process_protocol.em and add \"elara.os.process\" -> launcher; to the acl. To run a command and read its output, launch it by path with ProcessPathLaunchRequest, then send the new process a CommandStartRequest whose stdout route is your own worker and collect its CommandStdoutEvent and CommandExitEvent messages (the llm template does this).",
    },
    {
      kind: "code",
      heading: "Talk TCP",
      intro: "The socket library net_socket.em wraps the TCP messages: connect, queue data, and hand it each event that arrives.",
      lang: "e",
      title: "elara-os/epa/app/cli/tcpc/entry.e (excerpt)",
      code: `worker tcpc_command_ingress(CommandStartRequest|TcpConnectResult|TcpSendResult|TcpRecvEvent|TcpClosedEvent|IoChipsetTimerEvent event)

ns_alloc(16384, worker_id(tcpc_command_ingress), ns_rq_base(0), h);
si = local_load_i32(h, 0);
sg = local_load_i32(h, 4);
rc = ns_connect(si, sg, ip, port);
ns_send(si, sg, chunk, want);                     // queued until connected

// TcpConnectResult -> ns_on_connect_result(…); ns_state(si, sg) == ns_state_open
// TcpRecvEvent     -> n = current_payload_load_i32(4); ns_recv_copy(chunk, n); ns_consumed(si, sg, n);
// TcpClosedEvent   -> ns_on_closed(…); ns_close(si, sg);`,
      caption: "Call ns_consumed for the bytes you have handled, or the receive window closes. Give each socket its own request-id base. Pair a connection with a one-shot timer for timeouts. For HTTP, see elara-os/epa/lib/http and the curl command.",
    },
    {
      kind: "code",
      heading: "Log, and refuse messages properly",
      intro: "exlog writes to the system log with {} placeholders for integers. os_drop records a refused or unexpected message as a recoverable fault, so nothing disappears silently.",
      lang: "e",
      title: "elara-os/epa/io/frame/window/app_icon_cache.em and drop_report.em (excerpts)",
      code: `exlog("app: load starts for slot {} (key {} bytes), pid={}", slot, key_len, current_process_id());

if (request.magic != hello_lib_magic) {
  os_drop(os_drop_unknown_message, "hello lib: bad magic");
}`,
      caption: "Log lines are cut at 512 bytes. exlogt(type, level, …) adds a type and a level that the loglevel command can filter.",
    },
    {
      kind: "code",
      heading: "Read another program's shared record",
      intro: "Check you may read the record and that it is the size you expect before reading fields from it. A read the access list does not allow would fault.",
      lang: "e",
      title: "elara-os/epa/app/shell/desktop_prefs_protocol.em (excerpt)",
      code: `gsm_ref record_ref;
if (gsm_acl_can_read(key) != 1) { return fallback; }
if (gsm_get_size(key) < sizeof(Record)) { return fallback; }
record_ref = gsm_get(key);
return gsm_read_i32(record_ref, offset);`,
      caption: "The owner publishes with gsm_update(key, record) and grants reading in its gsm_acl, as the service Hello, world does.",
    },
  ],
};

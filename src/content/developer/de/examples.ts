import type { DevPage } from "../types";

export const examples: DevPage = {
  slug: "examples",
  group: "reference",
  nav: "Beispiele",
  title: "Beispiele",
  headline: "Rezepte aus echtem Code von Elara OS.",
  lede:
    "Kurze Rezepte für das, was die meisten Programme brauchen: Argumente, Dateien, Timer, JSON, ein anderes Programm fragen, eines starten, Netzwerk, Logging und geteilter Zustand. Jedes ist ein Auszug aus einem funktionierenden Programm von Elara OS, das unter dem Code genannt wird, sodass du die vollständige Fassung im Quellcode lesen kannst.",
  teaser: "Argumente, Dateien, Timer, JSON, Anfragen, Starten, TCP, Logging und geteilter Zustand.",
  blocks: [
    {
      kind: "code",
      heading: "Argumente der Kommandozeile lesen",
      intro: "argv kommt in CommandStartRequest als rohe Bytes an, vier pro Wort gepackt, ab Byte 40 der Nachricht. Das erste Wort ist der Befehlsname. Jeder Befehl zerlegt die Bytes selbst.",
      lang: "e",
      title: "elara-os/epa/app/cli/echo/entry.e (Auszug)",
      code: `int argv_len = request.argv_len;                        // clamp to 0..256
word = current_payload_load_i32(40 + (scan / 4) * 4);   // argv is packed 4 bytes per word
ch = echo_command_byte_from_word(word, scan - word_offset);`,
    },
    {
      kind: "code",
      heading: "Eine ganze Datei lesen",
      intro: "Die Dateibibliothek für Apps führt die Anfragen zum Öffnen, Lesen und Schließen für dich aus. Starte eine Operation und reiche ihr dann jede Datei-Antwort weiter, die dein Worker erhält, bis sie „fertig“ oder „fehlgeschlagen“ meldet.",
      lang: "e",
      title: "elara-os/epa/app/shell/desktop_prefs.em (Auszug)",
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
      caption: "Pfade sind absolut und höchstens 120 Byte lang. Pro Zustandsblock läuft jeweils nur eine Operation. Lesevorgänge über 512 Byte kommen als FileIoLargeDataResponse an, nimm also auch diesen Typ an. Der Worker braucht einen acl-Eintrag für \"elara.os.filesystem\", sofern er nicht für \"*\" offen ist.",
    },
    {
      kind: "code",
      heading: "Eine Datei schreiben",
      intro: "af_save_begin öffnet den übergeordneten Ordner, legt die Datei an, schreibt sie in Stücken, kürzt sie und schließt sie. af_append_begin hängt stattdessen ans Ende an.",
      lang: "e",
      title: "elara-os/epa/app/shell/desktop_prefs.em (Auszug)",
      code: `if (af_busy(af_idx, af_gen) == 1) {
  save_pending = 1;                  // try again when the current operation finishes
} else if (set_path(af_idx, af_gen) == 1) {
  af_save_begin(af_idx, af_gen, save_idx, save_gen, build_file(save_idx, save_gen, bits));
}`,
      caption: "Lass den Datenpuffer unverändert, bis das Speichern abgeschlossen ist. Der übergeordnete Ordner muss existieren. Speichere Benutzerdaten im Home-Verzeichnis des Benutzers, niemals im versiegelten Home-Verzeichnis der App.",
    },
    {
      kind: "code",
      heading: "Etwas jede Sekunde ausführen",
      intro: "Bitte die Timer-Befugnis, deinem Worker ein Ereignis zu senden. Mit dem Wiederholungs-Flag löst sie alle interval_ms aus; mit Intervall 0 einmal. Deine Werte arg0 und arg1 kommen in jedem Ereignis zurück.",
      lang: "e",
      title: "elara-os/epa/lib/game3d/eg_clock.em (Auszug)",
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
      caption: "Füge \"elara.os.io_chipset.timer\" -> my_ingress; zur acl hinzu. Abbrechen mit io_chipset_timer_opcode_cancel. Für ein Timeout stellst du pro Anfrage eine neue einmalige Timer-ID ein, damit ein alter Timer keine neuere Anfrage beenden kann.",
    },
    {
      kind: "code",
      heading: "Eine JSON-Datei parsen",
      intro: "Die Konfiguration von Elara OS wird mit dem JSON-Parser des OS gelesen. Schlüssel werden als gepackte Bytes verglichen; json_object_get_literal8 nimmt bis zu acht Zeichen und die Länge des Schlüssels.",
      lang: "e",
      title: "elara-os/epa/app/shell/desktop_prefs.em (Auszug)",
      code: `local JsonParseResult parsed;
if (json_parse(input_idx, input_gen, input_len, parsed) != 1) { return defaults; }
if (json_node_kind(parsed.nodes_idx, parsed.nodes_gen, parsed.root_node) == json_kind_object) {
  node = json_object_get_literal8(parsed.nodes_idx, parsed.nodes_gen, parsed.strings_idx, parsed.strings_gen,
                                  parsed.root_node, 109, 97, 115, 99, 111, 116, 0, 0, 6);   // "mascot"
  if (json_node_kind(parsed.nodes_idx, parsed.nodes_gen, node) == json_kind_true) { /* … */ }
}
ghs_free_raw(parsed.nodes_idx, parsed.nodes_gen);
ghs_free_raw(parsed.strings_idx, parsed.strings_gen);`,
      caption: "elara-os/epa/lib/json/json_parser.em. Zahlen behalten nur ihren ganzzahligen Teil; ein fehlgeschlagenes Parsen gibt 0 zurück und löst keinen Fehler aus; Dokumente sind auf Tiefe 32, 256 Knoten und 4096 Byte an Zeichenketten begrenzt. Gib danach beide Puffer frei.",
    },
    {
      kind: "code",
      heading: "Ein anderes Programm fragen und die Antwort verwenden",
      intro: "whoami fragt die Benutzerbefugnis nach dem Namen des Benutzers, der es ausführt. Die Anfrage trägt eine Anfrage-ID und einen Antwortweg; derselbe Worker nimmt die Antwort an und hält die Angaben des Aufrufers so lange in statischen Variablen.",
      lang: "e",
      title: "elara-os/epa/app/cli/whoami/entry.e (Auszug)",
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
      heading: "Eine App starten",
      intro: "GUI-Apps werden über ihren registrierten Schlüssel gestartet. Die Prozessbefugnis sucht den Schlüssel im Startindex und antwortet dem anfragenden Worker mit einem ProcessPathLaunchResult, das die neue Prozess-ID trägt.",
      lang: "e",
      title: "nach elara-os/epa/app/cli/relaunch/entry.e",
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
      caption: "Binde elara-os/epa/registry/process/process_protocol.em ein und füge \"elara.os.process\" -> launcher; zur acl hinzu. Um einen Befehl auszuführen und seine Ausgabe zu lesen, starte ihn über seinen Pfad mit ProcessPathLaunchRequest, sende dem neuen Prozess dann eine CommandStartRequest, deren stdout-Weg dein eigener Worker ist, und sammle seine Nachrichten CommandStdoutEvent und CommandExitEvent ein (die Vorlage llm macht das so).",
    },
    {
      kind: "code",
      heading: "TCP sprechen",
      intro: "Die Socket-Bibliothek net_socket.em kapselt die TCP-Nachrichten: verbinden, Daten einreihen und ihr jedes eintreffende Ereignis übergeben.",
      lang: "e",
      title: "elara-os/epa/app/cli/tcpc/entry.e (Auszug)",
      code: `worker tcpc_command_ingress(CommandStartRequest|TcpConnectResult|TcpSendResult|TcpRecvEvent|TcpClosedEvent|IoChipsetTimerEvent event)

ns_alloc(16384, worker_id(tcpc_command_ingress), ns_rq_base(0), h);
si = local_load_i32(h, 0);
sg = local_load_i32(h, 4);
rc = ns_connect(si, sg, ip, port);
ns_send(si, sg, chunk, want);                     // queued until connected

// TcpConnectResult -> ns_on_connect_result(…); ns_state(si, sg) == ns_state_open
// TcpRecvEvent     -> n = current_payload_load_i32(4); ns_recv_copy(chunk, n); ns_consumed(si, sg, n);
// TcpClosedEvent   -> ns_on_closed(…); ns_close(si, sg);`,
      caption: "Rufe ns_consumed für die Bytes auf, die du verarbeitet hast, sonst schließt sich das Empfangsfenster. Gib jedem Socket eine eigene Basis für Anfrage-IDs. Kombiniere eine Verbindung mit einem einmaligen Timer für Timeouts. Für HTTP siehe elara-os/epa/lib/http und den Befehl curl.",
    },
    {
      kind: "code",
      heading: "Protokollieren und Nachrichten sauber ablehnen",
      intro: "exlog schreibt mit {}-Platzhaltern für Ganzzahlen in das Systemprotokoll. os_drop hält eine abgelehnte oder unerwartete Nachricht als behebbaren Fehler fest, sodass nichts stillschweigend verschwindet.",
      lang: "e",
      title: "elara-os/epa/io/frame/window/app_icon_cache.em and drop_report.em (Auszüge)",
      code: `exlog("app: load starts for slot {} (key {} bytes), pid={}", slot, key_len, current_process_id());

if (request.magic != hello_lib_magic) {
  os_drop(os_drop_unknown_message, "hello lib: bad magic");
}`,
      caption: "Protokollzeilen werden bei 512 Byte abgeschnitten. exlogt(type, level, …) fügt einen Typ und eine Stufe hinzu, nach denen der Befehl loglevel filtern kann.",
    },
    {
      kind: "code",
      heading: "Den geteilten Datensatz eines anderen Programms lesen",
      intro: "Prüfe, ob du den Datensatz lesen darfst und ob er die erwartete Größe hat, bevor du Felder daraus liest. Ein Lesen, das die Zugriffsliste nicht erlaubt, würde einen Fehler auslösen.",
      lang: "e",
      title: "elara-os/epa/app/shell/desktop_prefs_protocol.em (Auszug)",
      code: `gsm_ref record_ref;
if (gsm_acl_can_read(key) != 1) { return fallback; }
if (gsm_get_size(key) < sizeof(Record)) { return fallback; }
record_ref = gsm_get(key);
return gsm_read_i32(record_ref, offset);`,
      caption: "Der Besitzer veröffentlicht mit gsm_update(key, record) und erlaubt das Lesen in seiner gsm_acl, so wie es das „Hallo, Welt“ des Dienstes tut.",
    },
  ],
};

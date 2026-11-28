import type { DevPage } from "../types";

export const examples: DevPage = {
  slug: "examples",
  group: "reference",
  nav: "Ejemplos",
  title: "Ejemplos",
  headline: "Recetas a partir de código real de Elara OS.",
  lede:
    "Recetas breves para lo que necesitan la mayoría de los programas: argumentos, archivos, temporizadores, JSON, preguntar a otro programa, lanzar uno, red, registro y estado compartido. Cada una es un extracto de un programa de Elara OS que funciona, cuyo nombre se indica junto al código, para que puedas leer la versión completa en el código fuente.",
  teaser: "Argumentos, archivos, temporizadores, JSON, peticiones, lanzamiento, TCP, registro y estado compartido.",
  blocks: [
    {
      kind: "code",
      heading: "Leer argumentos de la línea de comandos",
      intro: "argv llega en CommandStartRequest como bytes sin procesar, empaquetados de cuatro en cuatro por palabra, a partir del byte 40 del mensaje. La primera palabra es el nombre del comando. Cada comando separa los bytes por su cuenta.",
      lang: "e",
      title: "elara-os/epa/app/cli/echo/entry.e (extracto)",
      code: `int argv_len = request.argv_len;                        // clamp to 0..256
word = current_payload_load_i32(40 + (scan / 4) * 4);   // argv is packed 4 bytes per word
ch = echo_command_byte_from_word(word, scan - word_offset);`,
    },
    {
      kind: "code",
      heading: "Leer un archivo completo",
      intro: "La biblioteca de archivos para apps ejecuta por ti las peticiones de abrir, leer y cerrar. Inicia una operación y pásale cada respuesta de archivo que reciba tu worker hasta que informe de que ha terminado o ha fallado.",
      lang: "e",
      title: "elara-os/epa/app/shell/desktop_prefs.em (extracto)",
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
      caption: "Las rutas son absolutas y tienen como máximo 120 bytes. Solo se ejecuta una operación a la vez por bloque de estado. Las lecturas de más de 512 bytes llegan como FileIoLargeDataResponse, así que acepta también ese tipo. El worker necesita una entrada acl para \"elara.os.filesystem\" salvo que esté abierto a \"*\".",
    },
    {
      kind: "code",
      heading: "Escribir un archivo",
      intro: "af_save_begin abre la carpeta padre, crea el archivo, lo escribe por fragmentos, lo trunca y lo cierra. af_append_begin, en cambio, añade al final.",
      lang: "e",
      title: "elara-os/epa/app/shell/desktop_prefs.em (extracto)",
      code: `if (af_busy(af_idx, af_gen) == 1) {
  save_pending = 1;                  // try again when the current operation finishes
} else if (set_path(af_idx, af_gen) == 1) {
  af_save_begin(af_idx, af_gen, save_idx, save_gen, build_file(save_idx, save_gen, bits));
}`,
      caption: "No modifiques el búfer de datos hasta que termine el guardado. La carpeta padre debe existir. Guarda los datos del usuario en su directorio personal, nunca en el directorio sellado de la app.",
    },
    {
      kind: "code",
      heading: "Ejecutar algo cada segundo",
      intro: "Pide a la autoridad de temporizadores que envíe un evento a tu worker. Con el flag repeat se dispara cada interval_ms; con un intervalo de 0 se dispara una vez. Tus arg0 y arg1 vuelven en cada evento.",
      lang: "e",
      title: "elara-os/epa/lib/game3d/eg_clock.em (extracto)",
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
      caption: "Añade \"elara.os.io_chipset.timer\" -> my_ingress; al acl. Cancélalo con io_chipset_timer_opcode_cancel. Para un tiempo límite, arma un id de temporizador de un solo disparo nuevo por petición, para que un temporizador antiguo no pueda terminar una petición más reciente.",
    },
    {
      kind: "code",
      heading: "Analizar un archivo JSON",
      intro: "La configuración de Elara OS se lee con el analizador JSON del sistema operativo. Las claves se comparan como bytes empaquetados; json_object_get_literal8 recibe hasta ocho caracteres y la longitud de la clave.",
      lang: "e",
      title: "elara-os/epa/app/shell/desktop_prefs.em (extracto)",
      code: `local JsonParseResult parsed;
if (json_parse(input_idx, input_gen, input_len, parsed) != 1) { return defaults; }
if (json_node_kind(parsed.nodes_idx, parsed.nodes_gen, parsed.root_node) == json_kind_object) {
  node = json_object_get_literal8(parsed.nodes_idx, parsed.nodes_gen, parsed.strings_idx, parsed.strings_gen,
                                  parsed.root_node, 109, 97, 115, 99, 111, 116, 0, 0, 6);   // "mascot"
  if (json_node_kind(parsed.nodes_idx, parsed.nodes_gen, node) == json_kind_true) { /* … */ }
}
ghs_free_raw(parsed.nodes_idx, parsed.nodes_gen);
ghs_free_raw(parsed.strings_idx, parsed.strings_gen);`,
      caption: "elara-os/epa/lib/json/json_parser.em. Los números conservan solo su parte entera; un análisis fallido devuelve 0 y no provoca un fallo; los documentos están limitados a una profundidad de 32, 256 nodos y 4096 bytes de cadenas. Libera ambos búferes después.",
    },
    {
      kind: "code",
      heading: "Preguntar a otro programa y usar la respuesta",
      intro: "whoami pide a la autoridad de usuarios el nombre del usuario que lo ejecuta. La petición lleva un request id y una ruta de respuesta; el mismo worker acepta la respuesta y, mientras tanto, guarda los datos del llamante en variables estáticas.",
      lang: "e",
      title: "elara-os/epa/app/cli/whoami/entry.e (extracto)",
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
      heading: "Lanzar una app",
      intro: "Las apps gráficas se lanzan por su clave registrada. La autoridad de procesos busca la clave en el índice de lanzamiento y responde al worker que lo pidió con un ProcessPathLaunchResult que lleva el id del nuevo proceso.",
      lang: "e",
      title: "basado en elara-os/epa/app/cli/relaunch/entry.e",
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
      caption: "Incluye elara-os/epa/registry/process/process_protocol.em y añade \"elara.os.process\" -> launcher; al acl. Para ejecutar un comando y leer su salida, lánzalo por ruta con ProcessPathLaunchRequest, después envía al nuevo proceso un CommandStartRequest cuya ruta de stdout sea tu propio worker y recoge sus mensajes CommandStdoutEvent y CommandExitEvent (la plantilla llm lo hace así).",
    },
    {
      kind: "code",
      heading: "Comunicarse por TCP",
      intro: "La biblioteca de sockets net_socket.em envuelve los mensajes TCP: conecta, encola datos y pásale cada evento que llegue.",
      lang: "e",
      title: "elara-os/epa/app/cli/tcpc/entry.e (extracto)",
      code: `worker tcpc_command_ingress(CommandStartRequest|TcpConnectResult|TcpSendResult|TcpRecvEvent|TcpClosedEvent|IoChipsetTimerEvent event)

ns_alloc(16384, worker_id(tcpc_command_ingress), ns_rq_base(0), h);
si = local_load_i32(h, 0);
sg = local_load_i32(h, 4);
rc = ns_connect(si, sg, ip, port);
ns_send(si, sg, chunk, want);                     // queued until connected

// TcpConnectResult -> ns_on_connect_result(…); ns_state(si, sg) == ns_state_open
// TcpRecvEvent     -> n = current_payload_load_i32(4); ns_recv_copy(chunk, n); ns_consumed(si, sg, n);
// TcpClosedEvent   -> ns_on_closed(…); ns_close(si, sg);`,
      caption: "Llama a ns_consumed con los bytes que hayas procesado, o la ventana de recepción se cierra. Da a cada socket su propia base de request ids. Acompaña una conexión de un temporizador de un solo disparo para los tiempos límite. Para HTTP, consulta elara-os/epa/lib/http y el comando curl.",
    },
    {
      kind: "code",
      heading: "Registrar y rechazar mensajes como es debido",
      intro: "exlog escribe en el registro del sistema con marcadores {} para enteros. os_drop registra un mensaje rechazado o inesperado como un fallo recuperable, para que nada desaparezca en silencio.",
      lang: "e",
      title: "elara-os/epa/io/frame/window/app_icon_cache.em y drop_report.em (extractos)",
      code: `exlog("app: load starts for slot {} (key {} bytes), pid={}", slot, key_len, current_process_id());

if (request.magic != hello_lib_magic) {
  os_drop(os_drop_unknown_message, "hello lib: bad magic");
}`,
      caption: "Las líneas de registro se cortan a los 512 bytes. exlogt(type, level, …) añade un tipo y un nivel que el comando loglevel puede filtrar.",
    },
    {
      kind: "code",
      heading: "Leer el registro compartido de otro programa",
      intro: "Comprueba que puedes leer el registro y que tiene el tamaño que esperas antes de leer sus campos. Una lectura que la lista de acceso no permita provocaría un fallo.",
      lang: "e",
      title: "elara-os/epa/app/shell/desktop_prefs_protocol.em (extracto)",
      code: `gsm_ref record_ref;
if (gsm_acl_can_read(key) != 1) { return fallback; }
if (gsm_get_size(key) < sizeof(Record)) { return fallback; }
record_ref = gsm_get(key);
return gsm_read_i32(record_ref, offset);`,
      caption: "El propietario lo publica con gsm_update(key, record) y concede la lectura en su gsm_acl, como hace el «Hola, mundo» de servicio.",
    },
  ],
};

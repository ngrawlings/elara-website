import type { DevPage } from "../types";

export const kernelsAndMessages: DevPage = {
  slug: "kernels-and-messages",
  group: "language",
  nav: "Kernels y mensajes",
  title: "Kernels, workers y mensajes",
  headline: "Programas que solo hablan con mensajes tipados.",
  lede:
    "Un programa en E es un kernel con nombre, un conjunto de workers que aceptan cada uno un tipo de mensaje y una lista de acceso que dice quién puede enviarles. Los workers nunca comparten variables. Envían copias tipadas, pasan un mensaje sin copiarlo o preguntan y esperan una respuesta.",
  teaser: "kernel(), kernelId, acl, workers, far_signal, next, respuestas y routers.",
  blocks: [
    {
      kind: "code",
      heading: "El bloque kernel",
      intro: "Todo programa tiene exactamente un bloque kernel. Da nombre al kernel, inicia sus workers y después espera peticiones del sistema. La lista de acceso va a continuación.",
      lang: "e",
      title: "orders.e",
      code: `type Order(int item, int qty) { validation { return item; } }
type Cancel(int item) { validation { return item; } }

kernel() {
  kernelId("shop.orders");        // the kernel's name
  start_worker(take_order);       // runs for ever
  start_worker(take_cancel, 5);   // retires after 5 messages
  int wid;
  while (wid = kernel_wait_signal()) {
  }
}

acl {
  "shop.frontend" -> take_order;  // only shop.frontend may send here
  "shop.frontend" -> take_cancel;
}

worker take_order(Order o) {
  host_signal();
}

worker take_cancel(Cancel c) {
  host_signal();
}`,
      caption: "kernel() no recibe parámetros. kernelId es obligatorio, puede aparecer una sola vez y se convierte mediante hash en la identidad de 64 bits del kernel; dos kernels con la misma identidad no pueden cargarse a la vez. Los bloques acl y gsm_acl deben ir después del bloque kernel.",
    },
    {
      kind: "callout",
      title: "Mantén el bucle de espera",
      body: "Sin un bucle kernel_wait_signal(), el worker propio del kernel se detiene cuando kernel() retorna, y cualquier cosa que después pida trabajo al kernel espera para siempre. En los programas de Elara OS, el cuerpo del bucle llama a system_dispatch() de common/system.em; el compilador avisa si falta el bucle.",
    },
    {
      kind: "text",
      heading: "Listas de acceso",
      paragraphs: [
        "acl { \"remote.kernel\" -> worker; } permite que un kernel con nombre envíe a uno de tus workers. \"*\" -> worker abre un worker a todos los kernels, lo que es correcto para una puerta de entrada pública e incorrecto para cualquier otra cosa. La máquina aplica la lista a cada mensaje.",
        "Una lista de acceso decide quién puede llamar a la puerta, no si lo que envía tiene sentido. Un worker público debe seguir comprobando los IDs de petición, los números mágicos, las longitudes y quién es el dueño del objeto que nombra una petición.",
      ],
    },
    {
      kind: "code",
      heading: "Workers y uniones de mensajes",
      intro: "Un worker maneja un tipo de mensaje, o una unión de varios escrita A|B. El compilador genera el bucle que espera cada mensaje. typeof y typeid distinguen las formas.",
      lang: "e",
      title: "union.e (extracto)",
      code: `type Ping(int seq) { validation { return seq; } }
type Pong(int seq, int echo) { validation { return seq; } }

@attributes in_words:1024
worker handler(Ping|Pong msg) {
  if (typeof(msg) == typeid(Ping)) {
    host_signal();
  }
}`,
      caption: "@attributes in_words:N dimensiona la cola de mensajes del worker. Cuando dos tipos de una unión comparten un nombre de campo, el compilador lo resuelve en todos ellos, así que los tipos de protocolo de Elara OS dan a cada campo un nombre distinto.",
    },
    {
      kind: "code",
      heading: "Enviar una copia: far_signal",
      intro: "far_signal envía una copia tipada de un valor local a un worker con nombre de un kernel con nombre. El nombre del worker se resuelve cuando se carga el programa, y un nombre que no se resuelve falla de forma cerrada.",
      lang: "e",
      title: "far_signal.e (extracto)",
      code: `type Reading(int sensor, int value) { validation { return sensor; } }

worker sample(Reading r) {
  local Reading out;                              // the payload must be a local value
  out.sensor = r.sensor;
  out.value = r.value * 10;
  far_signal("guide.sensors", store, out);
  if (worker_exists("guide.sensors", store)) {    // probe an optional target
    int wid = resolve_worker("guide.sensors", store);
    far_signal("guide.sensors", wid, out);
  }
}`,
      caption: "Los programas compilados por separado, incluidas tu app y las autoridades de Elara OS, se dirigen a los workers de los demás por número: el orden en que el kernel de destino inicia sus workers. Cada cabecera de protocolo del sistema operativo define esos números.",
    },
    {
      kind: "code",
      heading: "Pasar un mensaje: next",
      intro: "next entrega el mensaje que tienes a otro worker del mismo kernel sin copiarlo. La propiedad se mueve con él. far_next hace lo mismo entre kernels.",
      lang: "e",
      title: "next.e (extracto)",
      code: `type Job(int v) { validation { return v; } }

worker first(Job j) {
  if (j.v > 0) {
    immediate next second;     // same message, no copy; immediate is a scheduling hint
  }
}

worker second(Job j) {
  host_signal();
}`,
    },
    {
      kind: "code",
      heading: "Preguntar y esperar: señales bloqueantes",
      intro: "La mayoría de las peticiones de Elara OS son asíncronas: envías, sigues trabajando y emparejas la respuesta cuando llega. Cuando un worker de verdad necesita una respuesta antes de poder continuar, blocking_signal lo aparca hasta que el receptor responde.",
      lang: "e",
      title: "blocking.e (extracto)",
      code: `type Lookup(int key) { validation { return key; } }
type Answer(int key, int value) { validation { return key; } }

worker caller(Lookup q) {
  local Lookup req;
  req.key = q.key;
  blocking_signal("guide.blocking", lookup, req);   // parks until a reply
  int status = signal_reply_r0();
  int detail = signal_reply_r1();

  local Answer a;
  a.key = q.key;
  local_blocking_call(lookup_full, a);              // the reply is copied back into a
  int v = a.value;
}

worker lookup(Lookup q) {
  signal_reply(1, q.key * 2);                        // two integers back; no ACL entry needed
}

worker lookup_full(Answer a) {
  local Answer reply;
  reply.key = a.key;
  reply.value = 42;
  return_ghs(reply);                                 // a whole typed reply
}`,
    },
    {
      kind: "code",
      heading: "Routers",
      intro: "Un router es una tabla en tiempo de compilación que va de un tipo de mensaje al worker o la función que lo maneja. dispatch hace una llamada a un destino de función y un traspaso sin copia a un destino de worker. No crea nada en tiempo de ejecución.",
      lang: "e",
      title: "router.e (extracto)",
      code: `type LoginInput(int user) { validation { return user; } }
type LogoutInput(int user) { validation { return user; } }

router input_router {
  LoginInput => handle_login,       // function: called with the message
  LogoutInput => logout_worker      // worker: handed the message, like next
}

worker route_input(LoginInput|LogoutInput event) {
  if (!dispatch(input_router, event)) {
    fault(4040, "unhandled input route", fault_resettable());
  }
}

function handle_login(LoginInput event) => int {
  return event.user;
}`,
      caption: "El patrón habitual de Elara OS es un worker público de puerta de entrada que comprueba quién envió el mensaje y después lo despacha a un worker privado que es dueño del estado. Comprueba el emisor en la puerta de entrada: tras dispatch, el worker privado ve su propio proceso como emisor.",
    },
    {
      kind: "table",
      heading: "Cuando una cola está llena",
      intro: "La cola de cada worker está acotada. Por defecto, un envío a una cola llena espera hasta 200 ms y después provoca un fallo en el emisor. Un worker puede elegir otra política para sus propios envíos con signal_full_policy (nombres en common/signals.em).",
      columns: ["Política", "Qué ocurre"],
      rows: [
        ["signal_full_fault (por defecto)", "Espera hasta 200 ms y después provoca un fallo en el emisor (reiniciable)."],
        ["signal_full_try", "Retorna de inmediato; signal_last_queued() indica si el mensaje entró, para que el worker pueda esperar y reintentar."],
        ["signal_full_drop", "Descarta el mensaje y lo cuenta; signal_drop_count() lee la cuenta."],
      ],
    },
    {
      kind: "code",
      heading: "Iniciar y detener workers",
      intro: "El bloque kernel decide qué workers se ejecutan. Los workers pueden pausarse, retirarse o cerrarse a mensajes nuevos mientras terminan los que ya están en cola.",
      lang: "e",
      title: "worker_pool.e (extracto)",
      code: `kernel() {
  kernelId("guide.pool");
  start_worker(worker_a);          // runs until stopped
  start_worker(drain_me);
  stop_worker(worker_a);           // stays loaded, not scheduled
  start_worker(worker_a);
  retire_worker_ingress(drain_me); // refuse new messages, finish the queue, retire
}`,
      caption: "Dentro de un worker, retire_worker() lo elimina para siempre, lo que conviene a un worker que solo hace trabajo de arranque. retire_kernel(\"id\") descarga un kernel entero.",
    },
  ],
};

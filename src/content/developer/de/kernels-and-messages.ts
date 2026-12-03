import type { DevPage } from "../types";

export const kernelsAndMessages: DevPage = {
  slug: "kernels-and-messages",
  group: "language",
  nav: "Kernels und Nachrichten",
  title: "Kernels, Worker und Nachrichten",
  headline: "Programme, die nur in typisierten Nachrichten sprechen.",
  lede:
    "Ein E-Programm ist ein Kernel mit einem Namen, eine Menge von Workern, die jeweils eine Art von Nachricht annehmen, und eine Zugriffsliste, die festlegt, wer an sie senden darf. Worker teilen niemals Variablen. Sie senden typisierte Kopien, reichen eine Nachricht ohne Kopie weiter oder fragen und warten auf eine Antwort.",
  teaser: "kernel(), kernelId, acl, Worker, far_signal, next, Antworten und Router.",
  blocks: [
    {
      kind: "code",
      heading: "Der kernel-Block",
      intro: "Jedes Programm hat genau einen kernel-Block. Er benennt den Kernel, startet seine Worker und wartet dann auf Systemanfragen. Die Zugriffsliste folgt danach.",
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
      caption: "kernel() nimmt keine Parameter. kernelId ist Pflicht, darf einmal vorkommen und wird zur 64-Bit-Identität des Kernels gehasht; zwei Kernels mit derselben Identität können nicht beide geladen werden. acl- und gsm_acl-Blöcke müssen nach dem kernel-Block stehen.",
    },
    {
      kind: "callout",
      title: "Behalte die Warteschleife",
      body: "Ohne eine kernel_wait_signal()-Schleife hält der eigene Worker des Kernels an, wenn kernel() zurückkehrt, und alles, was den Kernel später um Arbeit bittet, wartet für immer. In Elara-OS-Programmen ruft der Schleifenrumpf system_dispatch() aus common/system.em auf; der Compiler warnt, wenn die Schleife fehlt.",
    },
    {
      kind: "text",
      heading: "Zugriffslisten",
      paragraphs: [
        "acl { \"remote.kernel\" -> worker; } erlaubt einem benannten Kernel, an einen deiner Worker zu senden. \"*\" -> worker öffnet einen Worker für jeden Kernel – richtig für einen öffentlichen Eingang, falsch für alles andere. Die Maschine erzwingt die Liste bei jeder Nachricht.",
        "Eine Zugriffsliste entscheidet, wer anklopfen darf, nicht, ob das Gesendete sinnvoll ist. Ein öffentlicher Worker muss trotzdem Anfrage-IDs, magische Zahlen, Längen und den Besitzer des Objekts prüfen, das eine Anfrage nennt.",
      ],
    },
    {
      kind: "code",
      heading: "Worker und Nachrichtenvereinigungen",
      intro: "Ein Worker behandelt einen Nachrichtentyp oder eine Vereinigung mehrerer Typen, geschrieben A|B. Der Compiler erzeugt die Schleife, die auf jede Nachricht wartet. typeof und typeid unterscheiden die Formen.",
      lang: "e",
      title: "union.e (Auszug)",
      code: `type Ping(int seq) { validation { return seq; } }
type Pong(int seq, int echo) { validation { return seq; } }

@attributes in_words:1024
worker handler(Ping|Pong msg) {
  if (typeof(msg) == typeid(Ping)) {
    host_signal();
  }
}`,
      caption: "@attributes in_words:N legt die Größe der Nachrichtenwarteschlange des Workers fest. Wenn zwei Typen einer Vereinigung einen Feldnamen teilen, löst der Compiler ihn über alle auf; deshalb geben die Protokolltypen von Elara OS jedem Feld einen eigenen Namen.",
    },
    {
      kind: "code",
      heading: "Eine Kopie senden: far_signal",
      intro: "far_signal sendet eine typisierte Kopie eines lokalen Werts an einen benannten Worker eines benannten Kernels. Der Worker-Name wird beim Laden des Programms aufgelöst, und ein Name, der sich nicht auflösen lässt, führt im Fehlerfall zur Sperre.",
      lang: "e",
      title: "far_signal.e (Auszug)",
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
      caption: "Getrennt gebaute Programme, darunter deine App und die Befugnisse von Elara OS, sprechen die Worker der anderen über Nummern an: die Reihenfolge, in der der Zielkernel seine Worker startet. Jeder OS-Protokoll-Header definiert diese Nummern.",
    },
    {
      kind: "code",
      heading: "Eine Nachricht weiterreichen: next",
      intro: "next gibt die Nachricht, die du gerade hältst, ohne Kopie an einen anderen Worker desselben Kernels. Der Besitz wandert mit. far_next tut dasselbe über Kernels hinweg.",
      lang: "e",
      title: "next.e (Auszug)",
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
      heading: "Fragen und warten: blockierende Signale",
      intro: "Die meisten Anfragen an Elara OS sind asynchron: senden, weiterarbeiten und die Antwort zuordnen, wenn sie eintrifft. Wenn ein Worker wirklich eine Antwort braucht, bevor er weitermachen kann, parkt blocking_signal ihn, bis der Empfänger antwortet.",
      lang: "e",
      title: "blocking.e (Auszug)",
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
      heading: "Router",
      intro: "Ein Router ist eine zur Compile-Zeit erstellte Tabelle vom Nachrichtentyp zum Worker oder zur Funktion, die ihn behandelt. dispatch schickt einem Funktionsziel einen Aufruf und einem Worker-Ziel eine kopierfreie Übergabe. Zur Laufzeit erzeugt er nichts.",
      lang: "e",
      title: "router.e (Auszug)",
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
      caption: "Das übliche Muster in Elara OS ist ein öffentlicher Eingangs-Worker, der prüft, wer die Nachricht gesendet hat, und sie dann an einen privaten Worker weiterleitet, der den Zustand besitzt. Prüfe den Sender im Eingang: Nach dispatch sieht der private Worker seinen eigenen Prozess als Sender.",
    },
    {
      kind: "table",
      heading: "Wenn eine Warteschlange voll ist",
      intro: "Die Warteschlange jedes Workers ist begrenzt. Standardmäßig wartet ein Senden in eine volle Warteschlange bis zu 200 ms und löst dann beim Sender einen Fehler aus. Ein Worker kann mit signal_full_policy eine andere Richtlinie für seine eigenen Sendungen wählen (Namen in common/signals.em).",
      columns: ["Richtlinie", "Was passiert"],
      rows: [
        ["signal_full_fault (Standard)", "Bis zu 200 ms warten, dann beim Sender einen Fehler auslösen (zurücksetzbar)."],
        ["signal_full_try", "Sofort zurückkehren; signal_last_queued() meldet, ob die Nachricht angenommen wurde, sodass der Worker zurückweichen und es erneut versuchen kann."],
        ["signal_full_drop", "Die Nachricht verwerfen und mitzählen; signal_drop_count() liest den Zähler."],
      ],
    },
    {
      kind: "code",
      heading: "Worker starten und stoppen",
      intro: "Der kernel-Block entscheidet, welche Worker laufen. Worker können pausiert, stillgelegt oder für neue Nachrichten geschlossen werden, während sie die bereits eingereihten abarbeiten.",
      lang: "e",
      title: "worker_pool.e (Auszug)",
      code: `kernel() {
  kernelId("guide.pool");
  start_worker(worker_a);          // runs until stopped
  start_worker(drain_me);
  stop_worker(worker_a);           // stays loaded, not scheduled
  start_worker(worker_a);
  retire_worker_ingress(drain_me); // refuse new messages, finish the queue, retire
}`,
      caption: "Innerhalb eines Workers entfernt retire_worker() ihn endgültig, was zu einem Worker passt, der nur Startarbeit erledigt. retire_kernel(\"id\") entlädt einen ganzen Kernel.",
    },
  ],
};

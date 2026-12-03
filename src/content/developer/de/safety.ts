import type { DevPage } from "../types";

export const safety: DevPage = {
  slug: "safety",
  group: "language",
  nav: "Sicherheit und Fehler",
  title: "Validierung, Fehler und Build-Optionen",
  headline: "Sag, was gültig bedeutet – und was passiert, wenn etwas es nicht ist.",
  lede:
    "Ein Typ kann seinen eigenen Validator und eine maschinenlesbare Tabelle gültiger Bereiche tragen. Ein Fehler beendet die laufende Arbeit nach einer Richtlinie, die du wählst. Fehlerhandler, Reflexion und der Präprozessor vervollständigen das Werkzeug für Code, der sicher scheitert.",
  teaser: "Validierungs- und Audit-Blöcke, Fehler und Fehlerhandler, Reflexion und der Präprozessor.",
  blocks: [
    {
      kind: "code",
      heading: "Validierungs- und Audit-Blöcke",
      intro: "Ein validation-Block prüft einen Wert und gibt seinen Schlüssel zurück. Ein audit-Block gibt den gültigen Bereich jedes Felds als JSON an. Der Compiler vergleicht beide, und ein Produktions-Build weist jeden Bereich zurück, den der Validator nicht tatsächlich absichert.",
      lang: "e",
      title: "packet.e (Auszug)",
      code: `type Packet(int len) {
  validation {
    if (len < 0) {
      fault(1001, "Packet.len below audited minimum", fault_resettable());
    }
    if (len > 1500) {
      fault(1002, "Packet.len exceeds audited maximum", fault_resettable());
    }
    return len;
  }
  audit {
    "len": { "min": 0, "max": 1500 }
  }
}

worker rx(Packet p) {
  if (p.len == 0) { return; }      // p has already passed its validation block
  local Packet reply;
  reply.len = p.len * 2;
  validate(reply);                 // locals are checked only when you ask
}`,
      caption: "Jede Nachricht wird validiert, bevor der Worker sie sieht; eine ungültige löst im Worker einen Fehler aus, statt seinen Rumpf zu erreichen. Darum braucht jeder Typ, den ein Worker empfängt, einen validation-Block. Lokale Variablen und Funktionsparameter werden nur geprüft, wo du validate() aufrufst. Die Blocknamen sind validation, id und audit.",
    },
    {
      kind: "table",
      heading: "Fehlerrichtlinien",
      intro: "fault(code, \"message\", policy) beendet die aktuelle Arbeit. Der Code muss ein nicht negatives Ganzzahl-Literal sein und die Meldung ein String-Literal.",
      columns: ["Richtlinie", "Wirkung"],
      rows: [
        ["fault_recoverable()", "Der Worker macht dort weiter, wo er angehalten hat."],
        ["fault_resettable()", "Der Worker wird an seinen Wartepunkt zurückgesetzt und die Nachricht aufgegeben. Sein statischer Zustand bleibt erhalten."],
        ["fault_halt_system()", "Der Kernel hält an. Das ist der Standard, wenn keine Richtlinie angegeben ist."],
      ],
    },
    {
      kind: "code",
      heading: "Fehler in einer App behandeln",
      intro: "Jeder Prozess kann einen Fehlerhandler-Worker registrieren. Wenn ein Worker einen Fehler auslöst, wird er geparkt, und der Handler entscheidet, ob er ihn wiederherstellt oder den Prozess beendet. Ohne Handler bereinigen sich behebbare Fehler selbst, und ein zurücksetzbarer Fehler beendet den Prozess. Die Standardbibliothek enthält einen fertigen Handler.",
      lang: "e",
      title: "Muster aus apps/gallery/entry.e (Auszug)",
      code: `#include "../../common/fault_protocol.em"  // elara-os/epa/common, relative to an app
#define ELARA_DEFAULT_FAULT_HANDLER         // adds worker default_fault_handler
#include "common/fault_handler.em"
#include "common/system.em"                // system_dispatch()

kernel() {
  kernelId("guide.app");
  start_worker(main_worker);
  start_worker(default_fault_handler);
  fault_handler_register(worker_id(default_fault_handler));
  int wid;
  while (wid = kernel_wait_signal()) {
    system_dispatch();
  }
}

acl {
  "elara.os.entry" -> default_fault_handler;
}`,
      caption: "Der Standard-Handler protokolliert jeden Fehler und stellt wieder her; er beendet den Prozess, sobald derselbe Worker denselben Code ELARA_FAULT_REPEAT_LIMIT-mal auslöst (8, sofern du es nicht definierst). fault_count(), fault_total() und fault_history() lesen den jüngsten Verlauf.",
    },
    {
      kind: "code",
      heading: "Reflexion",
      intro: "Ein Programm, das common/reflect.em einbindet, erhält generierte Tabellen, die seine Typen beschreiben: Namen, Felder, Offsets und die Bereiche aus ihren audit-Blöcken. Damit kann es ein Objekt, dessen Typ erst zur Laufzeit gewählt wird, aufbauen, prüfen und senden.",
      lang: "e",
      title: "reflect.e (Auszug)",
      code: `#include "common/reflect.em"

type Packet(int kind, u16 port) {
  validation {
    if (port < 1) {
      fault(3001, "Packet.port below audited minimum", fault_resettable());
    }
    return kind;
  }
  audit {
    "port": { "min": 1, "max": 65535 }
  }
}

worker w(Start s) {
  local Packet pkt;
  int t = reflect_type_find("Packet");    // index, or -1
  int f = reflect_field_find(t, "port");
  int hi = reflect_field_max(t, f);       // 65535, from the audit block
  int rc = reflect_set(pkt, t, "port", 8080);
  int v = reflect_get(pkt, t, "port");
}`,
      caption: "reflect_set schreibt niemals einen Wert außerhalb des Bereichs des Felds. reflect_send weigert sich, ein Objekt außerhalb des Bereichs zu senden.",
    },
    {
      kind: "code",
      heading: "Der Präprozessor",
      intro: "E verwendet den C-Präprozessor mit zwei Ergänzungen: #[name] behält oder verwirft den Rest einer Zeile, und ELARA_GENERATION teilt dem Code mit, für welche Maschinengeneration er gebaut wird.",
      lang: "e",
      title: "preprocessor.e (Auszug)",
      code: `#define FEATURE_LEVEL 2

#if FEATURE_LEVEL >= 2
function level() => int { return 2; }
#else
function level() => int { return 1; }
#endif

#[debug] function debug_only() => int { return 99; }

worker w(Start s) {
  int l = level();
#if ELARA_GENERATION >= 2
  int wide_ids = 1;
#endif
#[debug] int d = debug_only();    // only in builds made with -Ddebug
}`,
      caption: "Baue mit -Ddebug, um #[debug]-Zeilen zu behalten; #debug ist eine Kurzform für #[debug]. --generation N setzt ELARA_GENERATION (Standard 1); es selbst zu definieren wird abgewiesen.",
    },
  ],
};

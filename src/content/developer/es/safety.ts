import type { DevPage } from "../types";

export const safety: DevPage = {
  slug: "safety",
  group: "language",
  nav: "Seguridad y fallos",
  title: "Validación, fallos y opciones de compilación",
  headline: "Di qué significa válido, y qué pasa cuando no lo es.",
  lede:
    "Un tipo puede llevar su propio validador y una tabla de rangos válidos legible por máquina. Un fallo detiene el trabajo en curso bajo una política que eliges tú. Los manejadores de fallos, la reflexión y el preprocesador completan las herramientas para escribir código que falla de forma segura.",
  teaser: "Bloques de validación y auditoría, fallos y manejadores de fallos, reflexión y el preprocesador.",
  blocks: [
    {
      kind: "code",
      heading: "Bloques de validación y auditoría",
      intro: "Un bloque validation comprueba un valor y devuelve su clave. Un bloque audit indica en JSON el rango válido de cada campo. El compilador compara ambos, y una compilación de producción rechaza cualquier rango que el validador no proteja realmente.",
      lang: "e",
      title: "packet.e (extracto)",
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
      caption: "Todo mensaje se valida antes de que el worker lo vea, y uno que no pasa provoca un fallo en el worker en lugar de llegar a su cuerpo. Por eso todo tipo que recibe un worker necesita un bloque validation. Las variables locales y los parámetros de función solo se comprueban donde llamas a validate(). Los nombres de los bloques son validation, id y audit.",
    },
    {
      kind: "table",
      heading: "Políticas de fallo",
      intro: "fault(code, \"message\", policy) detiene el trabajo en curso. El código debe ser un literal entero no negativo y el mensaje un literal de cadena.",
      columns: ["Política", "Efecto"],
      rows: [
        ["fault_recoverable()", "El worker continúa donde se detuvo."],
        ["fault_resettable()", "El worker vuelve a su punto de espera y el mensaje se abandona. Su estado estático se conserva."],
        ["fault_halt_system()", "El kernel se detiene. Es la opción por defecto cuando no se indica ninguna política."],
      ],
    },
    {
      kind: "code",
      heading: "Manejar fallos en una app",
      intro: "Cada proceso puede registrar un worker manejador de fallos. Cuando un worker provoca un fallo queda aparcado, y el manejador decide si recuperarlo o terminar el proceso. Sin manejador, los fallos recuperables se resuelven solos y un fallo reiniciable termina el proceso. La biblioteca estándar incluye un manejador listo para usar.",
      lang: "e",
      title: "patrón de apps/gallery/entry.e (extracto)",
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
      caption: "El manejador por defecto registra cada fallo y recupera el worker, y termina el proceso cuando el mismo worker lanza el mismo código ELARA_FAULT_REPEAT_LIMIT veces (8 salvo que lo definas). fault_count(), fault_total() y fault_history() leen el historial reciente.",
    },
    {
      kind: "code",
      heading: "Reflexión",
      intro: "Un programa que incluye common/reflect.em obtiene tablas generadas que describen sus tipos: nombres, campos, desplazamientos y los rangos de sus bloques audit. Con ellas puede construir, comprobar y enviar un objeto cuyo tipo se elige en tiempo de ejecución.",
      lang: "e",
      title: "reflect.e (extracto)",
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
      caption: "reflect_set nunca escribe un valor fuera del rango del campo. reflect_send se niega a enviar un objeto que esté fuera de rango.",
    },
    {
      kind: "code",
      heading: "El preprocesador",
      intro: "E usa el preprocesador de C, con dos añadidos: #[name] conserva o descarta el resto de una línea, y ELARA_GENERATION indica al código para qué generación de la máquina se está compilando.",
      lang: "e",
      title: "preprocessor.e (extracto)",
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
      caption: "Compila con -Ddebug para conservar las líneas #[debug]; #debug es una abreviatura de #[debug]. --generation N establece ELARA_GENERATION (1 por defecto); definirla tú mismo se rechaza.",
    },
  ],
};

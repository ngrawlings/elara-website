/* Spanish text for the "Elara in Four Minutes" scenes, matched by exact English string.
 * Builds on the hardware and investor dictionaries, whose drawings (core, adapter, computers) it reuses. */
import { HW_ES } from "./hardware-es";
import { INV_ES } from "./investors-es";

export const PITCH_ES: Record<string, string> = {
  ...HW_ES,
  ...INV_ES,
  // 1
  "ONE SHARED MACHINE": "UNA SOLA MÁQUINA COMPARTIDA",
  "security added afterwards": "seguridad añadida después",
  "one flaw, a path to everything": "un fallo, un camino hacia todo",
  // 2
  memory: "memoria",
  state: "estado",
  identity: "identidad",
  "no instruction reaches into another world": "ninguna instrucción entra en otro mundo",
  // 3
  PROGRAM: "PROGRAMA",
  "ticket · gen 7": "entrada · gen 7",
  object: "objeto",
  forged: "falsificada",
  "old · gen 6": "antigua · gen 6",
  "ONE OWNER": "UN SOLO DUEÑO",
  GIVER: "QUIEN DA",
  RECEIVER: "QUIEN RECIBE",
  "handed over, not copied": "entregado, no copiado",
  // 4
  SENDER: "REMITENTE",
  SERVICE: "SERVICIO",
  "from: SENDER": "de: REMITENTE",
  "written by the machine": "escrito por la máquina",
  "GUEST LIST": "INVITADOS",
  AUTHORITY: "AUTORIDAD",
  "starts at none": "empieza sin ninguna",
  // 5
  "stopped · recorded": "detenido · registrado",
  "ELARA ATTACKS ITSELF": "ELARA SE ATACA A SÍ MISMA",
  "hundreds of probes · one exact refusal each": "cientos de sondas · un rechazo exacto cada una",
  "tested, not proven": "puesta a prueba, no demostrada",
  // 6
  INTERNET: "INTERNET",
  "no direct path": "sin camino directo",
  "encrypted tunnel": "túnel cifrado",
  "paired by the user": "emparejado por el usuario",
  unplugged: "desenchufado",
  "the user can disconnect it, physically": "el usuario puede desconectarlo, físicamente",
  // 7
  files: "archivos",
  browser: "navegador",
  terminal: "terminal",
  "the same apps, on the desk and in the hand": "las mismas aplicaciones, en la mesa y en la mano",
  // 8
  workstations: "estaciones de trabajo",
  "existing PCs as thin clients": "los PC actuales como clientes ligeros",
  "BUILT TO ORDER": "FABRICADO POR ENCARGO",
  "60% order": "60 % pedido",
  "40% dispatch": "40 % envío",
  "established processors, available today": "procesadores consolidados, disponibles hoy",
  // 9
  "native execution": "ejecución nativa",
  "future plans": "planes de futuro",
  // 10
  "an introduction to the Elara platform": "una introducción a la plataforma Elara",
};

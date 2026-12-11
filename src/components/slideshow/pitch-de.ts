/* German text for the "Elara in Four Minutes" scenes, matched by exact English string.
 * Builds on the hardware and investor dictionaries, whose drawings (core, adapter, computers) it reuses. */
import { HW_DE } from "./hardware-de";
import { INV_DE } from "./investors-de";

export const PITCH_DE: Record<string, string> = {
  ...HW_DE,
  ...INV_DE,
  // 1
  "ONE SHARED MACHINE": "EINE GETEILTE MASCHINE",
  "security added afterwards": "Sicherheit nachträglich hinzugefügt",
  "one flaw, a path to everything": "ein Fehler, ein Weg zu allem",
  // 2
  memory: "Speicher",
  state: "Zustand",
  identity: "Identität",
  "no instruction reaches into another world": "kein Befehl greift in eine andere Welt",
  // 3
  PROGRAM: "PROGRAMM",
  "ticket · gen 7": "Ticket · Gen. 7",
  object: "Objekt",
  forged: "gefälscht",
  "old · gen 6": "alt · Gen. 6",
  "ONE OWNER": "EIN BESITZER",
  GIVER: "GEBER",
  RECEIVER: "EMPFÄNGER",
  "handed over, not copied": "übergeben, nicht kopiert",
  // 4
  SENDER: "ABSENDER",
  SERVICE: "DIENST",
  "from: SENDER": "von: ABSENDER",
  "written by the machine": "von der Maschine geschrieben",
  "GUEST LIST": "GÄSTELISTE",
  AUTHORITY: "BEFUGNIS",
  "starts at none": "beginnt bei null",
  // 5
  "stopped · recorded": "angehalten · aufgezeichnet",
  "ELARA ATTACKS ITSELF": "ELARA GREIFT SICH SELBST AN",
  "hundreds of probes · one exact refusal each": "Hunderte Testangriffe · je genau eine Ablehnung",
  "tested, not proven": "getestet, nicht bewiesen",
  // 6
  INTERNET: "INTERNET",
  "no direct path": "kein direkter Weg",
  "encrypted tunnel": "verschlüsselter Tunnel",
  "paired by the user": "vom Nutzer gekoppelt",
  unplugged: "getrennt",
  "the user can disconnect it, physically": "der Nutzer kann ihn physisch trennen",
  // 7
  files: "Dateien",
  browser: "Browser",
  terminal: "Terminal",
  "the same apps, on the desk and in the hand": "dieselben Apps, am Schreibtisch und in der Hand",
  // 8
  workstations: "Workstations",
  "existing PCs as thin clients": "vorhandene PCs als Thin Clients",
  "BUILT TO ORDER": "AUF BESTELLUNG GEBAUT",
  "60% order": "60 % Auftrag",
  "40% dispatch": "40 % Versand",
  "established processors, available today": "etablierte Prozessoren, heute verfügbar",
  // 9
  "native execution": "native Ausführung",
  "future plans": "Zukunftspläne",
  // 10
  "an introduction to the Elara platform": "eine Einführung in die Elara-Plattform",
};

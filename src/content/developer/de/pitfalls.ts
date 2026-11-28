import type { DevPage } from "../types";

export const pitfalls: DevPage = {
  slug: "pitfalls",
  group: "reference",
  nav: "Häufige Fehler",
  title: "Häufige Fehler",
  headline: "Worüber Neulinge in E stolpern.",
  lede:
    "Die meisten dieser Fälle erzeugen eine klare Compiler-Fehlermeldung; einige lassen sich bauen und verhalten sich dann falsch. Sie sind hier gesammelt, damit du sie schnell erkennst. Wo die Ursache eine aktuelle Grenze des Compilers ist und keine Sprachregel, steht das dabei.",
  teaser: "Compiler-Fehler und Überraschungen, über die neue E-Programmierer stolpern, und was du stattdessen tun solltest.",
  blocks: [
    {
      kind: "table",
      heading: "Programmstruktur",
      columns: ["Symptom", "Ursache und Lösung"],
      rows: [
        ["kernel block must declare kernalId(\"...\")", "Jeder Kernel braucht kernalId(\"name\"). Es wird kernalId geschrieben, mit a."],
        ["kernel block must not declare parameters", "Schreibe kernel(), ohne Parameter."],
        ["acl block must follow a kernel declaration", "Setze acl { } und gsm_acl { } hinter den kernel-Block."],
        ["program must declare at least one worker", "Eine .e-Datei braucht einen Kernel und mindestens einen Worker."],
        [".em files are include-only", "Kompiliere die .e-Datei, die das Modul einbindet, nicht das Modul."],
        ["Alles, was auf den Kernel wartet, hängt", "Behalte am Ende von kernel() eine Schleife while (wid = kernel_wait_signal()) { system_dispatch(); }."],
      ],
    },
    {
      kind: "table",
      heading: "Syntax",
      columns: ["Symptom", "Ursache und Lösung"],
      rows: [
        ["control-flow stack depth mismatch at label E_FOR_HEAD…", "for-Schleifen können noch nicht kompiliert werden. Verwende while."],
        ["lex: unexpected character '&'", "Es gibt keine binären Bitoperatoren. Verwende bit_and_i32, bit_or_i32 und bit_xor_i32 aus common/bytes.em."],
        ["Parse-Fehler bei +=, ++ oder <<", "Schreibe x = x + 1 und verwende shl32 / shr32."],
        ["expected ';' after enum member", "Enum-Elemente enden mit ; und nicht mit ,"],
        ["type … has a bare top-level body", "Setze die Anweisungen in einen validation { }-Block oder lass den Rumpf leer: {}."],
        ["expected top-level declaration bei int f(…) { }", "Funktionen werden als function f(…) => int { } deklariert."],
        ["Parse-Fehler bei 1.5 oder 'A'", "Es gibt keine Gleitkomma- oder Zeichenliterale. Verwende die f32-Builtins und numerische Bytewerte."],
        ["unexpected character '\\' bei einem Namen mit Akzenten", "Bezeichner müssen in der Praxis ASCII sein. Text außerhalb von ASCII ist innerhalb von Strings in Ordnung."],
      ],
    },
    {
      kind: "table",
      heading: "Zustand und Speicher",
      columns: ["Symptom", "Ursache und Lösung"],
      rows: [
        ["static decl … is only allowed inside a worker", "Halte den Zustand im Worker und übergib Werte als Argumente an Funktionen."],
        ["unknown identifier bei einer reg-Variablen", "Lokale reg-Variablen funktionieren im aktuellen Compiler nicht. Verwende gewöhnliche lokale Variablen."],
        ["local decl … must be byte[N] or a declared type", "Lokale Arrays sind Byte-Puffer: local byte[16] words; sowie local_load_i32 / local_store_i32."],
        ["global dynamic pool … is not supported", "Deklariere den Pool in dem Worker, der ihn besitzt, und übergib Funktionen eine dynamic_pool_ref."],
        ["ingress type … cannot contain dynamic ref fields", "Nachrichten können keine Handles transportieren. Sende stattdessen eine Kopie der Daten."],
        ["Eine Änderung an einer empfangenen Nachricht wirkt nicht", "Empfangene Nachrichten sind schreibgeschützt. Kopiere in eine lokale Variable, ändere die Kopie und sende diese."],
        ["Seltsame Werte oder beschädigte Daten nach einem großen lokalen Puffer", "Die lokale Arena hat etwa 64 KB, und ein Überlauf wird nicht geprüft. Verschiebe große Daten in einen Pool oder ein GHS-Objekt."],
        ["return is not allowed in … body", "Ein Worker kann nicht vorzeitig zurückkehren. Strukturiere ihn mit if / else."],
      ],
    },
    {
      kind: "table",
      heading: "Verhalten",
      columns: ["Überraschung", "Erklärung"],
      rows: [
        ["-7 % 2 ergibt 1, nicht -1", "% rundet ab, / schneidet ab. Verwende a - (a / b) * b für den Rest wie in C."],
        ["Ein Validator ist nie gelaufen", "Die Validierung läuft nur, wenn du validate(x) aufrufst, und das Ergebnis muss zugewiesen werden: int ok = validate(x);"],
        ["fault(code, …) wird abgewiesen", "Der Fehlercode muss ein Ganzzahl-Literal sein, keine Variable."],
        ["resolve(text) lieferte einen Treffer für unbekannten Text", "Die String-Map setzt voraus, dass ihre Eingabe einer ihrer Schlüssel ist. Verwende für Eingaben von außen einen String-Switch."],
        ["Ein String-Literal als Argument füllte auch den nächsten int", "Wer \"text\" übergibt, wo der nächste Parameter ein int ist, übergibt zugleich die Bytelänge, sofern der Aufruf weniger Argumente als Parameter hat."],
        ["Der Sender löste nach einer Pause einen Fehler aus", "Die Warteschlange des Empfängers war 200 ms lang voll. Wähle signal_full_try oder signal_full_drop oder drossle den Sender."],
        ["Eine App lässt sich bauen, erscheint aber nie", "Ihr Host kennt sie noch nicht. Prüfe Manifest, Installationspfad und Registrierung, wie auf den Seiten „Hallo, Welt“ beschrieben."],
      ],
    },
    {
      kind: "callout",
      title: "Starte den Compiler im Wurzelverzeichnis des Repositorys",
      body: "Der Compiler sucht im aktuellen Verzeichnis, dann in der Standardbibliothek des Repositorys und dann in einer installierten Kopie unter /usr/local/e/include. Startest du ihn anderswo, kann eine ältere installierte Kopie gefunden werden und verwirrende Fehler erzeugen.",
    },
  ],
};

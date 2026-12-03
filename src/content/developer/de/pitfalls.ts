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
        ["kernel block must declare kernelId(\"...\")", "Jeder Kernel braucht kernelId(\"name\")."],
        ["'kernalId' has been renamed to 'kernelId'", "Das Schlüsselwort war bis Dezember 2026 falsch geschrieben. Älterer Code braucht nur die neue Schreibweise."],
        ["ingress type … needs a validation{} block", "Jeder Typ, den ein Worker empfängt, braucht einen validation { }-Block; er läuft vor dem Worker. Ein Entwicklungs-Build akzeptiert auch @attributes skip_validation am Typ."],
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
        ["expected ';' … near '++'", "++ und -- sind Anweisungen, keine Ausdrücke. Schreibe j = i; i++; statt j = i++;"],
        ["x & 1 == 1 liefert das falsche Ergebnis", "Wie in C bindet & schwächer als ==. Schreibe (x & 1) == 1."],
        ["expected ';' after enum member", "Enum-Elemente enden mit ; und nicht mit ,"],
        ["type … has a bare top-level body", "Setze die Anweisungen in einen validation { }-Block oder lass den Rumpf leer: {}."],
        ["expected top-level declaration bei int f(…) { }", "Funktionen werden als function f(…) => int { } deklariert."],
        ["Parse-Fehler bei 1.5", "Es gibt keine Gleitkommaliterale. Verwende die f32-Builtins."],
        ["invalid character literal", "Ein Zeichenliteral ist ein ASCII-Byte oder eine Escape-Sequenz wie '\\n'. Schreibe andere Bytes als Zahlen."],
        ["unexpected character '\\' bei einem Namen mit Akzenten", "Bezeichner müssen in der Praxis ASCII sein. Text außerhalb von ASCII ist innerhalb von Strings in Ordnung."],
      ],
    },
    {
      kind: "table",
      heading: "Zustand und Speicher",
      columns: ["Symptom", "Ursache und Lösung"],
      rows: [
        ["static decl … is only allowed inside a worker", "Halte den Zustand im Worker und übergib Werte als Argumente an Funktionen."],
        ["local decl … must be byte[N] or a declared type", "Lokale Arrays sind Byte-Puffer: local byte[16] words; sowie local_load_i32 / local_store_i32."],
        ["global dynamic pool … is not supported", "Deklariere den Pool in dem Worker, der ihn besitzt, und übergib Funktionen eine dynamic_pool_ref."],
        ["ingress type … cannot contain dynamic ref fields", "Nachrichten können keine Handles transportieren. Sende stattdessen eine Kopie der Daten."],
        ["cannot assign to … a received message is read-only", "Kopiere die Nachricht in eine lokale Variable, ändere die Kopie und sende diese."],
        ["Seltsame Werte oder beschädigte Daten nach einem großen lokalen Puffer", "Die lokale Arena hat etwa 64 KB, und ein Überlauf wird nicht geprüft. Verschiebe große Daten in einen Pool oder ein GHS-Objekt."],
        ["a worker returns no value", "Verwende return; ohne Wert, um einen Worker vorzeitig zu verlassen. Um dem Absender zu antworten, sende eine Nachricht oder verwende signal_reply."],
      ],
    },
    {
      kind: "table",
      heading: "Verhalten",
      columns: ["Überraschung", "Erklärung"],
      rows: [
        ["-7 % 2 ergibt 1, nicht -1", "% rundet ab, / schneidet ab. Verwende a - (a / b) * b für den Rest wie in C."],
        ["Ein Validator ist nie gelaufen", "Empfangene Nachrichten werden automatisch validiert. Lokale Variablen und Funktionsparameter werden nur geprüft, wo du validate(x); aufrufst."],
        ["the fault code must be an integer literal", "fault(code, …) nimmt ein Literal oder ein #define, keine Variable."],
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

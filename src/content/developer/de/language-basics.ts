import type { DevPage } from "../types";

export const languageBasics: DevPage = {
  slug: "language-basics",
  group: "language",
  nav: "Grundlagen",
  title: "Grundlagen der Sprache E",
  headline: "Typen, Funktionen und Kontrollfluss.",
  lede:
    "Die alltäglichen Bestandteile von E: Quelldateien, primitive und deklarierte Typen, Arrays und Byte-Spannen, Strings, Funktionen, Kontrollfluss und Operatoren. Jedes Beispiel auf dieser Seite kompiliert mit dem aktuellen E-Compiler.",
  teaser: "Dateien, Typen, Arrays, Strings, Funktionen, Kontrollfluss und Operatoren.",
  blocks: [
    {
      kind: "text",
      heading: "Quelldateien",
      paragraphs: [
        "Ein E-Programm ist eine .e-Datei. Sie ist eine Übersetzungseinheit und muss genau einen kernel-Block und mindestens einen Worker deklarieren. Gemeinsamer Code liegt in .em-Modulen, die Typen, Funktionen und #define-Konstanten enthalten und nur eingebunden, nie eigenständig kompiliert werden können.",
        "#include ist das des C-Präprozessors. Der Compiler sucht zuerst neben deiner Datei, dann in der Standardbibliothek (stdlib/), daher holt #include \"common/string.em\" ein Standardmodul herein und #include \"my_types.em\" ein Projektmodul.",
      ],
    },
    {
      kind: "code",
      lang: "e",
      title: "guide_math.em und ein Programm, das es verwendet",
      code: `// guide_math.em: an include-only module
#define GUIDE_LIMIT 100

type Range(int lo, int hi) {}

inline function guide_min(int a, int b) => int {
  if (a < b) { return a; }
  return b;
}

// program.e
#include "guide_math.em"          // project module, found next to this file
#include "common/bytes.em"        // standard library module

type Start(int v) { validation { return v; } }

kernel() { kernelId("guide.include"); start_worker(w); }

worker w(Start s) {
  int m = guide_min(s.v, GUIDE_LIMIT);
  int low = bit_and_i32(m, 255);
}`,
      caption: "#define-Namen werden im gesamten Include-Baum ersetzt, daher solltest du öffentlichen Konstanten ein Modulpräfix geben.",
    },
    {
      kind: "table",
      heading: "Primitive Typen",
      intro: "int ist das Arbeitswort. Arithmetik darauf läuft modulo 2³² über. Breitere Werte und Gleitkommawerte laufen über Builtins und die num/-Module.",
      columns: ["Typ", "Bytes", "Hinweise"],
      rows: [
        ["i8, u8, byte, char", "1", "i8 wird beim Lesen vorzeichenerweitert, die anderen werden mit Nullen erweitert."],
        ["i16, u16, short", "2", "i16 und short werden vorzeichenerweitert."],
        ["int, i32, u32, float", "4", "float ist ein 32-Bit-Muster, das über f32_*-Builtins verwendet wird."],
        ["i64, u64, long, double", "8", "Breite Arithmetik läuft über Builtins und num/wide.em, num/f64.em."],
        ["string, local_ref, gsm_ref, ref, dynamic_pool_ref, dynamic_element_ref", "8", "Handles aus zwei Wörtern: ein Offset und eine Länge oder ein Index und eine Generation."],
        ["void", "0", "Nur als Rückgabetyp."],
      ],
      note: "Es gibt keine Gleitkommaliterale oder -operatoren. 1.5 lässt sich nicht parsen; baue Werte mit i32_to_f32_bits und verknüpfe sie mit f32_add_bits und seinen Geschwistern.",
    },
    {
      kind: "code",
      heading: "Deklarierte Typen",
      intro: "type ist die einzige Möglichkeit, eine Struktur zu deklarieren. Felder können als Parameterliste oder als Liste in geschweiften Klammern geschrieben werden. Benannte Blöcke nach den Feldern fügen einen Validator, eine Identität und eine Tabelle von Audit-Bereichen hinzu (siehe „Sicherheit und Fehler“).",
      lang: "e",
      title: "types.e (Auszug)",
      code: `type Point(int x, int y) {}

type Child {
  int child_id;
  Point position;
  u8 flags;
  i16 depth;
} {
  validation {
    if (child_id < 0) {
      fault(1000002, "A child can not have a negative id", fault_resettable());
    }
    return child_id;
  }
}

enum Colour {
  RED;
  GREEN;
  BLUE;
}

type Paint {
  Colour colour;
  int[4] mix;
} {}

worker builder(Child msg) {
  local Child c;
  c.child_id = 7;
  c.position.x = 10;
  c.flags = 300;            // a u8 keeps the low byte: 44
  c.depth = -2;             // sign-extended when read back
  local Paint p;
  p.colour = Colour.GREEN;
  p.mix[2] = 5;
  int size = sizeof(Child);
  int kind = typeid(Child); // a stable type id
}`,
      caption: "Enum-Mitglieder enden mit einem Semikolon und werden als Name.MEMBER gelesen. Sie zählen ab 0; ein Mitglied kann seinen Wert selbst festlegen, etwa RED = 10;, und die folgenden zählen von dort weiter. Der Rumpf eines Typs ist entweder leer {} oder besteht aus benannten Blöcken; ein bloßer Rumpf mit Anweisungen wird abgewiesen.",
    },
    {
      kind: "callout",
      title: "Empfangene Nachrichten sind schreibgeschützt",
      body: "Einem Feld einer empfangenen Nachricht etwas zuzuweisen ist ein Compilerfehler. Um einen Wert zu ändern und weiterzusenden, kopiere ihn in eine lokale Variable desselben Typs, ändere die Kopie und sende diese.",
    },
    {
      kind: "code",
      heading: "Arrays und Byte-Spannen",
      intro: "Ein festes lokales Array ist ein Byte-Puffer, local byte[N], oder ein deklarierter Typ. Funktionen nehmen Parameter vom Typ string, byte[] und int[] entgegen, die der Compiler als Spanne (Offset, Länge) übergibt und an jeder Aufrufstelle prüft.",
      lang: "e",
      title: "arrays.e (Auszug)",
      code: `function sum_words(int[] words, int count) => int {
  int total = 0;
  int i = 0;
  while (i < count) {
    total = total + local_load_i32(words, i * 4);
    i = i + 1;
  }
  return total;
}

function text_len(string s, int n) => int {
  return n;
}

worker w(Start msg) {
  local byte[16] words;              // fixed size: a literal
  local_store_i32(words, 0, 40);
  local_store_i32(words, 4, 2);
  int total = sum_words(words, 2);   // 42

  int n = msg.count;
  if (n > 256) { n = 256; }
  local byte[n] scratch;             // runtime size: a bare, in-scope int
  memset(scratch, n, 0);

  int len = text_len("héllo");       // the literal also fills n with its byte length, 6
}`,
      caption: "Ein int[]-Puffer muss ein Vielfaches von 4 Bytes groß sein. Eine lokale Variable mit Laufzeitgröße nimmt eine einfache Variable, keinen Ausdruck: local byte[n * 2] wird abgewiesen.",
    },
    {
      kind: "text",
      heading: "Strings",
      paragraphs: [
        "Text in E besteht aus UTF-8-Bytes. Ein String ist eine Spanne, ein Offset und eine Bytelänge, und Längen sind immer Bytelängen. Vergleiche sind byte-genau, ohne Unicode-Normalisierung.",
        "Funktionen geben keine Strings zurück. Formatierung läuft in zwei Durchgängen: Frage nach der Länge, reserviere die Bytes beim Aufrufer und fülle sie dann mit einer _into-Funktion. common/string_builder.em bietet darauf aufbauend einen Builder zum Anhängen und ?-Vorlagen.",
        "Der Lexer weist fehlerhaftes UTF-8 in String-Literalen ab. Nicht-ASCII-Text ist in Strings kein Problem, aber halte Bezeichner bei ASCII: Der Präprozessor verstümmelt Namen mit Nicht-ASCII-Zeichen.",
      ],
    },
    {
      kind: "code",
      heading: "Funktionen",
      intro: "Eine Funktion wird mit dem Namen zuerst geschrieben, der Rückgabetyp folgt nach =>. inline-Funktionen werden in den Aufrufer eingefügt. Eine variadische Funktion setzt ... an das Ende und liest ihre zusätzlichen Argumente als 32-Bit-Wörter.",
      lang: "e",
      title: "functions.e (Auszug)",
      code: `function clamp(int v, int lo, int hi) => int {
  if (v < lo) { return lo; }
  if (v > hi) { return hi; }
  return v;
}

inline function square(int v) => int {
  return v * v;
}

function sum_all(int base, ...) => int {
  int total = base;
  int i = 0;
  while (i < vararg_count()) {
    total = total + vararg_i32(i);
    i = i + 1;
  }
  return total;
}

worker w(Start s) {
  int a = clamp(s.v, 0, 10);
  int b = square(a);
  int c = sum_all(1, 2, 3, 4);   // 10
}`,
      caption: "Gewöhnliche Funktionen dürfen rekursiv sein, inline-Funktionen nicht. Eine Funktion darf eine Pool-, Element-, GSM- oder generische Referenz zurückgeben, aber keine local_ref: Übergib stattdessen einen Puffer, der dem Aufrufer gehört.",
    },
    {
      kind: "code",
      heading: "Kontrollfluss",
      intro: "if / else if / else, while, for, switch mit Durchfallen und default, break und continue funktionieren wie in C.",
      lang: "e",
      title: "control.e (innerhalb eines Workers)",
      code: `int t = 0;
for (int i = 1; i <= 10; i++) {
  if (i == 3) { continue; }
  t += i;
}

switch (t) {
  case 0: t = 1; break;
  case 1:
  case 2: t = 2; break;
  default: t = -t;
}

if (t > 0) { t = 0; } else if (t < -100) { t = -100; } else { t = t + 1; }`,
    },
    {
      kind: "callout",
      title: "Einen Worker vorzeitig verlassen",
      body: "Ein return; ohne Wert beendet in einem Worker die Arbeit an der aktuellen Nachricht, und der Worker wartet auf die nächste. Ein Worker gibt keinen Wert zurück, daher ist return x; dort ein Fehler, und im kernel-Block ist return gar nicht erlaubt.",
    },
    {
      kind: "code",
      heading: "String-Switches und die String-Map",
      intro: "switch funktioniert auch mit Strings und vergleicht dabei den ganzen Schlüssel, sodass unbekannter Text bei default landet. Eine Datei kann außerdem eine map {} mit String-Schlüsseln deklarieren, die mit resolve(text) gelesen wird. Beides wird zu einem Entscheidungsbaum über die UTF-8-Bits kompiliert.",
      lang: "e",
      title: "string_switch.e (Auszug)",
      code: `map {
  "str" => 0x100;
  "fsf" => 0x101;
}

function classify(string text) => int {
  return resolve(text);    // assumes text is one of the keys
}

function colour_code(string text) => int {
  switch (text) {
    case "red":
      return 1;
    case "blue":
      return 2;
    default:
      return 0;            // "blu", "", anything else
  }
}`,
      caption: "Die Map klassifiziert nur: Ein nicht aufgeführter String kann als einer der Kandidaten zurückkommen, daher validiere Eingaben von außen zuerst oder verwende einen String-Switch. Ganzzahl- und String-Fälle können nicht im selben switch stehen.",
    },
    {
      kind: "table",
      heading: "Operatoren",
      intro: "Die Operatoren haben denselben Vorrang wie in C. Logische Operatoren werten verkürzt aus und liefern 1 oder 0.",
      columns: ["Du willst", "Schreibe in E"],
      rows: [
        ["a && b, a || b, !a", "Genauso. Die rechte Seite wird übersprungen, wenn das Ergebnis schon feststeht."],
        ["a & b, a | b, a ^ b, ~a", "Genauso. & bindet wie in C schwächer als ==, schreibe also (x & 1) == 1."],
        ["a << n, a >> n", "Genauso, aber >> füllt auch bei negativem a mit Nullen auf, und die Anzahl gilt modulo 32. rol32 und ror32 aus common/bytes.em rotieren."],
        ["x += 1, x++", "Genauso, für alle arithmetischen und bitweisen Operatoren. ++ und -- sind Anweisungen, keine Ausdrücke: int j = i++; lässt sich nicht parsen."],
        ["'A'", "Genauso: ein int, hier 65. Ein ASCII-Byte oder eine Escape-Sequenz wie '\\n' oder '\\x1b'."],
        ["a / b", "Schneidet in Richtung null ab, wie in C."],
        ["a % b", "Abgerundet, wie in Python: Das Ergebnis hat das Vorzeichen des Divisors. x % 0 ist 0 und löst keinen Fehler aus."],
      ],
      note: "Weil / abschneidet und % abrundet, passen beide bei negativen Zahlen nicht zusammen: -7 / 2 ist -3, aber -7 % 2 ist 1. Wenn du den Rest brauchst, der zu / passt, schreibe a - (a / b) * b.",
    },
  ],
};

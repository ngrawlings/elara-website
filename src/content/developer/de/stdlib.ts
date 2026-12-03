import type { DevPage } from "../types";

export const stdlib: DevPage = {
  slug: "stdlib",
  group: "reference",
  nav: "Standardbibliothek",
  title: "Die Standardbibliothek von E",
  headline: "Die Standardbibliothek, Modul für Modul.",
  lede:
    "Die Standardbibliothek von E ist gewöhnlicher E-Quellcode, der mit #include eingebunden und in dein Programm kompiliert wird. Sie deckt Bytes und Zeichenketten ab, Formatierung und Logging, Hashing und Zufall, Zahlen breiter als 32 Bit, Datensätze und Tabellen, Grafik und die Formular-Laufzeit, die GUI-Apps verwenden.",
  teaser: "Jedes Modul der Standardbibliothek: wofür es da ist, seine wichtigsten Funktionen und seine Grenzen.",
  blocks: [
    {
      kind: "text",
      heading: "Wie die Bibliothek funktioniert",
      paragraphs: [
        "Binde ein Modul über seinen Pfad unter stdlib/ ein, zum Beispiel #include \"common/string.em\". Jedes Modul hat einen Include-Guard, zweimaliges Einbinden schadet also nicht. Ein Modul in deinem Projekt mit demselben Pfad hat Vorrang.",
        "Kein Builtin erledigt in einem einzigen Befehl eine unbegrenzte Menge Arbeit. Prüfsummen über einen Bereich, Zufallsfüllungen, Bereichsarithmetik und Rechteckfüllungen sind Schleifen der Standardbibliothek über Primitive mit fester Laufzeit. So bleiben die Kosten jedes Maschinenbefehls vorhersehbar, und deshalb gibt es Module wie crc32c.em, rng.em, span_f32.em und ghs_rect.em.",
        "E hat keine Sichtbarkeitssteuerung, daher exportieren Module auch ihre Hilfsfunktionen. Die Tabellen unten führen die Funktionen auf, die für Anwendungen gedacht sind.",
      ],
    },
    {
      kind: "table",
      heading: "common/bytes.em: Bytes und Bits",
      intro: "Die Basisschicht für Zeichenketten, binäre Protokolle und Datensätze. Wird von etwa 150 Programmen von Elara OS eingebunden.",
      columns: ["Funktion", "Was sie tut"],
      rows: [
        ["byte_load(off), byte_store(off, value)", "Ein Byte des lokalen Speichers lesen oder schreiben."],
        ["byte_fill(off, len, value), memset(off, len, value), byte_zero(off, len)", "Einen Bereich füllen."],
        ["byte_copy(dst, dst_cap, src, len), memcpy(...)", "Kopieren, niemals über dst_cap hinaus. Gibt die geschriebenen Bytes zurück."],
        ["byte_move(dst, dst_cap, src, len)", "Kopieren, das auch bei überlappenden Bereichen sicher ist."],
        ["byte_compare(a, a_len, b, b_len), byte_equal(...)", "Lexikografischer Vergleich; 1, wenn gleich."],
        ["byte_find(off, len, value), byte_count(off, len, value)", "Erster Index eines Bytes; Anzahl seiner Vorkommen."],
        ["bit_and_i32, bit_or_i32, bit_xor_i32, bit_not_i32", "Die Operatoren &, |, ^ und ~ als Funktionen."],
        ["shl32, shr32, rol32, ror32(value, count)", "Verschiebungen und Rotationen. Anders als bei << und >> ergibt eine Verschiebung um 32 oder mehr oder um einen negativen Wert 0."],
        ["word_byte0 … word_byte3(w)", "Byte N eines Worts, immer 0–255, auch wenn das Wort negativ ist."],
        ["u32_load_le, u16_load_le, u32_store_le, u32_byteswap", "Little-Endian-Zugriff und Umkehr der Byte-Reihenfolge für Übertragungsformate."],
        ["local_bytes_copy_safe(dst, dst_off, src, src_off, len)", "Schnelles wortweises Kopieren zwischen zwei local_ref-Puffern bei beliebiger Ausrichtung."],
      ],
    },
    {
      kind: "table",
      heading: "Zeichenketten, Formatierung und Logging",
      columns: ["Modul und Funktion", "Was sie tut"],
      rows: [
        ["common/string.em: unicode_copy_into, unicode_concat_into", "UTF-8-Bereiche in einen Puffer des Aufrufers kopieren oder verketten, abgeschnitten bei dessen Kapazität. Die _len-Gegenstücke sagen, wie viele Bytes nötig sind."],
        ["common/string.em: unicode_codepoint_count", "Anzahl der Codepunkte, im Unterschied zu Bytes."],
        ["common/string.em: i32_decimal_len, i32_decimal_into", "Eine Ganzzahl als Dezimaltext schreiben."],
        ["common/string.em: unicode_format_len, unicode_format_into", "Text mit {}-Platzhaltern formatieren, die aus ganzzahligen Argumenten gefüllt werden."],
        ["common/string_builder.em: string_builder_begin, _append_string, _append_i32, _append_decimal_i32", "Ein Anhänge-Builder über einem lokalen Puffer. Schreibvorgänge über das Ende hinaus werden verworfen und markiert, aber die Länge zählt weiter, sodass du erfährst, welche Größe du gebraucht hättest."],
        ["common/string_builder.em: string_template_begin, _string, _i32, _finish", "?-Platzhalter in einer Vorlage nacheinander füllen (?? ist ein wörtliches ?)."],
        ["common/exlog.em: exlog(format, len, ...), exlogt(type, level, format, len, ...)", "Eine Zeile in das Systemprotokoll von Elara OS schreiben, mit {}-Platzhaltern. Ein herausgefilterter exlogt-Aufruf leistet keine Formatierungsarbeit."],
        ["common/egress.em: fmt_len, fmt_into, log", "Formatierung und eine rohe Protokollzeile auf dem Host-Kanal der virtuellen Maschine. Apps für Elara OS verwenden normalerweise stattdessen exlog."],
      ],
    },
    {
      kind: "table",
      heading: "Hashing, Prüfsummen und Zufall",
      columns: ["Modul und Funktion", "Was sie tut"],
      rows: [
        ["common/hash.em: hash_u32_local_bytes, hash_u32_ghs_bytes, hash_u64_local_bytes", "FNV-1a, 32 oder 64 Bit, über lokale oder geteilte Bytes. hash_u32(\"literal\") wird zur Compile-Zeit berechnet. Nicht kryptografisch."],
        ["common/crc32c.em: crc32c_block_local, crc32c_block_ghs", "CRC-32C über einen Bereich. Mit 0xFFFFFFFF initialisieren, Bereiche verketten, am Ende invertieren."],
        ["common/rng.em: rng_fill(dst, len)", "Bytes aus der Zufallsquelle der Maschine. Verwende das für alles, was unvorhersehbar sein muss."],
        ["common/random.em: prng_seed, prng_next, prng_next_range", "Ein kleiner deterministischer Generator (Park–Miller) für Spiele und Tests. Der Aufrufer hält den Zustand. Niemals für Geheimnisse."],
        ["elara-os/epa/lib/crypto/", "SHA-256 und SHA-512 sind gewöhnliches E in der OS-Bibliothek; es gibt keine Hash-Befehle."],
      ],
    },
    {
      kind: "table",
      heading: "Zahlen: num/",
      intro: "Wörter in E sind 32 Bit breit. Breitere Ganzzahlen und Gleitkommazahlen liegen in lokalen Puffern des Aufrufers und werden über Builtins bearbeitet, die diese Module kapseln.",
      columns: ["Modul", "Was es bietet"],
      rows: [
        ["num/wide.em", "64- und 128-Bit-Ganzzahlen als Little-Endian-Wortbereiche: addieren, subtrahieren, vergleichen, verschieben, multiplizieren; Multiplikation 32×32→64; modulare Montgomery-Multiplikation."],
        ["num/f64.em", "IEEE binary64, der Zahlentyp von Elara Sheets. Ein Double ist ein 8-Byte-Platz in einem lokalen Puffer. Die Grundoperationen sind exakt nach IEEE; Parsen und Formatieren sind enthalten."],
        ["num/f128.em", "IEEE binary128 in Software, bitgleich auf jedem Host, dazu Summen und Skalarprodukte, die in binary128 akkumulieren und einmal auf binary64 runden."],
        ["common/span_f32.em", "Skalarprodukte, Matrix-Vektor-Produkte und elementweise Mathematik über f32- oder bf16-Bereiche, mit fester Reduktionsreihenfolge, damit die Ergebnisse reproduzierbar sind."],
      ],
    },
    {
      kind: "table",
      heading: "Datensätze, Tabellen und Daten",
      columns: ["Modul", "Was es bietet"],
      rows: [
        ["common/indexed_records.em", "Eine Abbildung innerhalb eines Workers von Schlüsseln mit bis zu 256 Bit auf Byte-Datensätze, gespeichert in vier Pools, die du bereitstellst. Verwende die Funktionen indexed_records_temporary_*; dauerhafte Daten gehören in den Dienst für indizierte Datensätze (siehe „OS-Typen“)."],
        ["common/relational_sql.em", "Eine erste relationale Schicht über indizierten Datensätzen: Tabellen, Ganzzahl- und Textspalten, Zeilen und Zellen sowie ein Parser für eine einzige Anweisungsform, SELECT über den Primärschlüssel. Es ist keine allgemeine SQL-Engine."],
        ["pjson/pjson.em", "Ein JSON-Leser, der genau das akzeptiert und ablehnt, was Pythons json.load tut, gebaut für native Portierungen von Python-Werkzeugen. Für Konfigurationsdateien von Elara OS verwende stattdessen den JSON-Parser des OS in elara-os/epa/lib/json."],
        ["common/vl_identifier.em", "Bezeichner variabler Länge, gepackt wie UTF-8, für hierarchische IDs."],
        ["common/reflect.em", "Typreflexion; siehe „Sicherheit und Fehler“."],
      ],
    },
    {
      kind: "table",
      heading: "System, Fehler und Signale",
      columns: ["Modul", "Was es bietet"],
      rows: [
        ["common/system.em", "system_dispatch(), aufgerufen aus der Warteschleife des Kernels, um Speicheranfragen zu beantworten (Pools anlegen, freigeben, leeren und prüfen). Fast jedes Programm bindet es ein."],
        ["common/types.em", "SystemOperation und SystemOperationType, die Nutzdaten, die system_dispatch() verarbeitet."],
        ["common/fault_handler.em", "Einen Fehlerhandler für den Prozess registrieren, zwischen Erholen und Beenden entscheiden, den Fehlerverlauf lesen. Wenn du ELARA_DEFAULT_FAULT_HANDLER definierst, kommt ein fertiger Handler-Worker hinzu."],
        ["common/signals.em", "Namen für die Richtlinien bei voller Warteschlange: signal_full_fault, signal_full_try, signal_full_drop."],
      ],
    },
    {
      kind: "table",
      heading: "Grafik",
      columns: ["Modul", "Was es bietet"],
      rows: [
        ["common/bitmap.em", "RGBA32-Pixel im lokalen Speicher: rgba(), Pixel lesen und setzen, leeren, Rechteck füllen, Blit, Alpha-Blending. Der lokale Speicher ist klein, daher eignet sich das für Symbole und Kacheln."],
        ["common/ghs_rect.em", "Rechteckfüllung, Glyphen-Blit, Blending und skalierte RGB-Kopien auf Bildpuffern, die als geteilte (GHS-)Objekte gehalten werden. Verwendet vom Compositor und den Zeichenpfaden."],
        ["common/ghs_lend.em", "Ein geteiltes Objekt an einen anderen Worker desselben Kernels verleihen und es zurückbekommen."],
        ["gfx3d/", "Eine deterministische 3D-Pipeline in reinem E: Mathematik, Kamera, Szene mit Detailstufen, Culling und Sortierung in eine Zeichenliste, die der Compositor von Elara OS zeichnet. Jeder Wert ist ein f32-Bitmuster."],
      ],
    },
    {
      kind: "cards",
      heading: "Größere Bibliotheken",
      cards: [
        {
          title: "dev/ui: die Formular-Laufzeit",
          status: "working",
          body: "Der Widget-Katalog, das Layout und die Formular-Laufzeit, auf denen jede GUI-App von Elara OS aufbaut. Formulare werden als .form.json-Dateien entworfen und zu E kompiliert; dein Code liest und ändert Widgets mit ui_set_text, ui_value, ui_checked, ui_set_enabled und ihren Geschwistern und verzweigt anhand der Widget-ID jedes Ereignisses. Siehe das GUI-„Hallo, Welt“.",
        },
        {
          title: "nn/: neuronale Netze",
          status: "partial",
          body: "Ein Transformer-Stack, vollständig in E geschrieben: Modellformat, Import und Übersetzung von Hugging Face, Tokenizer, Planung sowie Ausführer für Attention, MLP, Normalisierung und Sampling. Betrachte es als Vorschau: ein fortgeschrittener Bereich, der sich noch verändert.",
        },
        {
          title: "dev/compiler, dev/assembler, dev/builder",
          status: "partial",
          body: "Die in E geschriebene E-Toolchain, die in Elara OS als die Befehle e2epa, e2epabin und epa-builder mitgeliefert wird. Sie sind Interna der Werkzeuge, keine Anwendungs-API, und der C-Compiler auf dem Entwicklungsrechner bleibt die Referenz.",
        },
      ],
    },
    {
      kind: "callout",
      title: "Noch nicht aufgeführt",
      body: "common/hashmap.em und common/template.em gibt es in der Bibliothek, aber noch nichts in Elara OS verwendet sie, und sie sind nicht gegen den aktuellen Compiler bestätigt. Sie werden dokumentiert, sobald das der Fall ist.",
    },
  ],
};

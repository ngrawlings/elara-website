import type { ArchPage } from "../types";

export const instructionSet: ArchPage = {
  slug: "instruction-set",
  nav: "Befehlssatz",
  title: "Befehlssatz",
  headline: "Ein kleiner Befehlssatz mit festen Kosten und ohne Operandenstapel.",
  lede:
    "EPA hat 184 Einträge in einer einzigen Opcode-Tabelle, die der Assembler, der Interpreter und das Hardware-Modell gemeinsam nutzen. Jede Laufzeitanweisung verrichtet eine begrenzte Menge Arbeit.",
  teaser: "184 Opcodes, die Formate, die Familien und echter Assembler-Code.",
  blocks: [
    {
      kind: "stats",
      items: [
        { value: "184", label: "Einträge in der Opcode-Tabelle" },
        { value: "169", label: "Laufzeitanweisungen" },
        { value: "115", label: "Ein-Byte-Opcodes (slim)" },
        { value: "69", label: "Zwei-Byte-Opcodes (full)" },
      ],
      note: "Gezählt anhand der Opcode-Tabelle zum Stand von Toolchain-Build 61 (22. November 2026). 15 der Zwei-Byte-Einträge sind Loader-Datensätze, die ein Programm beschreiben und nie ausgeführt werden.",
    },
    {
      kind: "text",
      heading: "Zwei Anweisungsgrößen",
      paragraphs: [
        "Häufig verwendete Anweisungen sind ein Byte groß. Größere oder spezialisierte Einheiten verwenden einen Zwei-Byte-Opcode. Das höchste Bit des ersten Bytes legt fest, welche Variante vorliegt, und die nächsten Bits eines Ein-Byte-Opcodes leiten ihn an eine Funktionseinheit weiter, so wie es ein Hardware-Decoder tun würde. Operanden folgen als feste Little-Endian-Felder, sodass die Länge jeder Anweisung aus ihrem Opcode bekannt ist.",
        "Die Nummerierung ist ein Kodierungsvertrag: Sie zu ändern bedeutet, jedes Programm-Image neu zu bauen. Der Satz ist stabil, aber nicht eingefroren. Noch Ende 2026 wurden Anweisungen hinzugefügt und ausgemustert, und ausgemusterte Nummern bleiben unbelegt, statt wiederverwendet zu werden.",
      ],
    },
    {
      kind: "table",
      heading: "Anweisungsfamilien",
      intro: "Die Anzahlen sind Einträge in der Opcode-Tabelle. Die Beispiele sind echte Mnemonics.",
      columns: ["Familie", "Anzahl", "Beispiele"],
      rows: [
        ["Skalarer Datenpfad und lokale Wörter", "16", "SET_LW, ALU_LW, JCMP_LW"],
        ["Steuerung und Scheduling", "16", "JMP, WAIT_FOR_DATA, REQUEST"],
        ["Aufrufe, Einstiege und Signale", "15", "CALL, RET, ENTRY_EXEC, FAR_SIGNAL, BLOCKING_SIGNAL"],
        ["Lokaler Byte-Heap und dynamische Pools", "14", "L_SCOPE_ENTER, RLB_MOV4, F64_L"],
        ["Kernel- und Worker-Übertragung", "15", "WORKER_TRX, RESOLVE_WORKER, G_KEEP"],
        ["Handle-Raum (geteilte Objekte)", "16", "G_ALLOC, G_XFER, G_RECAST"],
        ["Geteilter Speicher (benannte Datensätze)", "7", "GSM_PUBLISH_L, GSM_GET, GHS2GSM_COPY_L"],
        ["Kontext, Identität und System", "16", "SET_CONTEXT, VM_STATE, BLOCKING_CALL"],
        ["Prozesssteuerung", "9", "PROCESS_SPAWN, PROCESS_KILL, DYNLIB_IMPORT"],
        ["Arithmetik mit breiten Ganzzahlen", "13", "ADD_WORDS, MUL_WORDS, RNG_FILL"],
        ["Virtuelle Chip-zu-Chip-Steuerung (eUCI)", "4", "EUCI_LISTEN, EUCI_SEND32_L"],
        ["TPM und inline verschlüsselter geteilter Speicher", "9", "GSM_TPM_BIND, TPM_SPI_NVRAM_SEAL"],
        ["Video-Controller", "8", "VIDEO_PORT_COUNT, VIDEO_MODE_SET_L"],
        ["128-Bit-Gleitkomma nach IEEE 754", "11", "F128_BIN_L, F128_FMA_L, F128_PARSE_L"],
        ["Loader-Datensätze (nicht ausführbar)", "15", "ENTRY_START, KERNEL_ID, FUNC_START"],
      ],
    },
    {
      kind: "cards",
      heading: "Designregeln",
      cards: [
        {
          title: "Kein Operandenstapel",
          status: "working",
          body: "Werte liegen in den lokalen Wörtern eines Workers und in vier Registern. Es gibt nichts zu pushen oder zu poppen, was den Befehlssatz leicht in Hardware umsetzbar macht.",
        },
        {
          title: "Nur Primitive mit fester Laufzeit",
          status: "working",
          body: "Die Regel des Projekts lautet, dass die Kosten keiner Anweisung mit einem Operanden wachsen dürfen. Zum Beispiel berühren die Anweisungen zum Füllen und Blitten der Anzeige höchstens 16 Pixel einer Zeile pro Anweisung, und Massenschleifen werden stattdessen in der Sprache ausgedrückt. Mehrere Hash- und Span-Anweisungen wurden entfernt, um diese Regel einzuhalten.",
        },
        {
          title: "Kryptografie gehört nicht zum Befehlssatz",
          status: "working",
          body: "Es gibt keine Hash- oder Chiffre-Opcodes. Arithmetik mit breiten Ganzzahlen (bis 4.096 Bit) ist vorhanden, und die kryptografischen Bibliotheken des Betriebssystems sind darauf aufbauend in der Elara-Sprache geschrieben.",
        },
        {
          title: "Ein verborgener Aufrufstapel",
          status: "working",
          body: "CALL und RET halten die Rücksprunginformationen in einem VM-privaten Stapel von genau 1.024 Frames zu je 32 Byte, den keine Anweisung lesen oder schreiben kann. Die Größen sind Architekturkonstanten, die mit dem Hardware-Design geteilt werden.",
        },
        {
          title: "Exakte numerische Typen",
          status: "working",
          body: "32-Bit-Gleitkomma hat eine feste Auswertungsreihenfolge, und 128-Bit-Gleitkomma ist eine reine Ganzzahl-Implementierung, die auf jedem Host identische Ergebnisse liefert. Diese Typen verwenden die Tabellenkalkulation und die numerischen Bibliotheken.",
        },
      ],
    },
    {
      kind: "code",
      heading: "Wie es aussieht",
      intro: "Elara-Programme werden normalerweise in der Elara-Sprache geschrieben und zu EPA-Assembler (.epaasm) kompiliert, einem Klartextformat mit einer Anweisung pro Zeile. Dies ist ein echtes Testprogramm aus dem Projekt, das eine Funktion aufruft und das Ergebnis prüft.",
      title: "cs_call_ret_basic.epaasm (Auszug)",
      code: `SET_LW 0 7              ; local[0] = 7
SET_LW 1 9              ; local[1] = 9
CALL 5 2 0              ; call function 5 with 2 argument words from local[0]
STORE_LR 2 r0           ; keep the result
JCMP_LW 128 9 2 16 fail ; if result != 16, jump to fail
HOST_SIGNAL             ; report success to the host
fail:
END
ENTRY_END
FUNC_START 5 8
LOAD_RL r0 0            ; first argument
LOAD_RL r1 1            ; second argument
ALU_LW 0 0 3 0 1        ; local[3] = local[0] + local[1] (i32 add)
RET_LW 3                ; return local[3]
FUNC_END`,
      caption: "Reihenfolge und Breite der Operanden stammen aus einer einzigen Deskriptortabelle, sodass Assembler, Interpreter und Hardware-Modell übereinstimmen.",
    },
    {
      kind: "cards",
      heading: "Programm-Images und Laden",
      cards: [
        {
          title: "Wie ein Programm geladen wird",
          status: "working",
          body: "Der Loader durchläuft das Image einmal, dekodiert dabei jede Anweisungsbreite und weist abgeschnittene oder unbekannte Opcodes zurück; anschließend baut er Nachschlagetabellen für Funktionen und atomare Tasks, damit Aufrufe nicht suchen müssen. Images können ein flacher Blob, ein Bundle oder der signierte Container sein, der für Anwendungen verwendet wird und auch die Elara-Generation festhält, für die das Image bestimmt ist. Ein für eine andere Generation gebautes Image wird abgewiesen.",
        },
        {
          title: "Die Kernel-Schnittstelle",
          status: "working",
          body: "Der Interpreter führt den lokalen Teil jeder Anweisung selbst aus und ruft für alles, was Systemzustand braucht, über eine Tabelle mit 52 Hooks nach außen: Worker starten, Signale über Kernels hinweg senden, Prozesse erzeugen und so weiter. Das ist die Nahtstelle zwischen dem Befehlssatz und den Kernel-Diensten, und genau dort würde ein anderes Backend andocken.",
        },
      ],
    },
  ],
};

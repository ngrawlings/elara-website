import type { DevPage } from "../types";

export const stateAndMemory: DevPage = {
  slug: "state-and-memory",
  group: "language",
  nav: "Zustand und Speicher",
  title: "Zustand und Speicher",
  headline: "Wo Daten liegen und wie lange.",
  lede:
    "E hat keinen Heap, keine Zeiger und keine globalen Variablen. Ein Worker bewahrt, was er zwischen Nachrichten braucht, in statischem Zustand auf, nutzt lokalen Speicher für die aktuelle Nachricht und erweitert seinen Speicher über Pools, die ihm gehören. Größere geteilte Objekte sind Handles, die die Maschine bei jeder Verwendung prüft.",
  teaser: "Statischer und lokaler Speicher, Pools, ref-Handles, sizeof und memset.",
  blocks: [
    {
      kind: "table",
      heading: "Speicherklassen",
      columns: ["Deklaration", "Lebensdauer", "Wofür"],
      rows: [
        ["int x = 0;", "Eine Nachricht", "Zähler und einfache Werte."],
        ["local Type t; / local byte[64] buf;", "Eine Nachricht, in der lokalen Arena des Workers", "Eine zu sendende Nachricht zusammenbauen, Byte-Puffer, Hilfsobjekte."],
        ["static Type s; / static int n;", "Die gesamte Lebensdauer des Workers, einmal vor der ersten Nachricht auf null gesetzt", "Zustand, der von einer Nachricht zur nächsten erhalten bleiben muss."],
        ["dynamic pool(Type, ...) / new_dynamic(Type)", "Bis zur Freigabe oder bis die letzte Referenz wegfällt", "Wachsende Sammlungen, die einem Worker gehören."],
        ["GSM-Datensatz (gsm_publish / gsm_update)", "Bis zur Löschung", "Kleine typisierte Datensätze, die andere Kernels lesen dürfen, etwa ein Dienststatus."],
      ],
      note: "Die lokale Arena eines Workers ist etwa 64 KB groß und wird nicht auf Überlauf geprüft, daher gehören große Daten in Pools oder GHS-Objekte, nicht in lokale Puffer.",
    },
    {
      kind: "code",
      heading: "Statischer Zustand",
      intro: "Mit static merkt sich ein Worker etwas. Ein static { }-Block läuft einmal, vor der ersten Nachricht, und ist der Ort für Anfangswerte.",
      lang: "e",
      title: "counter.e (Auszug)",
      code: `type Tick(int amount) { validation { return amount; } }
type Counter(int total, int ticks) {}

worker counter(Tick t) {
  static Counter state;      // survives between messages
  static int seen;
  static {
    seen = 100;              // runs once, before the first message
  }
  local Counter scratch;     // this message only
  int step = t.amount;       // this message only
  state.total = state.total + step;
  state.ticks = state.ticks + 1;
  seen = seen + 1;
  {
    int step = step * 2;     // shadows; the initializer reads the outer step
    scratch.total = step;
  }
}`,
      caption: "static ist nur innerhalb eines Workers erlaubt, nicht in einer Funktion. Übergib einer Funktion, was sie braucht, als Argumente.",
    },
    {
      kind: "code",
      heading: "Dynamische Pools",
      intro: "Ein Pool ist ein wachsendes Array eines Typs, das einem Worker gehört. Deklariere ihn direkt im Rumpf des Workers oder erzeuge ihn zur Laufzeit mit new_dynamic. Funktionen erhalten eine dynamic_pool_ref, nie den Pool über seinen Namen.",
      lang: "e",
      title: "pools.e (Auszug)",
      code: `type Item(int value) {}

function store(dynamic_pool_ref items, int value) => int {
  local Item item;
  int slot = dyn_alloc(items);
  item.value = value;
  items[slot] = item;
  return slot;
}

worker owner(Start s) {
  dynamic cache(Item, 4, 64, 8);                // type, min free, max free, grow by
  dynamic_pool_ref declared = dynamic_ref(cache);
  dynamic_pool_ref runtime = new_dynamic(Item);  // freed when the last ref drops
  int a = store(declared, 1);
  int b = store(runtime, 2);
  local Item copy;
  copy = runtime[b];                             // copies out of the pool
  dyn_free(runtime, b);
}`,
      caption: "Pool-Referenzen werden gezählt: Eine Kopie einer dynamic_pool_ref hält den Pool fest, und wenn sie wegfällt, gibt sie ihn frei. Deklarierte Pools fallen nie unter eine Referenz. Ein auf Dateiebene deklarierter Pool wird abgewiesen.",
    },
    {
      kind: "cards",
      heading: "ref-Handles",
      intro: "Jede Referenz in E ist ein 8-Byte-Handle, das die Maschine bei der Verwendung prüft. Es gibt vier konkrete Arten und eine generische.",
      cards: [
        { title: "dynamic_pool_ref", body: "Besitz eines dynamischen Pools, mit Referenzzählung." },
        { title: "dynamic_element_ref<T>", body: "Ein typisiertes Element eines Pools. Eine Funktion darf eines zurückgeben." },
        { title: "local_ref", body: "Eine ungeprüfte Sicht auf lokalen Speicher, für Hilfsfunktionen, die einen Puffer und einen Offset nehmen. Sie kann nicht zurückgegeben werden." },
        { title: "gsm_ref", body: "Ein Schnappschuss eines benannten geteilten Datensatzes (GSM), aus gsm_get. Lesende sehen die alte oder die neue Version, nie eine Mischung." },
        { title: "ref", body: "Jedes dem Compiler bekannte Handle, um eines weiterzureichen, ohne es zu besitzen." },
      ],
    },
    {
      kind: "callout",
      title: "Nachrichten können keine Handles tragen",
      body: "Der Nachrichtentyp eines Workers darf keine Pool- oder Element-Referenzen enthalten, auch nicht verschachtelt in einem anderen Typ. Handles gehören einem Worker. Um Daten zu teilen, sende eine Kopie, reiche die ganze Nachricht mit next weiter oder veröffentliche einen GSM-Datensatz.",
    },
    {
      kind: "code",
      heading: "sizeof, memset und memcpy",
      intro: "sizeof wird zur Kompilierzeit berechnet. memset und memcpy arbeiten auf lokalen Puffern und auf GHS-Objekten, und memcpy schreibt nie über die Kapazität des Ziels hinaus.",
      lang: "e",
      title: "memory.e (Auszug)",
      code: `type Blob(int a, int b, u8 c) {}

worker w(Start s) {
  local byte[16] scratch;
  local byte[16] copy;
  int ts = sizeof(Blob);          // byte size of a type
  int ls = sizeof(scratch);       // 16
  int as = sizeof(int[8]);        // 32
  memset(scratch, ls, 0);
  memcpy(copy, 16, scratch, ls);  // copies min(capacity, length)
}`,
    },
    {
      kind: "text",
      heading: "Geteilte Datensätze (GSM)",
      paragraphs: [
        "Der globale geteilte Speicher enthält kleine, benannte, typisierte Datensätze. Ein Kernel deklariert in einem gsm_acl-Block die Datensätze, die ihm gehören, und wer sie lesen oder schreiben darf. Er veröffentlicht einen Datensatz einmal mit gsm_publish aus einem static-Block, ersetzt ihn atomar mit gsm_update und entfernt ihn mit gsm_delete. Lesende rufen gsm_get auf und lesen Felder mit gsm_read_i32.",
        "Namen von Datensätzen stehen zur Kompilierzeit fest. Ein Lese- oder Schreibzugriff, den die Zugriffsliste nicht erlaubt, löst einen Fehler aus; gsm_acl_can_read und seine Geschwister fragen nach, ohne einen Fehler auszulösen. Datensätze sind standardmäßig lokal zum Prozess, mit globalem und Sitzungs-Geltungsbereich für weitere Verbreitung.",
      ],
    },
    {
      kind: "code",
      lang: "e",
      title: "einen Datensatz veröffentlichen",
      code: `kernel() {
  kernelId("guide.assets");
  start_worker(init_assets);
}

gsm_acl {
  "guide.assets" -> *.* r;          // any kernel may read it
}

type AssetBlock(int version, int count) {}
type Seed(int v) { validation { return v; } }

worker init_assets(Seed s) {
  static AssetBlock block;
  static {
    block.version = 1;
    gsm_publish("guide.assets", block);
    retire_worker();                // an init-only worker leaves the pool
  }
}`,
    },
  ],
};

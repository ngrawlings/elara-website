import type { DevPage } from "../types";

export const stateAndMemory: DevPage = {
  slug: "state-and-memory",
  group: "language",
  nav: "Estado y memoria",
  title: "Estado y memoria",
  headline: "Dónde viven los datos, y durante cuánto tiempo.",
  lede:
    "E no tiene heap, ni punteros, ni variables globales. Un worker guarda lo que necesita entre mensajes en estado estático, usa memoria local para el mensaje que tiene entre manos y amplía su almacenamiento mediante pools de los que es dueño. Los objetos compartidos más grandes son identificadores (handles) que la máquina comprueba en cada uso.",
  teaser: "Almacenamiento estático y local, pools, identificadores ref, sizeof y memset.",
  blocks: [
    {
      kind: "table",
      heading: "Clases de almacenamiento",
      columns: ["Declaración", "Dura", "Úsala para"],
      rows: [
        ["int x = 0;", "Un mensaje", "Contadores y valores simples."],
        ["local Type t; / local byte[64] buf;", "Un mensaje, en la arena local del worker", "Construir un mensaje para enviarlo, búferes de bytes, objetos temporales."],
        ["static Type s; / static int n;", "Toda la vida del worker, puesta a cero una vez antes del primer mensaje", "Estado que debe sobrevivir de un mensaje al siguiente."],
        ["dynamic pool(Type, ...) / new_dynamic(Type)", "Hasta que se libera o cae la última referencia", "Colecciones ampliables propiedad de un solo worker."],
        ["Registro GSM (gsm_publish / gsm_update)", "Hasta que se elimina", "Pequeños registros tipados que otros kernels pueden leer, como el estado de un servicio."],
      ],
      note: "La arena local de un worker ocupa unos 64 KB y no se comprueba si se desborda, así que guarda los datos grandes en pools u objetos GHS, no en búferes locales.",
    },
    {
      kind: "code",
      heading: "Estado estático",
      intro: "static es la forma en que un worker recuerda. Un bloque static { } se ejecuta una vez, antes del primer mensaje, y es el sitio para los valores iniciales.",
      lang: "e",
      title: "counter.e (extracto)",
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
      caption: "static solo se permite dentro de un worker, no en una función. Pasa como argumentos lo que necesite una función.",
    },
    {
      kind: "code",
      heading: "Pools dinámicos",
      intro: "Un pool es un array ampliable de un solo tipo, propiedad de un worker. Decláralo directamente en el cuerpo del worker o crea uno en tiempo de ejecución con new_dynamic. Las funciones reciben un dynamic_pool_ref, nunca el pool por su nombre.",
      lang: "e",
      title: "pools.e (extracto)",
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
      caption: "Las referencias a pools se cuentan: copiar un dynamic_pool_ref retiene el pool y soltarlo lo libera. Los pools declarados nunca bajan de una referencia. Un pool declarado a nivel de archivo se rechaza.",
    },
    {
      kind: "cards",
      heading: "Identificadores ref",
      intro: "Toda referencia en E es un identificador de 8 bytes que la máquina comprueba cuando se usa. Hay cuatro tipos concretos y uno genérico.",
      cards: [
        { title: "dynamic_pool_ref", body: "La propiedad de un pool dinámico, con recuento de referencias." },
        { title: "dynamic_element_ref<T>", body: "Un elemento de un pool, tipado. Una función puede devolver uno." },
        { title: "local_ref", body: "Una vista sin comprobar de la memoria local, para funciones auxiliares que reciben un búfer y un desplazamiento. No puede devolverse." },
        { title: "gsm_ref", body: "Una instantánea de un registro compartido (GSM) con nombre, obtenida con gsm_get. Los lectores ven la versión antigua o la nueva, nunca una mezcla." },
        { title: "ref", body: "Cualquier identificador que conozca el compilador, para pasar uno sin ser su dueño." },
      ],
    },
    {
      kind: "callout",
      title: "Los mensajes no pueden llevar identificadores",
      body: "El tipo de mensaje de un worker no puede contener referencias a pools ni a elementos, ni siquiera anidadas dentro de otro tipo. Los identificadores pertenecen a un solo worker. Para compartir datos, envía una copia, pasa el mensaje entero con next o publica un registro GSM.",
    },
    {
      kind: "code",
      heading: "sizeof, memset y memcpy",
      intro: "sizeof se calcula en tiempo de compilación. memset y memcpy funcionan sobre búferes locales y sobre objetos GHS, y memcpy nunca escribe más allá de la capacidad del destino.",
      lang: "e",
      title: "memory.e (extracto)",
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
      heading: "Registros compartidos (GSM)",
      paragraphs: [
        "La memoria compartida global contiene registros pequeños, con nombre y tipados. Un kernel declara en un bloque gsm_acl los registros de los que es dueño y quién puede leerlos o escribirlos. Publica un registro una vez con gsm_publish desde un bloque static, lo sustituye de forma atómica con gsm_update y lo elimina con gsm_delete. Los lectores llaman a gsm_get y leen los campos con gsm_read_i32.",
        "Los nombres de los registros se fijan en tiempo de compilación. Una lectura o escritura que la lista de acceso no permite provoca un fallo; gsm_acl_can_read y sus hermanas preguntan sin provocar un fallo. Por defecto, los registros son locales al proceso, con ámbitos global y de sesión para compartirlos más ampliamente.",
      ],
    },
    {
      kind: "code",
      lang: "e",
      title: "publicar un registro",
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

import type { DevPage } from "./types";

export const stateAndMemory: DevPage = {
  slug: "state-and-memory",
  group: "language",
  nav: "State and memory",
  title: "State and memory",
  headline: "Where data lives, and for how long.",
  lede:
    "E has no heap, no pointers and no global variables. A worker keeps what it needs between messages in static state, uses local memory for the message in hand, and grows storage through pools it owns. Larger shared objects are handles the machine checks on every use.",
  teaser: "Static and local storage, pools, ref handles, sizeof and memset.",
  blocks: [
    {
      kind: "table",
      heading: "Storage classes",
      columns: ["Declaration", "Lives for", "Use it for"],
      rows: [
        ["int x = 0;", "One message", "Counters and plain values."],
        ["local Type t; / local byte[64] buf;", "One message, in the worker's local arena", "Building a message to send, byte buffers, scratch objects."],
        ["static Type s; / static int n;", "The whole life of the worker, zeroed once before the first message", "State that must survive from one message to the next."],
        ["dynamic pool(Type, ...) / new_dynamic(Type)", "Until freed or the last reference drops", "Growable collections owned by one worker."],
        ["GSM record (gsm_publish / gsm_update)", "Until deleted", "Small typed records other kernels may read, such as a service status."],
      ],
      note: "A worker's local arena is about 64 KB and is not checked for overflow, so keep large data in pools or GHS objects, not in local buffers.",
    },
    {
      kind: "code",
      heading: "Static state",
      intro: "static is how a worker remembers. A static { } block runs once, before the first message, and is the place for initial values.",
      lang: "e",
      title: "counter.e (excerpt)",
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
      caption: "static is only allowed inside a worker, not in a function. Pass what a function needs as arguments.",
    },
    {
      kind: "code",
      heading: "Dynamic pools",
      intro: "A pool is a growable array of one type, owned by a worker. Declare it directly in the worker body, or create one at run time with new_dynamic. Functions receive a dynamic_pool_ref, never the pool by name.",
      lang: "e",
      title: "pools.e (excerpt)",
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
      caption: "Pool references are counted: copying a dynamic_pool_ref retains the pool and dropping it releases it. Declared pools never fall below one reference. A pool declared at file level is rejected.",
    },
    {
      kind: "cards",
      heading: "Ref handles",
      intro: "Every reference in E is an 8-byte handle that the machine checks when it is used. There are four concrete kinds and one generic one.",
      cards: [
        { title: "dynamic_pool_ref", body: "Ownership of a dynamic pool, reference counted." },
        { title: "dynamic_element_ref<T>", body: "One element of a pool, typed. A function may return one." },
        { title: "local_ref", body: "An unchecked view of local memory, for helpers that take a buffer and an offset. It cannot be returned." },
        { title: "gsm_ref", body: "A snapshot of a named shared (GSM) record, from gsm_get. Readers see the old or the new version, never a mix." },
        { title: "ref", body: "Any compiler-known handle, for passing one through without owning it." },
      ],
    },
    {
      kind: "callout",
      title: "Messages cannot carry handles",
      body: "A worker's message type cannot contain pool or element references, even nested inside another type. Handles belong to one worker. To share data, send a copy, hand the whole message on with next, or publish a GSM record.",
    },
    {
      kind: "code",
      heading: "sizeof, memset and memcpy",
      intro: "sizeof is worked out at compile time. memset and memcpy work on local buffers and on GHS objects, and memcpy never writes past the destination capacity.",
      lang: "e",
      title: "memory.e (excerpt)",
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
      heading: "Shared records (GSM)",
      paragraphs: [
        "Global shared memory holds small, named, typed records. A kernel declares the records it owns and who may read or write them in a gsm_acl block. It publishes a record once with gsm_publish from a static block, replaces it atomically with gsm_update, and removes it with gsm_delete. Readers call gsm_get and read fields with gsm_read_i32.",
        "Record names are fixed at compile time. A read or write the access list does not allow faults; gsm_acl_can_read and its siblings ask without faulting. Records are local to the process by default, with global and session scopes for wider sharing.",
      ],
    },
    {
      kind: "code",
      lang: "e",
      title: "publishing a record",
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

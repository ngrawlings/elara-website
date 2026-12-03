import type { DevPage } from "./types";

export const kernelsAndMessages: DevPage = {
  slug: "kernels-and-messages",
  group: "language",
  nav: "Kernels and messages",
  title: "Kernels, workers and messages",
  headline: "Programs that talk only in typed messages.",
  lede:
    "An E program is a kernel with a name, a set of workers that each accept one kind of message, and an access list that says who may send to them. Workers never share variables. They send typed copies, hand a message on without copying it, or ask and wait for a reply.",
  teaser: "kernel(), kernelId, acl, workers, far_signal, next, replies and routers.",
  blocks: [
    {
      kind: "code",
      heading: "The kernel block",
      intro: "Every program has exactly one kernel block. It names the kernel, starts its workers and then waits for system requests. The access list follows it.",
      lang: "e",
      title: "orders.e",
      code: `type Order(int item, int qty) { validation { return item; } }
type Cancel(int item) { validation { return item; } }

kernel() {
  kernelId("shop.orders");        // the kernel's name
  start_worker(take_order);       // runs for ever
  start_worker(take_cancel, 5);   // retires after 5 messages
  int wid;
  while (wid = kernel_wait_signal()) {
  }
}

acl {
  "shop.frontend" -> take_order;  // only shop.frontend may send here
  "shop.frontend" -> take_cancel;
}

worker take_order(Order o) {
  host_signal();
}

worker take_cancel(Cancel c) {
  host_signal();
}`,
      caption: "kernel() takes no parameters. kernelId is required, may appear once, and is hashed to the kernel's 64-bit identity; two kernels with the same identity cannot both load. acl and gsm_acl blocks must come after the kernel block.",
    },
    {
      kind: "callout",
      title: "Keep the wait loop",
      body: "Without a kernel_wait_signal() loop, the kernel's own worker stops when kernel() returns, and anything that later asks the kernel to do work waits for ever. In Elara OS programs the loop body calls system_dispatch() from common/system.em; the compiler warns if the loop is missing.",
    },
    {
      kind: "text",
      heading: "Access lists",
      paragraphs: [
        "acl { \"remote.kernel\" -> worker; } lets one named kernel send to one of your workers. \"*\" -> worker opens a worker to every kernel, which is right for a public front door and wrong for anything else. The machine enforces the list on every message.",
        "An access list decides who may knock, not whether what they send is sensible. A public worker must still check request ids, magic numbers, lengths and who owns the object a request names.",
      ],
    },
    {
      kind: "code",
      heading: "Workers and message unions",
      intro: "A worker handles one message type, or a union of several written A|B. The compiler generates the loop that waits for each message. typeof and typeid tell the shapes apart.",
      lang: "e",
      title: "union.e (excerpt)",
      code: `type Ping(int seq) { validation { return seq; } }
type Pong(int seq, int echo) { validation { return seq; } }

@attributes in_words:1024
worker handler(Ping|Pong msg) {
  if (typeof(msg) == typeid(Ping)) {
    host_signal();
  }
}`,
      caption: "@attributes in_words:N sizes the worker's message queue. When two types in a union share a field name the compiler resolves it across all of them, so Elara OS protocol types give each field a distinct name.",
    },
    {
      kind: "code",
      heading: "Sending a copy: far_signal",
      intro: "far_signal sends a typed copy of a local value to a named worker of a named kernel. The worker name is resolved when the program loads, and a name that does not resolve fails closed.",
      lang: "e",
      title: "far_signal.e (excerpt)",
      code: `type Reading(int sensor, int value) { validation { return sensor; } }

worker sample(Reading r) {
  local Reading out;                              // the payload must be a local value
  out.sensor = r.sensor;
  out.value = r.value * 10;
  far_signal("guide.sensors", store, out);
  if (worker_exists("guide.sensors", store)) {    // probe an optional target
    int wid = resolve_worker("guide.sensors", store);
    far_signal("guide.sensors", wid, out);
  }
}`,
      caption: "Separately built programs, including your app and the Elara OS authorities, address each other's workers by number: the order in which the target kernel starts its workers. Each OS protocol header defines those numbers.",
    },
    {
      kind: "code",
      heading: "Handing a message on: next",
      intro: "next gives the message you are holding to another worker of the same kernel without copying it. Ownership moves with it. far_next does the same across kernels.",
      lang: "e",
      title: "next.e (excerpt)",
      code: `type Job(int v) { validation { return v; } }

worker first(Job j) {
  if (j.v > 0) {
    immediate next second;     // same message, no copy; immediate is a scheduling hint
  }
}

worker second(Job j) {
  host_signal();
}`,
    },
    {
      kind: "code",
      heading: "Asking and waiting: blocking signals",
      intro: "Most Elara OS requests are asynchronous: send, keep working, and match the reply when it arrives. When a worker genuinely needs an answer before it can continue, blocking_signal parks it until the receiver replies.",
      lang: "e",
      title: "blocking.e (excerpt)",
      code: `type Lookup(int key) { validation { return key; } }
type Answer(int key, int value) { validation { return key; } }

worker caller(Lookup q) {
  local Lookup req;
  req.key = q.key;
  blocking_signal("guide.blocking", lookup, req);   // parks until a reply
  int status = signal_reply_r0();
  int detail = signal_reply_r1();

  local Answer a;
  a.key = q.key;
  local_blocking_call(lookup_full, a);              // the reply is copied back into a
  int v = a.value;
}

worker lookup(Lookup q) {
  signal_reply(1, q.key * 2);                        // two integers back; no ACL entry needed
}

worker lookup_full(Answer a) {
  local Answer reply;
  reply.key = a.key;
  reply.value = 42;
  return_ghs(reply);                                 // a whole typed reply
}`,
    },
    {
      kind: "code",
      heading: "Routers",
      intro: "A router is a compile-time table from message type to the worker or function that handles it. dispatch sends a function target a call and a worker target a zero-copy hand-over. It creates nothing at run time.",
      lang: "e",
      title: "router.e (excerpt)",
      code: `type LoginInput(int user) { validation { return user; } }
type LogoutInput(int user) { validation { return user; } }

router input_router {
  LoginInput => handle_login,       // function: called with the message
  LogoutInput => logout_worker      // worker: handed the message, like next
}

worker route_input(LoginInput|LogoutInput event) {
  if (!dispatch(input_router, event)) {
    fault(4040, "unhandled input route", fault_resettable());
  }
}

function handle_login(LoginInput event) => int {
  return event.user;
}`,
      caption: "The usual Elara OS pattern is a public front-door worker that checks who sent the message and then dispatches to a private worker that owns the state. Check the sender in the front door: after dispatch the private worker sees its own process as the sender.",
    },
    {
      kind: "table",
      heading: "When a queue is full",
      intro: "Every worker's queue is bounded. By default a send into a full queue waits up to 200 ms and then faults the sender. A worker can choose another policy for its own sends with signal_full_policy (names in common/signals.em).",
      columns: ["Policy", "What happens"],
      rows: [
        ["signal_full_fault (default)", "Wait up to 200 ms, then fault the sender (resettable)."],
        ["signal_full_try", "Return at once; signal_last_queued() reports whether the message went in, so the worker can back off and retry."],
        ["signal_full_drop", "Drop the message and count it; signal_drop_count() reads the count."],
      ],
    },
    {
      kind: "code",
      heading: "Starting and stopping workers",
      intro: "The kernel block decides which workers run. Workers can be paused, retired, or closed to new messages while they finish the ones already queued.",
      lang: "e",
      title: "worker_pool.e (excerpt)",
      code: `kernel() {
  kernelId("guide.pool");
  start_worker(worker_a);          // runs until stopped
  start_worker(drain_me);
  stop_worker(worker_a);           // stays loaded, not scheduled
  start_worker(worker_a);
  retire_worker_ingress(drain_me); // refuse new messages, finish the queue, retire
}`,
      caption: "Inside a worker, retire_worker() removes it for good, which suits a worker that only does start-up work. retire_kernel(\"id\") unloads a whole kernel.",
    },
  ],
};

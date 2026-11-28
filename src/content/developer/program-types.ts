import type { DevPage } from "./types";

export const programTypes: DevPage = {
  slug: "program-types",
  group: "apps",
  nav: "Program types",
  title: "Kinds of Elara OS program",
  headline: "Four kinds of program, one model.",
  lede:
    "Elara OS runs four kinds of program you can write and install: commands, windowed apps, background services and Control Panel pages. They differ in who starts them and which messages they exchange. Underneath they are the same thing: a packed EPA executable whose workers talk to the OS in typed messages.",
  teaser: "Commands, GUI apps, services and Control Panel plugins compared, and what they share.",
  blocks: [
    {
      kind: "table",
      heading: "At a glance",
      columns: ["Kind", "Started by", "Receives first", "Ends"],
      rows: [
        ["Command", "Bash, the terminal or SSH", "CommandStartRequest", "After one CommandExitEvent and a ProcessTerminateRequest"],
        ["GUI app", "The shell, from the Start menu or by launch key", "ShellAppPaintRequest, then input and widget events", "When its main window closes"],
        ["Service", "The service manager, at boot or on service start", "ServiceStartRequest", "On ServiceStopRequest, after replying"],
        ["Control Panel plugin", "The Control Panel, when its page is selected", "ControlPanelPluginAttach", "With the Control Panel"],
      ],
    },
    {
      kind: "list",
      heading: "What every program shares",
      items: [
        "kernel() names the program with kernalId, starts its workers and loops on kernel_wait_signal(), calling system_dispatch().",
        "acl lists which kernels may send to which worker. Replies are deliveries too: the worker that sent a request needs an entry for the authority that will answer, unless it is open to \"*\".",
        "State that must outlast one message is static, inside the worker that owns it.",
        "Workers are numbered in the order they are declared. Once a worker's number has been registered with the OS, do not move it: declare workers you add later at the end of the file.",
        "Every program registers a fault handler. The templates use the standard default handler.",
        "Every message that is refused or ignored is reported with os_drop, never dropped silently.",
      ],
    },
    {
      kind: "code",
      heading: "The shared skeleton",
      intro: "Every template starts from this shape. The includes at the end add the default fault handler.",
      lang: "e",
      title: "skeleton",
      code: `#include "common/system.em"

kernel() {
  kernalId("org.example.hello.v0.1.x");
  start_worker(hello_ingress);
  start_worker(default_fault_handler);
  fault_handler_register(worker_id(default_fault_handler));
  int source_wid;
  while (source_wid = kernel_wait_signal()) {
    system_dispatch();
  }
}

acl {
  "elara.os.entry" -> default_fault_handler;
  "*" -> hello_ingress;
}

@attributes signal_mail_box_size:2048
worker hello_ingress(SomeRequest request) {
  // ...
}

#include "elara-os/epa/common/fault_protocol.em"
#define ELARA_DEFAULT_FAULT_HANDLER
#include "common/fault_handler.em"`,
      caption: "Kernel ids in the templates follow <package id>.v<major>.<minor>.x. Includes use the Elara OS include root, where elara-os/epa/… holds the OS protocol headers.",
    },
    {
      kind: "cards",
      heading: "Also on Elara",
      cards: [
        {
          title: "Dynamic libraries",
          status: "partial",
          body: "A kernel that other programs reach by name with far_signal, loaded by the process authority before the app that needs it, either once for the whole system or privately for one app. The image decoders work this way. Packaging your own library is not yet documented.",
        },
        {
          title: "Data-only packages",
          status: "working",
          body: "An .eos package can hold only files: fonts, themes, sample data. Its run.es copies them into its home.",
        },
        {
          title: "Elara Script",
          status: "working",
          body: "The language of run.es install scripts. It installs and registers programs; it is not a language for writing them. See Packaging.",
        },
      ],
    },
    {
      kind: "callout",
      title: "How these examples were checked",
      body: "Each Hello, world in this section was built and packed into an .eos package with the current Elara toolchain, and its install script was checked. They have not yet been run end to end on Elara OS for this guide.",
    },
  ],
};

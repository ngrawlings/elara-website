import type { DevPage } from "./types";

export const toolchain: DevPage = {
  slug: "toolchain",
  group: "start",
  nav: "Build and install",
  title: "Build, package and install",
  headline: "From source file to installed program.",
  lede:
    "An Elara program goes from E source to a signed executable, then into an .eos package with a small install script, and is installed with eos. You can do all of this on a development machine with the Elara tools, or inside Elara OS itself with its IDE and built-in compiler.",
  teaser: "The compilers, a project's layout, building, packaging with .eos, installing and seeing output.",
  blocks: [
    {
      kind: "layers",
      heading: "From source to installed program",
      layers: [
        { name: "E source (.e, .em)", detail: "Your program, its modules and the standard library." },
        { name: "e2epa", detail: "Compiles one .e file to EPA assembly. Useful on its own for checking a file." },
        { name: "e2epabin", detail: "Compiles and packs one or more kernels into a signed ELXPE executable, .epa.bin." },
        { name: "epa-builder", detail: "Builds every target of a project from its epa_config.json." },
        { name: ".eos package", detail: "The executable, its files and a run.es install script, in one compressed archive." },
        { name: "eos install", detail: "Checks the package, copies it into the app's own home, registers it and seals the home." },
      ],
    },
    {
      kind: "code",
      heading: "Create, build and package a project",
      intro: "On a development machine, elara_dev.py (in elara-os/tools) creates a project from a template, builds it and packs it. The kinds are gui, command, service, game2d, game3d and llm.",
      lang: "text",
      title: "development machine",
      code: `python3 tools/elara_dev.py new ~/hello --id org.example.hello --kind command
python3 tools/elara_dev.py build ~/hello    # compile; also generates forms, translations and runs the GUI lint
python3 tools/elara_dev.py pack  ~/hello    # build/org.example.hello-0.1.0.eos, signed with your developer identity
python3 tools/elara_dev.py all   ~/hello    # build and pack in one step`,
      caption: "build first rebuilds the shared reference image (common_kernels.bin) that programs are linked against. It must come from the same toolchain as the compiler, so do not reuse an old one. The first build takes a while.",
    },
    {
      kind: "code",
      intro: "Inside Elara OS, File › New Project in the IDE writes the same files to ~/Projects/<name>, and the developer layer installs a sample project at ~/Projects/hello. The compiler is part of the system.",
      lang: "text",
      title: "Elara OS terminal",
      code: `epa-builder --project ~/Projects/hello --e2epabin /usr/bin/e2epabin
sudo eos install ~/Projects/hello/build/org.example.hello-0.1.0.eos
hello                                   # run the installed command`,
    },
    {
      kind: "table",
      heading: "What a project contains",
      columns: ["File", "Purpose"],
      rows: [
        ["src/entry.e", "The program's source: its kernel, workers and access lists."],
        ["epa_config.json", "Build targets: the source file, the executable kind, install path, references and the package block (id, version, name, kernels, files)."],
        ["package/run.es", "The Elara Script that installs and uninstalls the program and registers it with the OS."],
        ["src/<name>.form.json", "GUI apps only: the window layout, compiled to <name>.form.em."],
        ["src/locales/*.json", "Optional translations. en.json is required and is compiled in as the fallback."],
      ],
    },
    {
      kind: "table",
      heading: "Executable kinds",
      intro: "executable.kind in epa_config.json tells the build and the OS what a target is.",
      columns: ["Kind", "Is", "Registered in run.es with"],
      rows: [
        ["command-line-executable", "A command run from Bash or SSH", "register command <name> <exe>"],
        ["user-space-app", "A windowed app", "register app <key> <exe>, and optionally register menu"],
        ["service-executable", "A long-running background service", "register service <name> <exe> [boot|manual] [user <account>]"],
        ["control-panel-plugin", "A page in the Control Panel", "register panel <id> \"<title>\" <exe>"],
        ["dynamic-library", "A kernel other programs send messages to", "a library package and requires lines (preview)"],
      ],
    },
    {
      kind: "text",
      heading: "Where programs live",
      paragraphs: [
        "Each installed package gets its own home, /elara/apps/<package id>/. The installer copies the files there and then seals the home: it belongs to the system and is read-only, so nothing, including the app itself, can change it later. Keep user data in the user's home and service data in /var/lib/<account>, never in the app's home.",
        "Registration adds a manifest and launch-index entries. The process authority refuses to launch anything without them, so a program that compiles but is never registered cannot be started.",
      ],
    },
    {
      kind: "code",
      heading: "Installing and managing packages",
      lang: "text",
      title: "Elara OS terminal",
      code: `sudo eos install hello.eos       # check, copy, register, seal
eos list                          # installed packages
eos info org.example.hello
eos verify org.example.hello      # check the sealed files
sudo eos uninstall org.example.hello
sudo eos run hello/run.es install # try a script in place while writing it`,
      caption: "eos exit codes: 0 ok, 1 error, 2 usage, 3 not root, 4 bundle invalid, 5 dependency missing, 6 script failed.",
    },
    {
      kind: "list",
      heading: "Seeing what your program does",
      items: [
        "Commands: output appears in the terminal or SSH session that ran them.",
        "Logs: exlog(\"loaded {} items\", count) writes to the system log. On a development machine running the VM, log lines appear in its output prefixed epa:, and faults as EPA-FAULT lines.",
        "Services: service status <name>, or read the status record the service publishes in shared memory.",
        "GUI apps: launch them from the Start menu once installed with a register menu line.",
        "Tests: the EPA unit runner runs a compiled program and checks the host signals it raises, which is how the language itself is tested.",
      ],
    },
    {
      kind: "cards",
      heading: "Editors and tools",
      cards: [
        { title: "Elara IDE", body: "Inside Elara OS: projects, the form designer and builds with the built-in compiler." },
        { title: "Visual Studio Code", body: "Syntax highlighting for .e and .em files from vscode-e-highlighter in the Elara repository." },
        { title: "Form designer", body: "Design GUI windows visually; the result is a .form.json file the build compiles." },
        { title: "GUI lint", body: "elara_gui_lint checks GUI projects for the common mistakes: packed text, worker order and missing access-list entries." },
      ],
    },
  ],
};

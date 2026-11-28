import type { DevPage } from "./types";

export const packaging: DevPage = {
  slug: "packaging",
  group: "apps",
  nav: "Packaging",
  title: "Packages and Elara Script",
  headline: "Shipping a program: .eos packages and run.es.",
  lede:
    "Programs are distributed as .eos packages. A package holds the executable, any files it needs and run.es, a short Elara Script that says how to install and uninstall it. Elara Script is deliberately small: it installs and registers programs and nothing else.",
  teaser: "The .eos format, the smallest package, and the Elara Script install language.",
  blocks: [
    {
      kind: "text",
      heading: "What is in a package",
      paragraphs: [
        "An .eos file is a gzip-compressed tar archive with run.es at the top, the files it installs, and an optional deps/ folder for private dependencies. Only plain files and folders are allowed, with no .. in any path.",
        "elara_dev.py pack builds it from the package block of epa_config.json and signs it with your developer identity. The bundle id and version in run.es must match that block, or pack refuses.",
      ],
    },
    {
      kind: "code",
      heading: "The smallest package",
      intro: "A package does not need a program at all. This one installs a single text file.",
      lang: "text",
      title: "examples/eos/hello",
      code: `hello/
  run.es
  share/hello.txt

# run.es
bundle  org.elara.hello
name    "Hello"
version 1.0.0
kind    app
elara   ">=0.1.0 <1.0.0"

on install
  copy "share" "$APP_HOME/share"
  if file "$APP_HOME/share/hello.txt"
    echo "Hello $APP_VERSION installed in $APP_HOME"
  else
    fail "share/hello.txt was not copied"
  end
end

on uninstall
  echo "Goodbye from $APP_NAME"
end`,
    },
    {
      kind: "code",
      lang: "text",
      title: "pack, check, install",
      code: `python3 tools/eos_pack.py examples/eos/hello hello.eos
python3 tools/eos_pack.py --check hello.eos
sudo eos install hello.eos
cat /elara/apps/org.elara.hello/share/hello.txt
sudo eos uninstall org.elara.hello`,
    },
    {
      kind: "table",
      heading: "Elara Script: the header",
      columns: ["Line", "Meaning"],
      rows: [
        ["bundle <id>", "The package id, e.g. org.example.hello. It names the app's home, /elara/apps/<id>/."],
        ["name \"<name>\"", "The display name."],
        ["version <x.y.z>", "The package version."],
        ["kind app | command | service | library", "What the package mainly provides."],
        ["elara \"<range>\"", "Which Elara OS versions it supports, e.g. \">=0.1.0 <1.0.0\"."],
        ["requires <id> \"<range>\"", "A package it depends on."],
      ],
    },
    {
      kind: "table",
      heading: "Elara Script: statements",
      intro: "Statements live in on install … end and on uninstall … end blocks. Variables such as $APP_HOME, $APP_NAME and $APP_VERSION are provided; an undefined variable is an error.",
      columns: ["Statement", "Does"],
      rows: [
        ["copy \"<from>\" \"<to>\"", "Copy a file or folder from the package into the home."],
        ["mkdir, remove, chmod", "Manage folders and files inside the home."],
        ["set, echo, fail", "Set a variable, print a line, stop with an error."],
        ["register app | command | service | panel | menu | user …", "Register the program with the OS (see each Hello, world)."],
        ["unregister …", "Undo a registration made by this package."],
        ["if <condition> … else … end", "Conditions: exists, file, dir, equals, version and not."],
      ],
      note: "All writes are confined to $APP_HOME; anything else is refused. After installing, eos seals the home: it becomes read-only and owned by the system, so an app must keep its own data elsewhere. There are no loops, functions or arithmetic; those words are reserved for later versions.",
    },
    {
      kind: "list",
      heading: "Common mistakes",
      items: [
        "A bundle id or version in run.es that differs from epa_config.json.",
        "Registering an executable that is still in the package rather than copied into $APP_HOME.",
        "Writing settings or caches into the app's home. It is sealed after installation.",
        "Launch keys and menu keys are 1–16 bytes of letters, digits, - and _: no dots.",
        "Testing a script by reinstalling every time. sudo eos run <dir>/run.es install runs it in place and only reports register lines.",
      ],
    },
  ],
};

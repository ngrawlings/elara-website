import type { DevPage } from "../types";

export const toolchain: DevPage = {
  slug: "toolchain",
  group: "start",
  nav: "Bauen und installieren",
  title: "Bauen, paketieren und installieren",
  headline: "Von der Quelldatei zum installierten Programm.",
  lede:
    "Ein Elara-Programm wird aus E-Quellcode zu einer signierten ausführbaren Datei, dann mit einem kleinen Installationsskript zu einem .eos-Paket und mit eos installiert. Das alles kannst du auf einem Entwicklungsrechner mit den Elara-Werkzeugen erledigen oder direkt in Elara OS mit seiner IDE und dem eingebauten Compiler.",
  teaser: "Die Compiler, der Aufbau eines Projekts, Bauen, Paketieren mit .eos, Installieren und Ausgaben sehen.",
  blocks: [
    {
      kind: "layers",
      heading: "Vom Quellcode zum installierten Programm",
      layers: [
        { name: "E-Quellcode (.e, .em)", detail: "Dein Programm, seine Module und die Standardbibliothek." },
        { name: "e2epa", detail: "Kompiliert eine .e-Datei zu EPA-Assembler. Für sich allein nützlich, um eine Datei zu prüfen." },
        { name: "e2epabin", detail: "Kompiliert einen oder mehrere Kernels und packt sie in eine signierte ausführbare ELXPE-Datei, .epa.bin." },
        { name: "epa-builder", detail: "Baut jedes Ziel eines Projekts aus seiner epa_config.json." },
        { name: ".eos-Paket", detail: "Die ausführbare Datei, ihre Dateien und ein run.es-Installationsskript in einem komprimierten Archiv." },
        { name: "eos install", detail: "Prüft das Paket, kopiert es in das eigene Home-Verzeichnis der App, registriert es und versiegelt das Home-Verzeichnis." },
      ],
    },
    {
      kind: "code",
      heading: "Ein Projekt anlegen, bauen und paketieren",
      intro: "Auf einem Entwicklungsrechner legt elara_dev.py (in elara-os/tools) ein Projekt aus einer Vorlage an, baut es und packt es. Die Arten sind gui, command, service, game2d, game3d und llm.",
      lang: "text",
      title: "Entwicklungsrechner",
      code: `python3 tools/elara_dev.py new ~/hello --id org.example.hello --kind command
python3 tools/elara_dev.py build ~/hello    # compile; also generates forms, translations and runs the GUI lint
python3 tools/elara_dev.py pack  ~/hello    # build/org.example.hello-0.1.0.eos, signed with your developer identity
python3 tools/elara_dev.py all   ~/hello    # build and pack in one step`,
      caption: "build baut zuerst das gemeinsame Referenz-Image (common_kernels.bin) neu, gegen das Programme gelinkt werden. Es muss aus derselben Toolchain stammen wie der Compiler, verwende also kein altes wieder. Der erste Build dauert eine Weile.",
    },
    {
      kind: "code",
      intro: "In Elara OS schreibt File › New Project in der IDE dieselben Dateien nach ~/Projects/<name>, und die Entwicklerschicht installiert ein Beispielprojekt unter ~/Projects/hello. Der Compiler ist Teil des Systems.",
      lang: "text",
      title: "Elara-OS-Terminal",
      code: `epa-builder --project ~/Projects/hello --e2epabin /usr/bin/e2epabin
sudo eos install ~/Projects/hello/build/org.example.hello-0.1.0.eos
hello                                   # run the installed command`,
    },
    {
      kind: "table",
      heading: "Was ein Projekt enthält",
      columns: ["Datei", "Zweck"],
      rows: [
        ["src/entry.e", "Der Quellcode des Programms: sein Kernel, seine Worker und Zugriffslisten."],
        ["epa_config.json", "Build-Ziele: die Quelldatei, die Art der ausführbaren Datei, der Installationspfad, Referenzen und der package-Block (id, version, name, kernels, files)."],
        ["package/run.es", "Das Elara Script, das das Programm installiert und deinstalliert und beim Betriebssystem registriert."],
        ["src/<name>.form.json", "Nur GUI-Apps: das Fensterlayout, kompiliert zu <name>.form.em."],
        ["src/locales/*.json", "Optionale Übersetzungen. en.json ist Pflicht und wird als Rückfall einkompiliert."],
      ],
    },
    {
      kind: "table",
      heading: "Arten ausführbarer Dateien",
      intro: "executable.kind in epa_config.json sagt dem Build und dem Betriebssystem, was ein Ziel ist.",
      columns: ["Art", "Ist", "In run.es registriert mit"],
      rows: [
        ["command-line-executable", "Ein Befehl, der aus Bash oder SSH ausgeführt wird", "register command <name> <exe>"],
        ["user-space-app", "Eine App mit Fenster", "register app <key> <exe>, optional register menu"],
        ["service-executable", "Ein lang laufender Hintergrunddienst", "register service <name> <exe> [boot|manual] [user <account>]"],
        ["control-panel-plugin", "Eine Seite im Control Panel", "register panel <id> \"<title>\" <exe>"],
        ["dynamic-library", "Ein Kernel, an den andere Programme Nachrichten senden", "ein Bibliothekspaket und requires-Zeilen (Vorschau)"],
      ],
    },
    {
      kind: "text",
      heading: "Wo Programme liegen",
      paragraphs: [
        "Jedes installierte Paket erhält sein eigenes Home-Verzeichnis, /elara/apps/<package id>/. Der Installer kopiert die Dateien dorthin und versiegelt dann das Home-Verzeichnis: Es gehört dem System und ist schreibgeschützt, sodass nichts, auch nicht die App selbst, es später ändern kann. Bewahre Benutzerdaten im Home-Verzeichnis des Benutzers und Dienstdaten in /var/lib/<account> auf, niemals im Home-Verzeichnis der App.",
        "Die Registrierung fügt ein Manifest und Einträge im Startindex hinzu. Die Prozessbefugnis weigert sich, etwas ohne sie zu starten, daher kann ein Programm, das kompiliert, aber nie registriert wird, nicht gestartet werden.",
      ],
    },
    {
      kind: "code",
      heading: "Pakete installieren und verwalten",
      lang: "text",
      title: "Elara-OS-Terminal",
      code: `sudo eos install hello.eos       # check, copy, register, seal
eos list                          # installed packages
eos info org.example.hello
eos verify org.example.hello      # check the sealed files
sudo eos uninstall org.example.hello
sudo eos run hello/run.es install # try a script in place while writing it`,
      caption: "Exit-Codes von eos: 0 ok, 1 Fehler, 2 Aufruf, 3 nicht root, 4 Bundle ungültig, 5 Abhängigkeit fehlt, 6 Skript fehlgeschlagen.",
    },
    {
      kind: "list",
      heading: "Sehen, was dein Programm tut",
      items: [
        "Befehle: Die Ausgabe erscheint im Terminal oder in der SSH-Sitzung, die sie ausgeführt hat.",
        "Logs: exlog(\"loaded {} items\", count) schreibt ins Systemlog. Auf einem Entwicklungsrechner, der die VM ausführt, erscheinen Logzeilen in ihrer Ausgabe mit dem Präfix epa:, und Fehler als EPA-FAULT-Zeilen.",
        "Dienste: service status <name>, oder lies den Statusdatensatz, den der Dienst im geteilten Speicher veröffentlicht.",
        "GUI-Apps: Starte sie über das Start-Menü, sobald sie mit einer register menu-Zeile installiert sind.",
        "Tests: Der EPA-Unit-Runner führt ein kompiliertes Programm aus und prüft die Host-Signale, die es auslöst; so wird die Sprache selbst getestet.",
      ],
    },
    {
      kind: "cards",
      heading: "Editoren und Werkzeuge",
      cards: [
        { title: "Elara IDE", body: "In Elara OS: Projekte, der Formulardesigner und Builds mit dem eingebauten Compiler." },
        { title: "Visual Studio Code", body: "Syntaxhervorhebung für .e- und .em-Dateien durch vscode-e-highlighter im Elara-Repository." },
        { title: "Formulardesigner", body: "Gestalte GUI-Fenster visuell; das Ergebnis ist eine .form.json-Datei, die der Build kompiliert." },
        { title: "GUI-Lint", body: "elara_gui_lint prüft GUI-Projekte auf die häufigen Fehler: gepackter Text, Reihenfolge der Worker und fehlende Einträge in der Zugriffsliste." },
      ],
    },
  ],
};

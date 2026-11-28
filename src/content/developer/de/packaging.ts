import type { DevPage } from "../types";

export const packaging: DevPage = {
  slug: "packaging",
  group: "apps",
  nav: "Pakete",
  title: "Pakete und Elara Script",
  headline: "Ein Programm ausliefern: .eos-Pakete und run.es.",
  lede:
    "Programme werden als .eos-Pakete verteilt. Ein Paket enthält die ausführbare Datei, alle Dateien, die sie braucht, und run.es, ein kurzes Elara Script, das festlegt, wie es installiert und deinstalliert wird. Elara Script ist bewusst klein gehalten: Es installiert und registriert Programme und sonst nichts.",
  teaser: "Das .eos-Format, das kleinste Paket und die Installationssprache Elara Script.",
  blocks: [
    {
      kind: "text",
      heading: "Was in einem Paket steckt",
      paragraphs: [
        "Eine .eos-Datei ist ein gzip-komprimiertes tar-Archiv mit run.es auf oberster Ebene, den Dateien, die es installiert, und einem optionalen Ordner deps/ für private Abhängigkeiten. Erlaubt sind nur gewöhnliche Dateien und Ordner, und kein Pfad darf .. enthalten.",
        "elara_dev.py pack baut es aus dem package-Block von epa_config.json und signiert es mit deiner Entwickleridentität. Bundle-ID und Version in run.es müssen mit diesem Block übereinstimmen, sonst verweigert pack den Dienst.",
      ],
    },
    {
      kind: "code",
      heading: "Das kleinste Paket",
      intro: "Ein Paket braucht überhaupt kein Programm. Dieses hier installiert eine einzige Textdatei.",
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
      title: "packen, prüfen, installieren",
      code: `python3 tools/eos_pack.py examples/eos/hello hello.eos
python3 tools/eos_pack.py --check hello.eos
sudo eos install hello.eos
cat /elara/apps/org.elara.hello/share/hello.txt
sudo eos uninstall org.elara.hello`,
    },
    {
      kind: "table",
      heading: "Elara Script: der Kopf",
      columns: ["Zeile", "Bedeutung"],
      rows: [
        ["bundle <id>", "Die Paket-ID, z. B. org.example.hello. Sie benennt das Home-Verzeichnis der App, /elara/apps/<id>/."],
        ["name \"<name>\"", "Der Anzeigename."],
        ["version <x.y.z>", "Die Paketversion."],
        ["kind app | command | service | library", "Was das Paket hauptsächlich bereitstellt."],
        ["elara \"<range>\"", "Welche Versionen von Elara OS es unterstützt, z. B. \">=0.1.0 <1.0.0\"."],
        ["requires <id> \"<range>\"", "Ein Paket, von dem es abhängt."],
      ],
    },
    {
      kind: "table",
      heading: "Elara Script: Anweisungen",
      intro: "Anweisungen stehen in Blöcken on install … end und on uninstall … end. Variablen wie $APP_HOME, $APP_NAME und $APP_VERSION werden bereitgestellt; eine nicht definierte Variable ist ein Fehler.",
      columns: ["Anweisung", "Wirkung"],
      rows: [
        ["copy \"<from>\" \"<to>\"", "Kopiert eine Datei oder einen Ordner aus dem Paket ins Home-Verzeichnis."],
        ["mkdir, remove, chmod", "Verwalten Ordner und Dateien innerhalb des Home-Verzeichnisses."],
        ["set, echo, fail", "Setzt eine Variable, gibt eine Zeile aus, bricht mit einem Fehler ab."],
        ["register app | command | service | panel | menu | user …", "Registriert das Programm beim Betriebssystem (siehe die einzelnen „Hallo, Welt“-Seiten)."],
        ["unregister …", "Macht eine Registrierung dieses Pakets rückgängig."],
        ["if <condition> … else … end", "Bedingungen: exists, file, dir, equals, version und not."],
      ],
      note: "Alle Schreibvorgänge sind auf $APP_HOME beschränkt; alles andere wird abgewiesen. Nach der Installation versiegelt eos das Home-Verzeichnis: Es wird schreibgeschützt und gehört dem System, daher muss eine App ihre eigenen Daten anderswo ablegen. Es gibt keine Schleifen, Funktionen oder Arithmetik; diese Wörter sind für spätere Versionen reserviert.",
    },
    {
      kind: "list",
      heading: "Häufige Fehler",
      items: [
        "Eine Bundle-ID oder Version in run.es, die von epa_config.json abweicht.",
        "Eine ausführbare Datei registrieren, die noch im Paket liegt, statt sie nach $APP_HOME zu kopieren.",
        "Einstellungen oder Caches ins Home-Verzeichnis der App schreiben. Es wird nach der Installation versiegelt.",
        "Startschlüssel und Menüschlüssel bestehen aus 1–16 Bytes aus Buchstaben, Ziffern, - und _: keine Punkte.",
        "Ein Skript testen, indem man jedes Mal neu installiert. sudo eos run <dir>/run.es install führt es an Ort und Stelle aus und meldet register-Zeilen nur.",
      ],
    },
  ],
};

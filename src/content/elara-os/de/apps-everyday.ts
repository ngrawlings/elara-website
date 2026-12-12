import type { App } from "../types";

/** Alltags- und Demo-Apps. Quelle: elara-os epa/app, abgeglichen mit master 36742b3a8 (12. Dezember 2026). */
export const everydayApps: App[] = [
  {
    slug: "file-manager",
    name: "Files",
    category: "Everyday",
    tagline: "Ein zweispaltiger Dateibrowser auf Basis des echten Elara-Dateisystems.",
    summary:
      "Links ein Ordnerbaum, rechts der Inhalt des aktuellen Ordners. Er liest echte Verzeichnislisten und kann Ordner anlegen sowie Dateien umbenennen, löschen, ausschneiden, kopieren und einfügen – in Listen- oder Symbolraster-Ansicht.",
    launch: "Start › Files (All Apps oder Accessories)",
    distribution: "bundled",
    features: [
      "Verknüpfungen im Baum für Documents, Downloads, Pictures und Root",
      "Listen- und Rasteransicht mit einem Umschalter in der Werkzeugleiste",
      "Back, Forward, Up und Refresh mit je acht Schritten Verlauf in jede Richtung",
      "Menüs File, Edit, View und Go: New Folder, Rename, Delete, Cut, Copy, Paste, Hidden Files, Home",
      "Mehrfachauswahl von Dateien, ein Bestätigungsdialog beim Löschen und ein verschiebbarer Trenner zwischen den Spalten",
      "Statuszeile: Loading, Ready, Empty folder oder die Anzahl der Einträge",
    ],
    status: "working",
    statusNote: "Ein funktionierender Browser mit benannten Lücken: Dateien lassen sich daraus noch nicht öffnen, und von einem Ordner werden nur die ersten 15 Einträge aufgelistet.",
    tasks: [
      {
        title: "Zu einem Ordner navigieren",
        steps: [
          "Start › Files.",
          "Klicke im linken Baum auf Documents, Downloads, Pictures oder Root.",
          "Klicke rechts auf die Zeile eines Ordners, um ihn zu öffnen. Klicke auf die Zeile „..“, die Schaltfläche Up oder Go › Up, um zum übergeordneten Ordner zu wechseln.",
          "Mit Go › Back, Go › Forward und Go › Home bewegst du dich durch den Verlauf.",
        ],
      },
      {
        title: "Einen neuen Ordner anlegen",
        steps: [
          "Navigiere dorthin, wo der Ordner liegen soll.",
          "Wähle File › New Folder. Ein Dialog „New Folder“ öffnet sich mit einem vorausgefüllten Namen.",
          "Bearbeite den Namen und drücke Enter oder klicke auf OK. Escape oder Cancel bricht ab.",
        ],
      },
      {
        title: "Eine Datei umbenennen",
        steps: ["Klicke einmal auf die Datei, um sie auszuwählen.", "Wähle File › Rename, bearbeite den Namen und drücke Enter oder klicke auf OK."],
        note: "Nur Dateien lassen sich umbenennen, keine Ordner.",
      },
      {
        title: "Dateien löschen",
        steps: [
          "Klicke auf eine oder mehrere Dateien, um sie auszuwählen (erneut klicken hebt die Auswahl auf).",
          "Wähle File › Delete und beantworte „Delete items?“ mit Yes.",
        ],
      },
      {
        title: "Dateien kopieren oder verschieben",
        steps: [
          "Wähle Dateien aus, dann Edit › Copy (oder Edit › Cut).",
          "Navigiere zum Zielordner.",
          "Wähle Edit › Paste.",
        ],
      },
      { title: "Versteckte Dateien anzeigen", steps: ["Wähle View › Hidden Files. Erneutes Wählen blendet sie wieder aus."] },
    ],
    limits: [
      "Ein Klick auf eine Datei wählt sie nur aus; „Öffnen mit“ gibt es noch nicht.",
      "Pro Ordner werden nur 15 Einträge aufgelistet, und Namen werden auf 16 Bytes gekürzt angezeigt. Eine Datei mit längerem Namen kann hier nicht umbenannt, gelöscht, kopiert oder verschoben werden.",
      "Beim Kopieren werden nur die ersten 4096 Bytes einer Datei dupliziert.",
      "Keine Suche, kein Drag-and-drop, kein Papierkorb und keine Tastenkürzel für die Menüs.",
      "Ordner können nicht zum Umbenennen, Löschen, Ausschneiden oder Kopieren ausgewählt werden.",
    ],
  },
  {
    slug: "text-editor",
    name: "Text Editor",
    category: "Everyday",
    tagline: "Ein Texteditor mit Reitern, der echte Dateien öffnet und speichert.",
    summary:
      "Bearbeite bis zu acht Dokumente gleichzeitig, mit Auswahl, Zwischenablage und UTF-8-Text. Open und Save As nutzen eine Pfadleiste, und die üblichen Tastenkürzel funktionieren alle.",
    launch: "Start › Text Editor (All Apps oder Accessories)",
    distribution: "bundled",
    features: [
      "Bis zu acht Reiter, jeder mit dem Dateinamen (oder „Untitled N“) und „*“, wenn ungespeichert",
      "Menüs File und Edit sowie die Schaltflächen New, Open und Save in der Werkzeugleiste",
      "Pfadleiste für Open und Save As, die absolute, ~/- und relativ zum Home-Verzeichnis angegebene Pfade akzeptiert",
      "Auswahl mit Shift+Bewegung oder der Maus; Home/End und Ctrl+Home/End",
      "Ctrl+S, Ctrl+O, Ctrl+N, Ctrl+W, Ctrl+A, Ctrl+C, Ctrl+X und Ctrl+V",
      "Lange Zeilen werden an der Fensterbreite umbrochen; die Zwischenablage wird mit anderen Apps geteilt",
    ],
    status: "working",
    statusNote: "Das reine Bearbeiten ist solide. Rückgängig, Suchen/Ersetzen und Syntaxhervorhebung gibt es noch nicht.",
    tasks: [
      {
        title: "Eine Datei öffnen",
        steps: [
          "Drücke Ctrl+O, klicke auf Open oder wähle File › Open.",
          "Eine Pfadleiste erscheint, vorausgefüllt mit „~/Documents/“. Tippe den Rest des Pfads oder ersetze ihn durch einen absoluten Pfad.",
          "Drücke Enter. Die Datei öffnet sich in einem neuen Reiter, oder es wird zu dem Reiter gewechselt, in dem sie schon offen ist.",
        ],
      },
      {
        title: "Ein neues Dokument erstellen und speichern",
        steps: [
          "Drücke Ctrl+N (File › New) für einen neuen Reiter „Untitled N“ und schreibe los.",
          "Drücke Ctrl+S. Da das Dokument noch keinen Namen hat, öffnet sich die Pfadleiste mit „Save as:“.",
          "Gib einen Pfad wie ~/Documents/notes.txt ein und drücke Enter. Der Status zeigt Saving, dann Saved.",
        ],
      },
      {
        title: "Eine Kopie unter neuem Namen speichern",
        steps: ["Wähle File › Save As.", "Bearbeite den angezeigten Pfad und drücke Enter."],
      },
      {
        title: "Einen Reiter mit ungespeicherten Änderungen schließen",
        steps: [
          "Drücke Ctrl+W, wähle File › Close Tab oder klicke auf die Schließen-Schaltfläche des Reiters.",
          "Die Statusleiste zeigt „Unsaved: close again to discard“. Wiederhole den Schritt, um zu verwerfen, oder speichere vorher.",
        ],
      },
      {
        title: "Text kopieren und einfügen",
        steps: [
          "Wähle Text mit Shift+Pfeiltasten oder der Maus aus, oder drücke Ctrl+A.",
          "Drücke Ctrl+C (Edit › Copy), dann Ctrl+V (Edit › Paste).",
        ],
      },
    ],
    limits: [
      "Jeder Reiter fasst bis zu 16 KiB; eine größere Datei wird schreibgeschützt geöffnet („Too large to edit“).",
      "Die Pfadleiste akzeptiert nur druckbare ASCII-Zeichen, bis zu 120 Bytes.",
      "Kein Rückgängig, kein Suchen/Ersetzen und keine Zeilennummern.",
    ],
  },
  {
    slug: "terminal",
    name: "Terminal",
    category: "Everyday",
    tagline: "Ein VT100/ANSI-Terminal, in dem Elaras interaktive Shell läuft.",
    summary:
      "Ein Zeichenraster-Fenster, das Elaras eigene Shell ausführt, Standard-Escape-Sequenzen interpretiert (damit funktionieren Farben und Vollbildprogramme) und Auswahl mit der Maus sowie Kopieren/Einfügen unterstützt.",
    launch: "Start › Terminal (All Apps oder Accessories)",
    distribution: "bundled",
    features: [
      "Führt die interaktive Shell „bash“ aus und sendet Tastenanschläge als UTF-8",
      "VT100/ANSI-Interpreter: Cursorbewegung, Löschen, Scrollbereiche, alternativer Bildschirm",
      "SGR-Farben in Grund-, Hell- und 256-Farben-Varianten; fett, unterstrichen und invertiert",
      "Breite Zeichen und kombinierende Zeichen",
      "Auswahl mit der Maus; Rechtsklick-Menü mit Copy und Paste; Ctrl+Shift+C und Ctrl+Shift+V",
      "Das Raster passt sich der Fenstergröße an",
    ],
    status: "working",
    statusNote: "Die Shell ist Elaras eigene, nicht GNU bash. Scrollback, Reiter oder geteilte Bereiche sind im Quellcode nicht beschrieben.",
    tasks: [
      {
        title: "Ein Terminal öffnen",
        steps: ["Start › Terminal.", "Gib Befehle an der Eingabeaufforderung ein und drücke Enter."],
      },
      {
        title: "Text aus dem Terminal kopieren",
        steps: ["Ziehe mit der Maus über den Text, um ihn auszuwählen.", "Drücke Ctrl+Shift+C oder klicke mit der rechten Maustaste und wähle „Copy“."],
      },
      { title: "In das Terminal einfügen", steps: ["Drücke Ctrl+Shift+V oder klicke mit der rechten Maustaste in das Fenster und wähle „Paste“."] },
    ],
    limits: [
      "Kein Scrollback-Puffer, keine Reiter, keine geteilten Bereiche und keine Schrifteinstellungen.",
      "Beim Einfügen werden höchstens 256 Bytes der Zwischenablage auf einmal gesendet.",
      "Wenn die Shell nicht starten kann, zeigt das Fenster „bash launch failed“.",
    ],
  },
  {
    slug: "browser",
    name: "Browser",
    category: "Internet",
    tagline: "Ein in E geschriebener Webbrowser mit eigenen HTML-, CSS- und JavaScript-Engines.",
    summary:
      "Lädt http- und https-Seiten über Elaras eigenen TCP-, DNS- und TLS-Stack, führt Seitenskripte aus und zeichnet die Seite ins Fenster. Er hat Reiter, kann den gesamten Verkehr über Tor leiten und in einer Remote-Sitzung Video und Audio abspielen.",
    launch: "Start › Internet › Browser",
    distribution: "bundled",
    features: [
      "Bis zu acht Reiter, eine Adressleiste, eine Go-Schaltfläche und ein Umschalter für die Route direkt/Tor",
      "HTML-Parsing und die CSS-Kaskade: @media, calc(), Container-Query-Einheiten, moderne Farbfunktionen, :has(), Tabellen, mehrspaltiges Layout und Sticky-Positionierung",
      "Visuelle Effekte: Verläufe, Schatten, 2D- und 3D-Transformationen, CSS-Übergänge und -Animationen, Filter (Unschärfe, drop-shadow, Farbfilter), clip-path-Formen, Verlaufsmasken, Mischmodi und Rahmenbilder",
      "Text: Rechts-nach-links- und arabischer Text, vertikale Schreibmodi, Emoji, Silbentrennung, ausgeglichener Zeilenumbruch und Textdekorationen, gezeichnet wie in Chromium",
      "Helle und dunkle Farbschemata, nativ wirkende Formularelemente, Fortschrittsbalken und Messanzeigen",
      "Webfonts (TrueType, WOFF, WOFF2); PNG-, JPEG-, GIF-, BMP- und SVG-Bilder; Inline-SVG und 2D-Zeichnen auf <canvas>",
      "Seiten-JavaScript über die EJS-Engine: klassische und Modul-Skripte, fetch und XMLHttpRequest (Text oder binär), Timer, Ereignisse und Formularübermittlung",
      "<video> und <audio> in einer Remote-Sitzung: Der Browser holt die Medien und streamt sie an den Remote-Desktop-Client, der sie dekodiert und abspielt; Seiten steuern sie mit play(), pause(), Medienereignissen und MediaSource",
      "HTTPS über Elaras eigenen TLS-Client, der TLS 1.3 anbietet und auf TLS 1.2 zurückfällt",
      ".onion-Adressen über Tor, mit Namensauflösung durch Tor",
      "Ladephasen als gewöhnliche Seiten angezeigt: Resolving, Loading, Securing, Receiving",
    ],
    status: "partial",
    statusNote:
      "In aktiver Entwicklung und an Chromium gemessen. Videowiedergabe in einer Remote-Sitzung lief am 12. Dezember 2026 zum ersten Mal von Anfang bis Ende. Noch nicht vorhanden: Cookies, CORS, Textauswahl, <select>-Popups, Formularvalidierung, Datei-Uploads und window.open.",
    tasks: [
      {
        title: "Eine Webseite öffnen",
        steps: [
          "Start › Internet › Browser.",
          "Klicke in die Adressleiste und gib eine Adresse wie example.com ein (das Präfix http:// oder https:// ist optional).",
          "Drücke Enter oder klicke auf „Go“.",
        ],
      },
      {
        title: "Reiter öffnen und wechseln",
        steps: [
          "Drücke Ctrl+T oder klicke auf „+“. Die Adressleiste erhält den Fokus.",
          "Gib eine Adresse ein und drücke Enter.",
          "Wechsle mit Ctrl+Tab oder Ctrl+Shift+Tab oder klicke auf die Beschriftung eines Reiters. Schließe ihn mit Ctrl+W oder seiner Schließen-Schaltfläche.",
        ],
      },
      {
        title: "Einen Link in einem Hintergrund-Reiter öffnen",
        steps: ["Klicke mit Ctrl (oder mit der mittleren Maustaste) auf den Link.", "Wähle den neuen Reiter mit Ctrl+Tab aus; er lädt, sobald er ausgewählt ist."],
      },
      {
        title: "Das Surfen über Tor leiten",
        steps: [
          "Stelle sicher, dass die Tor-App installiert ist und läuft.",
          "Klicke auf die Routen-Schaltfläche mit der Anzeige „direct“, damit sie auf Tor umschaltet.",
          "Lade eine Seite. Die Einstellung gilt ab dem nächsten Seitenaufruf und bis zur Abmeldung.",
        ],
      },
      {
        title: "Auf einer Seite scrollen",
        steps: ["Nutze das Mausrad, Page Up/Page Down oder die Pfeiltasten Up/Down, oder ziehe die Bildlaufleiste."],
      },
      {
        title: "Ein Video abspielen",
        steps: [
          "Verbinde dich mit dem Remote-Desktop-Client mit Elara.",
          "Öffne eine Seite mit einem <video>- oder <audio>-Element.",
          "Klicke auf das Video, um es abzuspielen oder anzuhalten. Ein stummgeschaltetes Autoplay-Video startet von selbst, sobald die Seite bereit ist.",
        ],
        note: "Auf dem eigenen Bildschirm des Rechners bleibt die Videofläche grau und meldet, dass Video dort nicht unterstützt wird. Außerdem kann ein Administrator Videostreams für eine Installation abschalten.",
      },
    ],
    limits: [
      "Noch keine Vor-/Zurück-Schaltflächen, Lesezeichen, Verlaufsliste, Downloads oder Suche auf der Seite.",
      "Der HTTP-Antwortpuffer ist auf 2 MiB begrenzt, daher wird eine längere Seite abgeschnitten.",
      "Video und Audio laufen nur in einer Remote-Sitzung, mit höchstens zwei Videostreams gleichzeitig.",
      "Ein Reiter im Hintergrund läuft nicht weiter: Seine Seite wird neu geladen, wenn du ihn auswählst.",
      "Wie das Zertifikatsvertrauen dem Benutzer angezeigt wird, ist noch nicht bestätigt.",
      "Pixelgenaue Übereinstimmung mit Chromium ist nicht zu erwarten: Schriften, Betriebssystem und CPU unterscheiden sich.",
    ],
  },
  {
    slug: "calendar",
    name: "Calendar",
    category: "Everyday",
    tagline: "Ein Monatskalender mit Terminen, Tagebuchnotizen und Farbmarkierungen.",
    summary:
      "Die Einträge werden pro Benutzer von der Sitzungs-Shell gespeichert, daher zeigt das Uhr-Popup der Taskleiste dieselben Daten. Wähle einen Tag, um seine Einträge zu sehen und zu bearbeiten, und färbe ganze Tage, Wochen oder Monate mit benannten Markierungen ein.",
    launch: "Start › Calendar oder die Uhr in der Taskleiste",
    distribution: "bundled",
    features: [
      "Monatsraster mit den Schaltflächen für vorherigen und nächsten Monat sowie Today",
      "Termine mit Beginn- und Endzeit sowie Tagebuchnotizen",
      "Bis zu 16 benannte Farbmarkierungen für einen Tag, eine Woche oder einen Monat",
      "Bis zu 256 Einträge pro Benutzer, gespeichert von der Sitzungs-Shell",
      "Öffnet sich aus dem Uhr-Popup der Taskleiste beim ausgewählten Tag",
    ],
    status: "working",
    statusNote: "Noch keine Erinnerungen, wiederkehrenden Termine, kein Import/Export und keine mehreren Kalender.",
    tasks: [
      {
        title: "Zu heute springen",
        steps: ["Start › Calendar, dann auf „Today“ klicken. Oder klicke auf die Uhr in der Taskleiste und drücke „Open Calendar“."],
      },
      {
        title: "Einen Termin hinzufügen",
        steps: [
          "Klicke im Monatsraster auf den Tag.",
          "Klicke auf „New“ und wähle im Typ-Dropdown „Appointment“.",
          "Gib Beginn- und Endzeit als HH:MM ein (zum Beispiel 09:00 und 10:00) und schreibe den Text in das Textfeld.",
          "Klicke auf „Save“. Der Eintrag erscheint in der Tagesliste.",
        ],
      },
      {
        title: "Eine Tagebuchnotiz hinzufügen",
        steps: ["Wähle den Tag aus und im Typ-Dropdown „Diary note“.", "Schreibe den Text und klicke auf „Save“."],
      },
      {
        title: "Einen Eintrag bearbeiten oder löschen",
        steps: ["Klicke in der Tagesliste auf den Eintrag.", "Ändere ihn und klicke auf „Save“, oder klicke auf „Delete“."],
      },
      {
        title: "Einen Tag, eine Woche oder einen Monat einfärben",
        steps: [
          "Gib unter „Colour tags“ einen Namen in „Tag name“ ein, wähle eine Farbe und klicke auf „Save tag“.",
          "Wähle die Markierung im ersten Dropdown, wähle einen Tag aus und klicke dann auf „Day“, „Week“ oder „Month“.",
          "„Clear“ entfernt die Farbe wieder.",
        ],
      },
    ],
    limits: ["Der Eintragstext ist auf 960 Bytes begrenzt.", "Eine Endzeit vor der Beginnzeit wird abgelehnt."],
  },
  {
    slug: "elara-assistant",
    name: "Elara",
    category: "Everyday",
    tagline: "Eine eingebaute Chat-Assistentin auf Basis von Claude, die Fragen zu Elara OS beantwortet.",
    summary:
      "Elara hat drei Gesichter: ein Chatfenster, ein Symbol im Infobereich der Taskleiste und ein optionales Punktmatrix-Maskottchen auf dem Desktop. Sie nutzt dein eigenes Claude-Console-Konto. Heute beantwortet und erklärt sie; das Betriebssystem in deinem Auftrag bedienen kann sie noch nicht.",
    launch: "Start › Elara, das Symbol im Infobereich der Taskleiste oder das Desktop-Maskottchen",
    distribution: "bundled",
    features: [
      "Chatfenster mit Sprechblasen, einem Eingabefeld, einer Ask-Schaltfläche und einer New-chat-Schaltfläche",
      "Anmeldung mit Claude über das Control Panel oder Nutzung eines Console-API-Schlüssels",
      "Modellwahl im Control Panel: Opus 5.5, Sonnet 5.5 oder Haiku 5.5",
      "Antworten in deiner Sprache",
      "Klare Hinweise bei Problemen mit Anmeldung, Netzwerk und Länge",
      "Agent UI: eine systemweite Schnittstelle, über die freigegebene KI-Agenten Apps sehen und steuern können, nach einer Zustimmungsabfrage",
    ],
    status: "partial",
    statusNote:
      "Chatfenster, Infobereich-Symbol, Maskottchen und die Claude-Anmeldung sind gebaut. Handeln in deinem Auftrag, gestreamte Antworten, Markdown-Darstellung und gespeicherter Chatverlauf sind geplant. Die Agenten-Schnittstelle ist gebaut und wartet auf einen Live-Test.",
    tasks: [
      {
        title: "Anmelden, damit Elara antworten kann",
        steps: [
          "Start › Settings, dann in der linken Liste „Elara“ wählen.",
          "Klicke auf „Sign in with Claude“. Der Status zeigt „Sign-in link copied“.",
          "Füge den Link in einen Browser ein, melde dich an, wähle eine Organisation und kopiere den Code, den die Seite anzeigt.",
          "Klicke zurück im Control Panel auf „Paste code“. Der Status wechselt zu „Signing in…“ und dann zu „Signed in“.",
        ],
        note: "Alternativ kannst du einen Console-API-Schlüssel kopieren und auf „Paste API key“ klicken.",
      },
      {
        title: "Das Modell wählen",
        steps: ["Control Panel › Elara › „Model“: wähle Opus 5.5, Sonnet 5.5 oder Haiku 5.5. Der Status zeigt „Model saved“."],
      },
      {
        title: "Eine Frage stellen",
        steps: [
          "Start › Elara, oder klicke auf das Symbol im Infobereich oder auf das Maskottchen.",
          "Schreibe in das Eingabefeld und drücke Enter (Shift+Enter für eine neue Zeile), oder klicke auf „Ask“.",
          "Warte, bis „Elara is thinking…“ abgeschlossen ist; die Antwort erscheint als Sprechblase.",
        ],
      },
      { title: "Neu anfangen", steps: ["Klicke auf „New chat“. Solange eine Frage noch offen ist, bewirkt das nichts."] },
      { title: "Abmelden", steps: ["Control Panel › Elara › „Sign out“."] },
    ],
    limits: [
      "Benötigt Netzwerkzugang und ein Claude-Console-Konto; die Nutzung wird dem Console-Konto dieser Organisation in Rechnung gestellt.",
      "Noch kein dauerhafter Chatverlauf, keine Markdown-Darstellung und kein Streaming.",
      "Elara ist noch kein freigegebener Agenten-Client und kann daher keine Apps steuern.",
    ],
  },
  {
    slug: "widget-gallery",
    name: "Widget Gallery",
    category: "Development",
    tagline: "Eine Entwickler-Demo des erweiterten Elara-Widget-Satzes.",
    summary:
      "Checkboxen, Radiobuttons, Umschalter, Schieberegler, Stepper, eine Farbauswahl, Fortschrittsbalken, eine Video-Box und mehr, aufgebaut aus einem JSON-Formular. Sie beweist das Formularsystem; ihre Schalter sind Demo-Steuerelemente und ändern keine echten Einstellungen.",
    launch: "Start › Development › Gallery",
    distribution: "bundled",
    features: [
      "Gruppe „Choices“ mit Checkboxen, Radiobuttons und einem Umschalter",
      "Gruppe „Values“ mit Schieberegler, Bereichsschieberegler, Stepper, Zahlenfeld und Farbauswahl",
      "Fortschrittsbalken, Ladekreisel, Karte und Link",
      "Eine Video-Box, die in einer Remote-Sitzung einen Beispielclip abspielt",
      "Eine Ereigniszeile, die jede Interaktion wiedergibt",
    ],
    status: "working",
    statusNote: "Eine Entwickler-Demo, keine Einstellungs-App.",
    tasks: [
      {
        title: "Die Widgets ausprobieren",
        steps: ["Start › Development › Gallery.", "Klicke oder ziehe an den Steuerelementen; die Statusbeschriftung unten meldet, was sich geändert hat."],
      },
      {
        title: "Das Beispielvideo abspielen",
        steps: [
          "Öffne die Gallery in einer Sitzung über den Remote-Desktop-Client.",
          "Klicke in der Video-Box auf „Play“. Die Beschriftung darunter zeigt Loading, Playing und dann Finished.",
        ],
        note: "Ohne Remote-Client zeigt die Beschriftung „No remote client“; ist Video für die Installation abgeschaltet, zeigt sie „Denied by policy“.",
      },
    ],
  },
  {
    slug: "lists-and-nav",
    name: "Lists and Nav",
    category: "Development",
    tagline: "Eine Entwickler-Demo von Listen- und Navigations-Widgets.",
    summary:
      "Brotkrumen, Navigationsmenüs, Reiter, Tabellen, Bäume, Listen, Dropdowns, Comboboxen und Seitennummerierung, alle mit fest eingebauten Beispieldaten. Sie ist ein lebender Beweis für das Formularsystem, kein Dateimanager.",
    launch: "Start › Development › Lists and Nav",
    distribution: "bundled",
    features: [
      "Brotkrumen- und Navigationselemente",
      "Reiter für eine Tabelle, einen Baum und eine Liste",
      "Ein Farb-Dropdown, eine Größen-Combobox und Seitennummerierung",
      "Eine Statusbeschriftung, die jede Auswahl wiedergibt",
    ],
    status: "working",
    statusNote: "Eine Entwickler-Demo, die nur Beispieldaten verwendet.",
    tasks: [
      {
        title: "Die Listen- und Navigations-Widgets ansehen",
        steps: [
          "Start › Development › Lists and Nav.",
          "Klicke auf die Reiter „Files“, „Tree“ und „List“ und wähle Elemente aus; die Statusbeschriftung gibt die Auswahl wieder.",
        ],
      },
    ],
  },
  {
    slug: "menus-and-more",
    name: "Menus and More",
    category: "Development",
    tagline: "Eine Entwickler-Demo der Fensterelemente: Menüs, Werkzeugleisten, Dialoge und Auswahlfelder.",
    summary:
      "„Chrome“ bedeutet hier die Fensterelemente (Window Chrome), nicht einen Browser. Die App zeigt eine Menüleiste, eine Werkzeugleiste, aufklappbare Bereiche, ein Kalender-Widget, Datums- und Uhrzeitauswahl, eine Warnmeldung, einen Tooltip, einen Dialog und eine Statusleiste, alle mit Platzhalterwerten.",
    launch: "Start › Development › Menus and More",
    distribution: "bundled",
    features: [
      "Menüs File und View sowie eine Werkzeugleiste",
      "Aufklappbare Bereiche, Kalender, Datums- und Uhrzeitauswahl",
      "Warnmeldung, Tooltip und Bestätigungsdialog",
      "Eine Statusleiste, die jede Auswahl wiedergibt",
    ],
    status: "working",
    statusNote: "Eine Entwickler-Demo; nichts davon liest echte Systemdaten.",
    tasks: [
      {
        title: "Die Widgets für Fensterelemente ausprobieren",
        steps: [
          "Start › Development › Menus and More.",
          "Nutze die Menüs File und View, die Schaltflächen der Werkzeugleiste, die aufklappbaren Bereiche und den Dialog; die Statusleiste meldet jede Auswahl.",
        ],
      },
    ],
  },
  {
    slug: "viewport-3d",
    name: "3D Viewport",
    category: "Creative",
    tagline: "Eine Demo von Elaras 3D-Grundlage: eine generierte Szene umkreisen, zoomen, schneiden und auswählen.",
    summary:
      "Zeigt eine generierte „Konstellation“ von Punkten in drei Ebenen, die du umkreisen, zoomen, schneiden und auswählen kannst. Beim Hineinzoomen löst sich eine Ebene in Cluster auf und ein Cluster in Punkte. Die gesamte 3D-Arbeit geschieht in E innerhalb der App; der Fenstermanager führt nur die resultierende 2D-Zeichenliste aus.",
    launch: "Start › Development › 3D Viewport",
    distribution: "bundled",
    features: [
      "Maus: Rad zum Zoomen, Ziehen zum Umkreisen, Ziehen mit rechter Taste zum Verschieben, Klick zum Auswählen, Doppelklick zum Fokussieren",
      "Tasten: + und − zoomen, Pfeiltasten drehen, F fokussiert, R setzt zurück, S wechselt den Schnittmodus, A ändert die Achse, [ und ] verschieben die Scheibe",
      "Schnittmodi Off, Clip und Dim auf der X-, Y- oder Z-Achse",
      "Detailstufen, die Ebenen fließend in Cluster und Punkte überblenden",
      "Anzeigen für Anzahl der Elemente, Entfernung, Scheibe, LOD und die ausgewählte Gruppe oder den ausgewählten Punkt",
    ],
    status: "working",
    statusNote: "Nur eine Demo der eingebauten Szene. Es gibt keinen Dateiimport, keine Bearbeitung und keinen Export; für eine eigenständige 3D-App siehe Elara Studio 3D.",
    tasks: [
      {
        title: "Dich in der Szene umsehen",
        steps: [
          "Start › Development › 3D Viewport.",
          "Ziehe zum Umkreisen, scrolle (oder drücke + / −) zum Zoomen, ziehe mit der rechten Maustaste zum Verschieben.",
          "Klicke auf einen Cluster oder Punkt, um ihn auszuwählen, und drücke dann F (oder doppelklicke, oder klicke auf „Focus“), um ihn zu zentrieren.",
          "Drücke R (oder klicke auf „Reset“), um zur Startansicht zurückzukehren.",
        ],
      },
      {
        title: "Die Szene schneiden",
        steps: [
          "Drücke S, um den Schnittmodus zu wechseln: „Clip“ entfernt alles außerhalb der Scheibe, „Dim“ blendet es ab.",
          "Drücke A, um die Achse zu wählen, und [ oder ] (oder „Slice -“ / „Slice +“), um die Scheibe zu verschieben.",
        ],
      },
    ],
  },
];

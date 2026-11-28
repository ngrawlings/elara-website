import type { App } from "../types";

/** Die Desktop-Umgebung selbst: Anmeldung, Taskleiste, Start-Menü, Fenster, Control Panel. */
export const desktopApps: App[] = [
  {
    slug: "login-screen",
    name: "Login screen",
    category: "Desktop",
    tagline: "Die Vollbild-Anmeldung, mit der jede Elara-OS-Sitzung beginnt.",
    summary:
      "Das Erste, was du nach dem Booten siehst: ein Vollbildfenster mit einer Eingabeaufforderung und einem einzigen Eingabefeld. Du gibst deinen Benutzernamen ein, drückst Enter und gibst dann dein Passwort ein. Die Anmelde-App nimmt nur die Eingabe entgegen; die Prüfung der Zugangsdaten übernimmt die Benutzerbefugnis des Betriebssystems.",
    launch: "Erscheint beim Booten und nach dem Abmelden",
    distribution: "bundled",
    features: [
      "Zweistufige Aufforderung: LOGIN für den Benutzernamen, danach password: in einem maskierten Feld",
      "Rückmeldung „Incorrect username or password“ vor dem nächsten Versuch",
      "Eine Ladekarte („Elara OS - v. Genesis“), während die Authentifizierung läuft",
      "Vollständige Textbearbeitung: Backspace, Delete, Left/Right, Home/End und Platzieren des Cursors per Klick",
      "Hintergrundbild hinter der Anmeldekarte, getrennt vom Desktop-Hintergrund einstellbar",
      "Bereich zum Herunterfahren in der unteren linken Ecke",
      "In alle 24 Sprachen des Betriebssystems übersetzt",
    ],
    status: "working",
    statusNote:
      "Die Anmeldung mit Benutzername und Passwort funktioniert. Eine sichtbare Auswahl des Sitzungstyps (vollständiger Desktop oder einfacher Konsolen-Desktop) wird noch nicht angezeigt, und eine Sprach- und Tastaturauswahl beim ersten Start ist noch nicht gebaut.",
    tasks: [
      {
        title: "Anmelden",
        steps: [
          "Warte auf die Anmeldekarte (Aufforderung LOGIN).",
          "Gib deinen Benutzernamen ein und drücke Enter.",
          "Wenn die Aufforderung zu password: wechselt, gib dein Passwort ein und drücke Enter.",
          "Wenn „Incorrect username or password“ erscheint, gib deinen Benutzernamen erneut ein und versuche es noch einmal.",
        ],
      },
      {
        title: "Vom Anmeldebildschirm aus herunterfahren",
        steps: ["Klicke auf den Bereich zum Herunterfahren in der unteren linken Ecke des Anmeldebildschirms."],
      },
      {
        title: "Dich schnell vom Desktop abmelden",
        steps: ["Drücke während der Arbeit auf dem Desktop Ctrl+Alt+Esc. Der Anmeldebildschirm erscheint wieder."],
      },
    ],
    limits: [
      "Von Benutzername und Passwort werden nur die ersten 16 Bytes übermittelt.",
      "Der Anmeldebildschirm folgt der Standardsprache des Systems, da sich noch kein Benutzer angemeldet hat.",
    ],
  },
  {
    slug: "taskbar",
    name: "Taskbar",
    category: "Desktop",
    tagline: "Eine feste Leiste mit Start-Schaltfläche, laufenden Apps, Infobereich und Uhr.",
    summary:
      "Links eine runde Start-Schaltfläche, in der Mitte eine Kachel pro laufender App und rechts Infobereich und Uhr. Sie ist eine ganz normale App, die ihre eigenen Widgets zeichnet.",
    launch: "Immer am unteren Bildschirmrand",
    distribution: "bundled",
    features: [
      "Runde Start-Schaltfläche mit dem Ereignishorizont-Zeichen",
      "Eine Kachel pro laufender App, gleiche Apps werden gruppiert",
      "Fahre mit der Maus über eine Kachel, um eine Fensterliste zu sehen, mit Live-Vorschaukacheln, wenn aktiviert",
      "Rechtsklick auf eine Kachel für „New Window“ und „Close“",
      "Uhr mit Uhrzeit und Datum in deiner Sprache und deinem Datumsformat",
      "Infobereich mit Netzwerksymbol und dem Gesicht der Elara-Assistentin",
      "Ein Netzwerk-Popup mit einem Ein/Aus-Schalter pro Schnittstelle",
    ],
    status: "working",
    statusNote: "Acht Plätze für laufende Apps; Titel einzelner Fenster erreichen die Taskleiste nicht, daher werden Instanzen nach Startreihenfolge unterschieden.",
    tasks: [
      {
        title: "Ein zweites Fenster einer laufenden App öffnen",
        steps: ["Klicke mit der rechten Maustaste auf die Kachel der App in der Taskleiste.", "Wähle „New Window“."],
      },
      {
        title: "Eine App über die Taskleiste schließen",
        steps: ["Klicke mit der rechten Maustaste auf ihre Kachel und wähle „Close“."],
        note: "Damit wird die aktive Instanz geschlossen, sonst die älteste.",
      },
      {
        title: "Zu einem bestimmten Fenster einer App mit mehreren Fenstern wechseln",
        steps: ["Fahre mit der Maus über die Kachel.", "Klicke auf die Zeile (oder Vorschau) des gewünschten Fensters."],
      },
      {
        title: "Eine Netzwerkschnittstelle aus- oder einschalten",
        steps: [
          "Klicke im Infobereich auf das Netzwerksymbol.",
          "Klicke auf den Schalter in der Zeile der Schnittstelle. Wer kein Administrator ist, sieht „Administrators only“.",
          "Klicke irgendwo außerhalb der Popup-Zeilen, um es zu schließen.",
        ],
      },
      {
        title: "Live-Vorschauen ausschalten",
        steps: ["Öffne Start › Settings › Performance und entferne das Häkchen bei „Live previews“."],
      },
    ],
    limits: [
      "Höchstens acht Plätze für laufende Apps, und es sind gleichzeitig drei Symbole im Infobereich sichtbar.",
      "Die Adresskonfiguration erfolgt in Settings › Network, nicht im Popup des Infobereichs.",
    ],
  },
  {
    slug: "start-menu",
    name: "Start menu",
    category: "Desktop",
    tagline: "Eine Glaskarte mit Suche, Kategorien und App-Liste, gesteuert von einer JSON-Datei.",
    summary:
      "Eine schwebende, abgerundete Karte über der Taskleiste mit einem dunklen Seitenstreifen, einem Suchfeld, einer Kategorienspalte und einer Anwendungsspalte. Installierte Pakete können eigene Einträge hinzufügen.",
    launch: "Klicke auf die runde Start-Schaltfläche",
    distribution: "bundled",
    features: [
      "Kategorien: All Apps, Accessories, Internet, System und Development, mit aufklappenden Untermenüs",
      "Ein Suchfeld („Search apps“), das beim Tippen filtert; Enter startet das erste Ergebnis",
      "Ein Seitenstreifen mit den Schaltflächen Files, Control Panel und Power",
      "Die Einträge stammen aus einer JSON-Datei, zusammengeführt mit Paketregistrierungen und einer optionalen benutzerspezifischen Datei",
      "Beschriftungen in deine Sprache übersetzt",
    ],
    status: "working",
    statusNote: "Die Suche akzeptiert nur druckbare ASCII-Zeichen, und das installierte Menü wird bei der Installation erzeugt, daher kann es sich von System zu System unterscheiden.",
    tasks: [
      {
        title: "Eine App über das Start-Menü öffnen",
        steps: [
          "Klicke auf die runde Start-Schaltfläche unten links in der Taskleiste.",
          "Klicke auf eine Kategorie, zum Beispiel „System“, und dann auf die App, zum Beispiel „Settings“.",
        ],
      },
      {
        title: "Eine App durch Tippen finden",
        steps: [
          "Öffne das Start-Menü.",
          "Tippe einen Teil des App-Namens in das Suchfeld.",
          "Drücke Enter, um den ersten Treffer zu starten, oder klicke auf ein Ergebnis. Esc leert die Suche.",
        ],
      },
      {
        title: "Das Control Panel öffnen",
        steps: ["Start › „Settings“ (die Control-Panel-App) oder die Schaltfläche C im linken Streifen."],
      },
      {
        title: "Herunterfahren, neu starten oder abmelden",
        steps: [
          "Klicke auf die Start-Schaltfläche und dann auf die Schaltfläche Power (P) im linken Streifen.",
          "Drücke im Dialog „Power“ die Schaltfläche zum Herunterfahren (S), Neustarten (R) oder Abmelden (L).",
        ],
      },
    ],
    limits: [
      "Die Suche akzeptiert nur druckbare ASCII-Zeichen, bis zu 24 Bytes.",
      "Die Schaltflächen des Power-Dialogs zeigen im ausgelieferten englischen Katalog nur einzelne Anfangsbuchstaben (S, R, L).",
    ],
  },
  {
    slug: "windows-and-clock",
    name: "Windows and clock",
    category: "Desktop",
    tagline: "Titelleisten, Größenänderung, geformte Fenster und ein Weltuhr-Popup.",
    summary:
      "Der Fenstermanager setzt alles zusammen, was du siehst: App-Fenster mit Titelleisten und weichen Schatten, Popups, den Mauszeiger und die Taskleiste. Ein Klick auf die Uhr in der Taskleiste öffnet ein Popup mit einem Kalender und einer Weltuhr aller Landeshauptstädte.",
    launch: "In den Desktop integriert; die Uhr sitzt in der Taskleiste",
    distribution: "bundled",
    features: [
      "Titelleiste mit Minimize, Maximize und Close; verschiebbar, Größenänderung an jeder Kante",
      "App-Menüs, die als Reiter in der Titelleiste erscheinen und in schmalen Fenstern zu einer Hamburger-Schaltfläche zusammenklappen",
      "Abgerundete Ecken und weiche Schatten; Vektor-Mauszeiger (40 Formen)",
      "Geformte Fenster ohne Titelleiste mit Alpha pro Pixel und Durchklicken, genutzt vom Maskottchen",
      "Uhr-Popup mit den Reitern Calendar und World Clock",
      "World Clock: 241 Hauptstädte mit Ortszeit, Datum und der Angabe, ob heute ein Arbeitstag ist, in Karten- oder Listenansicht",
      "Lege eine Heimat- oder eine Besuchshauptstadt fest; die Uhr im Infobereich folgt ihr",
    ],
    status: "working",
    statusNote:
      "Die Weltuhr verwendet nur Standardzeitverschiebungen (ohne Sommerzeit), daher können die Zeiten im Sommer um eine Stunde abweichen. Alt+Tab, Andocken von Fenstern, virtuelle Desktops und Toucheingabe sind im Quellcode nicht vorhanden.",
    tasks: [
      {
        title: "Ein Fenster minimieren, maximieren oder schließen",
        steps: ["Nutze die drei Schaltflächen rechts in der Titelleiste."],
      },
      {
        title: "Die Größe eines Fensters ändern",
        steps: ["Bewege den Mauszeiger an eine Fensterkante oder -ecke, bis der Größenänderungszeiger erscheint, und ziehe dann."],
      },
      {
        title: "Ein zusammengeklapptes Fenstermenü öffnen",
        steps: ["Klicke auf die Hamburger-Schaltfläche in der Titelleiste."],
      },
      {
        title: "Den Kalender und den heutigen Plan ansehen",
        steps: ["Klicke auf die Uhr am rechten Ende der Taskleiste.", "Bleib auf dem Reiter „Calendar“."],
      },
      {
        title: "Die Uhrzeit einer anderen Stadt im Infobereich anzeigen",
        steps: [
          "Klicke auf die Uhr und öffne den Reiter „World Clock“.",
          "Klicke mit der rechten Maustaste auf eine Hauptstadt auf der Karte oder in der Liste und wähle „Visiting“ (oder „Set as home“).",
          "Drücke Esc zum Schließen.",
        ],
      },
    ],
    limits: ["Fenstertitel sind höchstens 32 Bytes lang.", "Die Fenstergröße wird auf den Arbeitsbereich des Bildschirms begrenzt."],
  },
  {
    slug: "control-panel",
    name: "Settings (Control Panel)",
    category: "Desktop",
    tagline: "Benutzer, Anzeige, Leistung, Netzwerk, Sprache, Themes, Elara und sichere Geräte.",
    summary:
      "Ein Fenster mit einer Navigationsliste links und einer Einstellungsseite rechts. Installierte Pakete können eigene Seiten hinzufügen, etwa die Seite Tunnels.",
    launch: "Start › Settings",
    distribution: "bundled",
    features: [
      "Users: einen Benutzer nachschlagen, ein Passwort ändern, Administrator oder Standard festlegen",
      "Display: einen Bildschirmmodus aus der vom Host veröffentlichten Liste wählen",
      "Performance: Alpha renderer, Live previews, Mascot und Reduce motion",
      "Network: DHCP oder statische IPv4-Adresse, Präfix und Gateway",
      "Language & Keyboard: geordnete Sprachen, Formate und 30 Tastaturbelegungen, pro Benutzer",
      "Themes: neun fertige Themes, eine Anpassung Teil für Teil sowie Import/Export",
      "Elara: anmelden und das Modell der Assistentin wählen",
      "Secure devices: USB-Geräte mit einem 128-Bit-Schlüssel für einen verschlüsselten Kanal speichern",
      "Plugin-Seiten, die von installierten Paketen hinzugefügt werden (bis zu vier)",
    ],
    status: "working",
    statusNote:
      "Themes werden als Entwürfe gespeichert und erst nach der nächsten Anmeldung angewendet; sofortiges Anwenden steht auf der offenen Checkliste. Die eingebauten Seiten sind fest verdrahtet.",
    tasks: [
      { title: "Das Control Panel öffnen", steps: ["Start › „Settings“ oder die Schaltfläche C im linken Streifen des Start-Menüs."] },
    ],
    limits: ["Das Fenster ist 780 × 460 groß, und die Seitenliste ist im Build festgelegt."],
  },
  {
    slug: "desktop-mascot",
    name: "Desktop Mascot",
    category: "Desktop",
    tagline: "Elara, eine Punktmatrix-Figur, die über deinen Fenstern schwebt und den Chat öffnet.",
    summary:
      "Ein geformtes, durchklickbares Fenster, das über den App-Fenstern und unter der Taskleiste liegt. Sie schwebt und blinzelt, hüpft, wenn sie spricht, und ihre Sprechblase zeigt, was die Assistentin gerade tut. Klicke sie an, um den Elara-Chat zu öffnen.",
    launch: "Start › Accessories › Desktop Mascot oder Settings › Performance › Mascot",
    distribution: "bundled",
    features: [
      "Sanfte Schwebe- und Blinzelanimation; ziehe sie, um sie zu verschieben",
      "Sprechblase, die dem Zustand der Assistentin folgt: denkt nach, hat geantwortet, braucht eine Anmeldung, fehlgeschlagen",
      "Übernimmt nie den Tastaturfokus; Klicks gehen hindurch, außer auf ihrer Figur und ihrer Sprechblase",
      "Berücksichtigt „Reduce motion“",
      "Standardmäßig aus",
    ],
    status: "working",
    statusNote: "Der Text der Sprechblase ist vorerst nur auf Englisch.",
    tasks: [
      {
        title: "Das Maskottchen anzeigen",
        steps: ["Start › Settings › Performance, setze das Häkchen bei „Mascot“.", "Oder Start › Accessories › „Desktop Mascot“."],
      },
      { title: "Elara eine Frage stellen", steps: ["Klicke auf das Maskottchen oder auf das Elara-Symbol im Infobereich, um das Chatfenster zu öffnen."] },
      {
        title: "Das Maskottchen ausblenden",
        steps: ["Klicke sie mit der rechten Maustaste an; sie verabschiedet sich und beendet sich.", "Entferne das Häkchen bei „Mascot“, damit sie nicht mehr bei der Anmeldung startet."],
      },
    ],
    limits: ["Immer nur ein Maskottchen gleichzeitig."],
  },
];

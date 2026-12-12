import type { App } from "../types";

/** Die Desktop-Umgebung selbst: Anmeldung, Taskleiste, Start-Menü, Handy-Startbildschirm, Fenster, Control Panel. Quelle: master 36742b3a8 (12. Dezember 2026). */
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
      "Eine Schaltfläche in der oberen rechten Ecke nennt den Desktop, den die Sitzung starten wird, und lässt dich einen anderen installierten wählen",
      "Auf einem Handy wird die Karte schmaler, damit sie auf den Bildschirm passt",
      "In alle 24 Sprachen des Betriebssystems übersetzt",
    ],
    status: "working",
    statusNote:
      "Die Anmeldung mit Benutzername und Passwort funktioniert, am Bildschirm des Rechners selbst und über eine Fernverbindung. Eine Sprach- und Tastaturauswahl beim ersten Start ist noch nicht gebaut.",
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
        title: "Wählen, welcher Desktop startet",
        steps: [
          "Klicke vor der Anmeldung auf die Schaltfläche in der oberen rechten Ecke. Sie zeigt den Namen des aktuellen Desktops, zum Beispiel „standard“.",
          "Klicke auf eine Zeile der Liste, um diesen Desktop zu wählen. Elara OS bringt „standard“ und „handheld“ (den Handy-Startbildschirm) mit.",
          "Melde dich wie gewohnt an. Die Wahl gilt, bis du einen anderen wählst oder der Rechner neu startet.",
        ],
        note: "Die Schaltfläche erscheint nur am Bildschirm des Rechners selbst und nur, wenn mehr als ein Desktop wählbar ist. Ein entfernter Client nennt seinen Desktop beim Verbinden.",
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
      "Benutzernamen sind bis zu 16 Bytes lang, Passwörter bis zu 128 Bytes. Das Feld zeigt 16 Zeichen auf einmal und scrollt.",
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
    slug: "phone-home-screen",
    name: "Phone home screen (Handy-Desktop)",
    category: "Desktop",
    tagline: "Ein Handy-Desktop: App-Kacheln, eine Statusleiste sowie Schaltflächen für Back, Home und laufende Apps.",
    summary:
      "Der Desktop, den Elara OS startet, wenn du dich von einem Handy aus verbindest. Statt Taskleiste und frei verschiebbarer Fenster gibt es einen Startbildschirm mit App-Kacheln, und jede App öffnet sich darüber und füllt den Bildschirm zwischen einer Statusleiste und einer Navigationsleiste. Du meldest dich beim selben Konto an wie am Computer, also sind Apps und Dateien dieselben; nur der Desktop ist ein anderer.",
    launch: "Wird automatisch gewählt, wenn sich ein Handy verbindet; am Bildschirm des Rechners selbst wählst du „handheld“ mit der Desktop-Schaltfläche des Anmeldebildschirms",
    distribution: "bundled",
    features: [
      "Statusleiste mit einem Titel und der Uhr, in deiner Heimatzeitzone wie in der Taskleiste",
      "Startbildschirm mit einer Kachel pro Eintrag im Start-Menü (bis zu 20); tippe auf eine Kachel, um die App zu starten",
      "Navigationsleiste mit drei Schaltflächen: Back (links) legt die vorderste App weg, Home (Mitte) legt alle Apps weg, die weiterlaufen, und die Listen-Schaltfläche (rechts) zeigt die laufenden Apps",
      "„Running apps“ listet bis zu 8 Apps: Tippe auf eine, um sie nach vorn zu holen, oder auf ihr X, um sie zu beenden; hier findest du auch Sign out",
      "Jedes App-Fenster füllt den Platz zwischen den beiden Leisten und lässt sich nicht verschieben",
      "Dieselben Programme wie auf dem Desktop: Eine App kann ein Handy-Layout mitbringen (Control Panel und UI Test haben eins), und eine App, die auf einem kleinen Bildschirm nicht funktioniert, wie die IDE, sagt das und schließt sich",
      "Einem entfernten Client wird dieser Desktop angeboten, wenn der Standard-Desktop nicht auf seinen Bildschirm passt",
    ],
    status: "partial",
    statusNote:
      "Neu im Dezember 2026 und live von einem Android-Handy aus geprüft: Anmeldung, die Kacheln, das Öffnen von Files und Terminal, Home, Back und die Liste der laufenden Apps. Die meisten Apps haben noch nur ihr Desktop-Layout und werden so angezeigt, wie sie sind.",
    tasks: [
      {
        title: "Eine App öffnen",
        steps: ["Tippe auf ihre Kachel auf dem Startbildschirm."],
      },
      {
        title: "Zum Startbildschirm zurückkehren",
        steps: ["Tippe auf Home, die mittlere Schaltfläche. Die Apps laufen weiter.", "Oder tippe auf Back, die linke Schaltfläche, um nur die vorderste App wegzulegen."],
      },
      {
        title: "Zu einer laufenden App wechseln oder sie beenden",
        steps: [
          "Tippe auf die Listen-Schaltfläche rechts in der Navigationsleiste. Die Liste „Running apps“ öffnet sich.",
          "Tippe auf eine App, um sie nach vorn zu holen, oder auf ihr X, um sie zu beenden.",
        ],
      },
      {
        title: "Abmelden",
        steps: ["Tippe auf die Listen-Schaltfläche rechts in der Navigationsleiste und dann auf „Sign out“."],
      },
    ],
    limits: [
      "Es werden höchstens 20 Kacheln und 8 laufende Apps angezeigt.",
      "App-Fenster behalten ihre Desktop-Titelleiste.",
      "Eine App, die sich nicht an den zugewiesenen Platz anpasst, wie das Terminal, füllt nur einen Teil davon.",
      "Wenn du das Handy drehst, musst du dich neu verbinden.",
      "Home und Back reagieren meist innerhalb einer Sekunde, manchmal dauert es aber ein paar Sekunden.",
      "Die Beschriftungen sind vorerst nur auf Englisch.",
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
      "Ein Handy-Modus: In einer handheld-Sitzung füllt jedes App-Fenster den Platz zwischen Statusleiste und Navigationsleiste und lässt sich nicht verschieben",
      "Apps erfahren, auf welchem Bildschirm sie sich öffnen (Maus oder Touch, Desktop oder Handy, Größe), und können ein passendes Layout wählen; eine App ohne passendes Layout zeigt „<name> has no layout for this display.“",
    ],
    status: "working",
    statusNote:
      "Die Weltuhr verwendet nur Standardzeitverschiebungen (ohne Sommerzeit), daher können die Zeiten im Sommer um eine Stunde abweichen. Alt+Tab, Andocken von Fenstern und virtuelle Desktops sind im Quellcode nicht vorhanden.",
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
    tagline: "Benutzer, Anzeige, Leistung, Netzwerk, Sprache, Themes, Elara, sichere Geräte, Updates, Ton und Richtlinie.",
    summary:
      "Ein Fenster mit einer Navigationsliste links und einer Einstellungsseite rechts. Installierte Pakete können eigene Seiten hinzufügen, etwa die Seite Tunnels. Auf einem Handy öffnet es sich mit der Liste der Bereiche, und jede Seite füllt den Bildschirm in einer Spalte.",
    launch: "Start › Settings",
    distribution: "bundled",
    features: [
      "Users: einen Benutzer nachschlagen, ein Passwort ändern, Administrator oder Standard festlegen; root kann außerdem festlegen, welche Datensätze virtuelle Anmeldungen enthalten („Virtual login mapping“)",
      "Display: einen Bildschirmmodus aus der vom Host veröffentlichten Liste wählen",
      "Performance: Alpha renderer, Live previews, Mascot und Reduce motion",
      "Network: DHCP oder statische IPv4-Adresse, Präfix und Gateway",
      "Language & Keyboard: geordnete Sprachen, Formate und 30 Tastaturbelegungen, pro Benutzer",
      "Themes: neun fertige Themes, eine Anpassung Teil für Teil sowie Import/Export",
      "Elara: anmelden und das Modell der Assistentin wählen",
      "Secure devices: USB-Geräte mit einem 128-Bit-Schlüssel für einen verschlüsselten Kanal speichern",
      "Updates: sehen, welchen Paketserver der Rechner nutzt, einen neuen eintragen oder zum Systemstandard zurückkehren (nur Administratoren)",
      "Sound: Lautstärke, Stummschaltung, ein Lautsprechertest und ein Mikrofontest für das Gerät einer entfernten Sitzung",
      "Policy: welche Medienfunktionen (Tonausgabe, Mikrofon, Kamera, Video, Audiokompression) Sitzungen nutzen dürfen; root ändert sie, alle anderen sehen, was gilt",
      "Bis zu zwei weitere Seiten, die von installierten Paketen hinzugefügt werden",
      "Handy-Layout: die Liste der Bereiche über die ganze Bildschirmbreite und eine Schaltfläche „‹ Control Panel“, um von einer Seite zurückzugehen",
    ],
    status: "working",
    statusNote:
      "Themes werden als Entwürfe gespeichert und erst nach der nächsten Anmeldung angewendet; sofortiges Anwenden steht auf der offenen Checkliste. Das Handy-Layout wurde Bereich für Bereich auf einem Android-Handy geprüft. Die eingebauten Seiten sind fest verdrahtet.",
    tasks: [
      { title: "Das Control Panel öffnen", steps: ["Start › „Settings“ oder die Schaltfläche C im linken Streifen des Start-Menüs."] },
      {
        title: "Den Paketserver ändern",
        steps: [
          "Öffne das Control Panel und wähle „Updates“. „Server in use“ zeigt den aktuellen Server.",
          "Gib die Adresse in „New address“ ein (http:// oder https://, Host und Port, höchstens 32 Zeichen) und klicke auf „Apply“.",
          "Der Status lautet „Server saved“ oder „Saved, but it does not answer“, wenn der Server nicht erreichbar ist. „Use default“ kehrt zum Server des Systems zurück.",
        ],
        note: "Nur Administratoren können ihn ändern; alle anderen sehen „Administrators only“.",
      },
      {
        title: "Lautsprecher und Mikrofon testen",
        steps: [
          "Öffne in einer entfernten Sitzung das Control Panel und wähle „Sound“.",
          "Stelle die Lautstärke ein oder schalte stumm und spiele dann mit dem Lautsprechertest einen Ton links, rechts oder nacheinander auf jedem Lautsprecher ab.",
          "Nutze den Mikrofontest. Die Statuszeile zeigt den lautesten gehörten Pegel, zum Beispiel „Microphone peak 36%“.",
        ],
        note: "Der Ton spielt auf dem Gerät, von dem aus du verbunden bist. Am Bildschirm des Rechners selbst meldet die Seite, dass kein entfernter Client verbunden ist.",
      },
      {
        title: "Das Control Panel auf dem Handy nutzen",
        steps: [
          "Tippe auf dem Startbildschirm auf Settings. Die Liste der Bereiche füllt den Bildschirm.",
          "Tippe auf einen Bereich, um seine Seite zu öffnen.",
          "Tippe auf „‹ Control Panel“, um zur Liste zurückzukehren.",
        ],
      },
    ],
    limits: [
      "Das Fenster ist auf dem Desktop 780 × 540 groß, und die eingebauten Seiten sind im Build festgelegt.",
      "Die Seite Sound hat kein Zeitlimit: Ein Test, auf den der Client nie antwortet, wartet, bis du auf Stop drückst.",
    ],
  },
  {
    slug: "desktop-mascot",
    name: "Desktop Mascot",
    category: "Desktop",
    tagline: "Elara, eine Figur aus leuchtenden Punkten, die über deinen Fenstern schwebt und den Chat öffnet.",
    summary:
      "Ein geformtes, durchklickbares Fenster, das über den App-Fenstern und unter der Taskleiste liegt. Sie ist nach ihrem Porträt als Profil aus leuchtenden Punkten gezeichnet, schwebt und blinzelt und reagiert auf das, was die Assistentin gerade tut, mit einer Sprechblase, die es sagt. Klicke sie an, um den Elara-Chat zu öffnen.",
    launch: "Start › Accessories › Desktop Mascot oder Settings › Performance › Mascot",
    distribution: "bundled",
    features: [
      "Acht Animationen: Beim Erscheinen setzt sie sich aus Punkten zusammen, in Ruhe funkelt und blinzelt sie, beim Anklicken spricht sie, sie schimmert, während die Assistentin nachdenkt, leuchtet bei einer Antwort auf, wird dunkler, wenn etwas fehlschlägt, knistert, während du sie ziehst, und zerstiebt beim Abschied",
      "Ziehe sie, um sie zu verschieben",
      "Sprechblase, die dem Zustand der Assistentin folgt: denkt nach, hat geantwortet, braucht eine Anmeldung, fehlgeschlagen",
      "Übernimmt nie den Tastaturfokus; Klicks gehen hindurch, außer auf ihrer Figur und ihrer Sprechblase",
      "Berücksichtigt „Reduce motion“: Dann bleibt sie still, blinzelt und spricht aber weiter",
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

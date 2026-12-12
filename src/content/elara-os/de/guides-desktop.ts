import type { Guide } from "../types";

export const desktopGuides: Guide[] = [
  /* ------------------------------ Getting started ------------------------------ */
  {
    slug: "welcome",
    title: "Willkommen bei Elara OS",
    group: "Getting started",
    summary: "Was Elara OS ist, wie es heute läuft und was du von diesem Handbuch erwarten kannst.",
    apps: ["login-screen", "taskbar", "start-menu"],
    sections: [
      {
        heading: "Was du hier vor dir hast",
        paragraphs: [
          "Elara OS ist ein Betriebssystem, geschrieben in E und kompiliert für den parallelen Befehlssatz von Elara. Seine Dienste sind kleine, getrennte Programme, sogenannte Befugnisse (authorities), die jeweils eine Ressource wie Anzeige, Speicher oder Netzwerk besitzen und über typisierte Nachrichten miteinander sprechen statt über einen gemeinsamen Kernel.",
          "Darauf sitzt ein nativer Desktop im Glas-Stil: ein Anmeldebildschirm, eine Taskleiste, ein Start-Menü und ein Fenstermanager, dazu eine Reihe von Apps und eine Kommandozeile.",
        ],
      },
      {
        heading: "Wie es heute läuft",
        paragraphs: [
          "Elara OS läuft derzeit in einer virtuellen Maschine auf einem Linux-Host. Auslieferbares Elara-Silizium für den direkten Betrieb auf der Hardware gibt es noch nicht. Der Bildschirm der Konsole hat 1280 × 720 Pixel, und die Anzeige wird dem Host als fertiges RGB24-Bild übergeben.",
          "Du kannst einen laufenden Elara-Rechner auch von einem anderen Computer oder einem Handy aus mit dem Remote-Desktop-Client erreichen. Ein Handy bekommt einen mobilen Desktop, der für seinen Bildschirm gemacht ist.",
        ],
        callout: {
          title: "Ein System vor der Veröffentlichung",
          body: "Elara OS ist in Entwicklung. Jede Funktion auf dieser Website trägt einen Status – funktioniert, teilweise oder geplant –, und das Benutzerhandbuch nennt bekannte Grenzen. Festplattenzugriffe in der VM sind langsam, daher dauert die Installation großer Pakete Minuten.",
        },
      },
      {
        heading: "Wie dieses Handbuch aufgebaut ist",
        bullets: [
          "Erste Schritte: Anmelden und ein Rundgang über den Desktop.",
          "Desktop: Fenster, das Start-Menü, Dateien, Designs, Sprache, die Uhr und der mobile Desktop.",
          "Kommandozeile: das Terminal und die eingebauten Befehle.",
          "Software und Updates: Apps installieren, aktualisieren und entfernen.",
          "Sicherheit und Netzwerk: Konten, die Firewall, Netzwerkeinrichtung und Fernzugriff.",
          "Die Apps verwenden: eine Anleitung für jede App, aufgelistet in der Seitenleiste.",
        ],
      },
    ],
  },
  {
    slug: "signing-in-and-out",
    title: "Anmelden und abmelden",
    group: "Getting started",
    summary: "Anmelden, abmelden, neu starten und herunterfahren.",
    apps: ["login-screen", "start-menu"],
    sections: [
      {
        heading: "Anmelden",
        steps: [
          "Warte auf die Anmeldekarte, die die Eingabeaufforderung LOGIN zeigt.",
          "Gib deinen Benutzernamen ein und drücke Enter.",
          "Wenn die Aufforderung zu password: wechselt, gib dein Passwort ein und drücke Enter.",
          "Eine Ladekarte („Elara OS - v. Genesis“) erscheint, während das System deine Zugangsdaten prüft; dann öffnet sich der Desktop.",
        ],
        paragraphs: [
          "Ist mehr als ein Paar aus Anmeldung und Desktop installiert, nennt eine Schaltfläche oben rechts auf dem Anmeldebildschirm das aktuelle. Klicke darauf, um vor der Anmeldung ein anderes zu wählen.",
        ],
        callout: {
          title: "Falsches Passwort?",
          body: "Du siehst die Meldung „Incorrect username or password“ (Benutzername oder Passwort falsch). Gib deinen Benutzernamen erneut ein und versuche es noch einmal. Benutzernamen sind auf 16 Bytes begrenzt, Passwörter auf 128.",
        },
      },
      {
        heading: "Abmelden",
        paragraphs: ["Es gibt zwei Wege, deine Sitzung zu beenden und zum Anmeldebildschirm zurückzukehren."],
        steps: [
          "Drücke Ctrl+Alt+Esc, während du auf dem Desktop arbeitest, oder",
          "Klicke auf die Start-Schaltfläche, dann auf die Power-Schaltfläche (P) im linken Streifen, und wähle im Power-Dialog „Log out“.",
        ],
      },
      {
        heading: "Neu starten oder herunterfahren",
        steps: [
          "Klicke auf die Start-Schaltfläche und dann auf die Power-Schaltfläche (P).",
          "Klicke im Dialog „Power“ auf „Shut down“ oder „Restart“.",
        ],
        paragraphs: [
          "Im Terminal tun die Befehle shutdown und reboot dasselbe. Standardmäßig darf jeder Benutzer sie ausführen; ein Administrator kann das in /etc/elara/privileged-ops ändern. Auf dem Anmeldebildschirm kannst du auch auf den Bereich zum Herunterfahren unten links klicken.",
        ],
      },
    ],
  },
  {
    slug: "desktop-tour",
    title: "Ein Rundgang über den Desktop",
    group: "Getting started",
    summary: "Taskleiste, Start-Menü, Infobereich, Fenster und die Uhr in fünf Minuten.",
    apps: ["taskbar", "start-menu", "windows-and-clock", "desktop-mascot"],
    sections: [
      {
        heading: "Die Taskleiste",
        paragraphs: [
          "Die Leiste am unteren Rand hat links die runde Start-Schaltfläche, dann eine Kachel für jede laufende App und rechts den Infobereich und die Uhr.",
        ],
        bullets: [
          "Fahre mit der Maus über eine Kachel, um ihre Fenster zu sehen, und klicke auf eine Zeile, um dieses Fenster nach vorn zu holen.",
          "Klicke mit der rechten Maustaste auf eine Kachel für „New Window“ oder „Close“.",
          "Der Infobereich zeigt das Netzwerksymbol und das Elara-Gesicht. Klicke auf das Netzwerksymbol, um eine Schnittstelle ein- oder auszuschalten, oder auf das Elara-Gesicht, um den Chat zu öffnen.",
          "Klicke auf die Uhr für den Kalender und die World Clock.",
        ],
      },
      {
        heading: "Das Start-Menü",
        paragraphs: [
          "Klicke auf die Start-Schaltfläche, um das Menü zu öffnen. Die Kategorien sind All Apps, Accessories, Internet, System und Development. Fang an zu tippen, um zu suchen, und drücke Enter, um den ersten Treffer zu starten.",
        ],
      },
      {
        heading: "Fenster",
        paragraphs: [
          "Jedes Fenster hat rechts in seiner Titelleiste Minimize, Maximize und Close. Ziehe den Titel, um ein Fenster zu verschieben, und ziehe eine Kante oder Ecke, um die Größe zu ändern. Das Menü einer App erscheint als Tabs in der Titelleiste und klappt zu einer Hamburger-Schaltfläche zusammen, wenn das Fenster schmal ist.",
        ],
      },
      {
        heading: "Der Desktop",
        paragraphs: [
          "Der Desktop zeigt dein Hintergrundbild und ein verschiebbares Symbol „Files“, dessen Position für das nächste Mal gespeichert wird. Wenn du es einschaltest, schwebt das Desktop Mascot über deinen Fenstern.",
        ],
      },
    ],
  },

  /* ------------------------------ Desktop ------------------------------ */
  {
    slug: "launching-apps",
    title: "Apps starten und finden",
    group: "Desktop",
    summary: "Öffne Apps über das Start-Menü, die Suche und die Taskleiste.",
    apps: ["start-menu", "taskbar"],
    sections: [
      {
        heading: "Über das Start-Menü",
        steps: [
          "Klicke auf die runde Start-Schaltfläche.",
          "Klicke auf eine Kategorie wie „Accessories“ oder „System“.",
          "Klicke auf die gewünschte App.",
        ],
      },
      {
        heading: "Über die Suche",
        steps: [
          "Öffne das Start-Menü und tippe einen Teil des App-Namens in „Search apps“.",
          "Drücke Enter, um den ersten Treffer zu starten, oder klicke auf ein Ergebnis.",
          "Esc leert die Suche; ein erneutes Drücken schließt das Menü.",
        ],
        callout: {
          title: "Gut zu wissen",
          body: "Die Suche akzeptiert nur druckbares ASCII, bis zu 24 Bytes. Wird eine App nicht gefunden, siehst du „No apps found“.",
        },
      },
      {
        heading: "Wo die eingebauten Apps liegen",
        bullets: [
          "Accessories: Files, Text Editor, Calendar, Elara, Terminal, Desktop Mascot.",
          "Internet: Browser.",
          "System: Settings, Firewall, Graphics Probe, Security Test Centre, Software Centre.",
          "Development: Designer, Elara IDE, UI Test, Gallery, 3D Viewport, Lists and Nav, Menus and More.",
          "Installierte Pakete fügen eigene Einträge hinzu, zum Beispiel Office für Elara Word und Elara Sheets.",
        ],
      },
      {
        heading: "Ein zweites Fenster öffnen oder eine App neu starten",
        paragraphs: [
          "Startest du eine App, die bereits läuft, wird sie nach vorn geholt, statt eine zweite Instanz zu starten. Klicke mit der rechten Maustaste auf ihre Kachel in der Taskleiste und wähle „New Window“, wenn du ein weiteres Fenster willst. Im Terminal beendet relaunch <app> eine App über ihren Schlüssel und startet sie neu.",
        ],
      },
    ],
  },
  {
    slug: "files-and-documents",
    title: "Mit Dateien und Dokumenten arbeiten",
    group: "Desktop",
    summary: "Ordner durchsuchen, Text bearbeiten und Arbeit in deinem Home-Ordner speichern.",
    apps: ["file-manager", "text-editor", "elara-word"],
    sections: [
      {
        heading: "Deine Ordner",
        paragraphs: [
          "Jeder Benutzer hat einen Home-Ordner: /root für den Administrator und /home/<name> für alle anderen. Die App Files zeigt Documents, Downloads und Pictures in deinem Home-Ordner, dazu Root für das gesamte Dateisystem.",
        ],
      },
      {
        heading: "Eine Notiz anlegen",
        steps: [
          "Start › Text Editor öffnet sich mit einem leeren Tab „Untitled“.",
          "Tippe deinen Text.",
          "Drücke Ctrl+S. Weil der Tab keinen Namen hat, öffnet sich eine Pfadleiste mit „Save as:“.",
          "Gib ~/Documents/notes.txt ein und drücke Enter. Die Statusleiste zeigt Saving, dann Saved.",
        ],
      },
      {
        heading: "Sie wiederfinden",
        steps: [
          "Start › Files, dann klicke im linken Baum auf „Documents“.",
          "Deine Datei erscheint in der Liste. Verwende File › Rename, File › Delete oder Edit › Copy und Paste, um sie zu verwalten.",
        ],
        callout: {
          title: "Aktuelle Grenzen",
          body: "Files kann noch keine Datei öffnen (ein Klick wählt sie nur aus), und von einem Ordner werden nur die ersten 15 Einträge aufgelistet. Verwende den Open-Dialog des Text Editor, um Dateien über ihren Pfad zu öffnen.",
        },
      },
      {
        heading: "Word-Dokumente und Tabellen",
        paragraphs: [
          "Elara Word und Elara Sheets sind eigenständige Apps, die du aus dem Software Centre installierst. Sie speichern in denselben Ordner Documents: Word schreibt Document.docx und Document.pdf, und Sheets exportiert <sheet name>.csv.",
        ],
      },
    ],
  },
  {
    slug: "calendar-and-clock",
    title: "Kalender, Uhr und Weltzeit",
    group: "Desktop",
    summary: "Plane deine Tage und sieh die Uhrzeit in anderen Hauptstädten.",
    apps: ["calendar", "windows-and-clock"],
    sections: [
      {
        heading: "Einen Tag planen",
        steps: [
          "Start › Calendar, dann klicke im Monatsraster auf einen Tag.",
          "Klicke auf „New“, wähle „Appointment“ oder „Diary note“ und tippe den Text. Termine nehmen Beginn und Ende als HH:MM entgegen.",
          "Klicke auf „Save“. Der Eintrag erscheint in der Tagesliste und im Uhr-Popup der Taskleiste.",
        ],
      },
      {
        heading: "Deinen Kalender einfärben",
        paragraphs: [
          "Lege unter „Colour tags“ eine benannte Markierung mit einer Farbe an, wähle sie dann aus und klicke auf „Day“, „Week“ oder „Month“, um diesen Zeitraum einzufärben. „Clear“ entfernt die Farbe.",
        ],
      },
      {
        heading: "World Clock",
        steps: [
          "Klicke auf die Uhr rechts in der Taskleiste und öffne den Tab „World Clock“.",
          "Wechsle zwischen „Map“ und „List“ und fahre mit der Maus über eine Hauptstadt, um ihre Ortszeit zu sehen und ob heute dort ein Arbeitstag ist.",
          "Klicke mit der rechten Maustaste auf eine Hauptstadt und wähle „Visiting“, um ihre Uhrzeit im Infobereich anzuzeigen, oder „Set as home“.",
        ],
        callout: {
          title: "Nur Normalzeit",
          body: "Die Zeittabelle kennt keine Sommerzeitregeln, daher können die Uhrzeiten im Sommer um eine Stunde abweichen.",
        },
      },
    ],
  },
  {
    slug: "themes-and-appearance",
    title: "Designs und Erscheinungsbild",
    group: "Desktop",
    summary: "Wähle ein Design, passe seine Teile an und teile es.",
    apps: ["control-panel"],
    sections: [
      {
        heading: "Ein Design wählen",
        steps: [
          "Start › Settings, dann „Themes“ in der linken Liste.",
          "Klicke im Tab „Library“ auf ein Design. Zur Auswahl stehen Elara Dark, Elara Light, Midnight Glass, Fjord, Ember, Forest, Paper und High Contrast.",
          "Öffne „Save & Share“ und klicke auf „Save as My Theme“. Die Beschriftung lautet „Saved as your theme: sign in again to see it“ (als dein Design gespeichert: melde dich erneut an, um es zu sehen).",
          "Melde dich ab und wieder an, um es zu sehen.",
        ],
        callout: {
          title: "Wirkt ab der nächsten Anmeldung",
          body: "Der Editor arbeitet mit einem lokalen Entwurf. Die laufende Sitzung behält das Design, mit dem sie gestartet wurde, bis du dich erneut anmeldest. Live-Vorschau und sofortiges Anwenden stehen auf der Roadmap.",
        },
      },
      {
        heading: "Teile anpassen",
        steps: [
          "Klicke auf der Seite Themes auf „Customise Parts“.",
          "Gehe mit den Pfeilen durch die Gruppen Desktop, Login, Windows, Controls und Icons.",
          "Bearbeite Surface, Text, Accent, Muted, Background Alpha, Opacity und die Eckenradien eines Teils. Mit „Restore Field“ oder „Revert Draft“ machst du Änderungen rückgängig.",
        ],
        paragraphs: ["Alpha reicht von 0 bis 255, sodass du Bereiche für den Glas-Look durchscheinend machen kannst."],
      },
      {
        heading: "Ein Design teilen",
        steps: [
          "Klicke unter „Save & Share“ auf „Export Preset“. Das Design wird nach ~/elara-theme.css geschrieben.",
          "Verschicke die Datei. Wer sie bekommt, speichert sie als ~/elara-theme.css und klickt auf „Import Preset“, dann auf „Save as My Theme“.",
        ],
        paragraphs: ["Design-Dateien sind auf 16 KB begrenzt."],
      },
      {
        heading: "Hintergrundbild",
        paragraphs: [
          "Eine Seite für das Hintergrundbild gibt es noch nicht. Um ein eigenes Bild zu verwenden, kopiere ein PNG in deinen Home-Ordner und lege ~/.config/background.json im selben Aufbau wie /etc/background.json an, mit deinem Bild unter desktop › default › image. Melde dich erneut an, damit es angewendet wird.",
        ],
      },
    ],
  },
  {
    slug: "performance-and-motion",
    title: "Leistung und Bewegung",
    group: "Desktop",
    summary: "Visuelle Effekte gegen Last abwägen, das Maskottchen anzeigen, Bewegung reduzieren.",
    apps: ["control-panel", "desktop-mascot"],
    sections: [
      {
        heading: "Settings › Performance",
        bullets: [
          "Alpha renderer: schaltet das Alpha-Subsystem (Transparenz) des Fenstermanagers ein oder aus.",
          "Live previews: Fenstervorschauen in der Taskleiste.",
          "Mascot: zeigt das Desktop Mascot bei der Anmeldung an.",
          "Reduce motion: Alles, was nur zur Schau animiert ist, bleibt still. Heute berücksichtigt das nur das Maskottchen.",
        ],
        paragraphs: [
          "Die Zeile „Mode:“ zeigt „Full visuals“, wenn Alpha-Renderer und Live-Vorschauen beide eingeschaltet sind, sonst „Low impact“. Änderungen werden sofort in ~/.config/desktop_prefs.json gespeichert.",
        ],
      },
      {
        heading: "Ressourcenschonend arbeiten",
        steps: ["Start › Settings › Performance.", "Entferne die Häkchen bei „Alpha renderer“ und „Live previews“. Der Modus zeigt „Low impact“."],
      },
    ],
  },
  {
    slug: "language-and-keyboard",
    title: "Sprache und Tastatur",
    group: "Desktop",
    summary: "Wähle deine Sprachen, regionalen Formate und deine Tastaturbelegung.",
    apps: ["control-panel"],
    sections: [
      {
        heading: "24 Sprachen",
        paragraphs: [
          "Elara OS wird in den 24 Amtssprachen der EU ausgeliefert: Bulgarisch, Dänisch, Deutsch, Englisch, Estnisch, Finnisch, Französisch, Griechisch, Irisch, Italienisch, Kroatisch, Lettisch, Litauisch, Maltesisch, Niederländisch, Polnisch, Portugiesisch, Rumänisch, Schwedisch, Slowakisch, Slowenisch, Spanisch, Tschechisch und Ungarisch. Jeder Benutzer wählt seine eigene, und eine Änderung erreicht jede App ohne Neustart.",
        ],
      },
      {
        heading: "Deine Sprache ändern",
        steps: [
          "Start › Settings › „Language & Keyboard“ › „Languages“.",
          "Klicke auf „Add…“, wähle eine Sprache und dann eine Region (oder „Any region“).",
          "Schiebe sie mit „Move up“ an die erste Stelle und klicke dann auf „Apply“. Der Status lautet „Applied and saved“.",
        ],
        paragraphs: ["Deine Liste kann bis zu acht Sprachen enthalten; Apps verwenden die erste davon, die sie mitbringen."],
      },
      {
        heading: "Formate und Tastatur",
        steps: [
          "Öffne „Formats“, um ein Gebietsschema zu wählen und Live-Vorschauen von Date, Time, Number und File size zu sehen.",
          "Öffne „Keyboard“, klicke auf die Belegungsauswahl und wähle eine von 30 Belegungen oder „Automatic (country layout)“, dann „Apply“.",
        ],
      },
      {
        heading: "Zu den Standardwerten zurückkehren",
        steps: ["Klicke auf „Use system default“."],
        callout: {
          title: "Gut zu wissen",
          body: "Die Einstellungen werden in ~/.config/locale.json gespeichert. Der Anmeldebildschirm folgt dem Systemstandard, weil sich noch niemand angemeldet hat. Sprachen mit Schrift von rechts nach links werden nicht ausgeliefert.",
        },
      },
    ],
  },
  {
    slug: "mobile-desktop",
    title: "Der mobile Desktop",
    group: "Desktop",
    summary: "Elara vom Handy aus nutzen: Startbildschirm, Zurück, Start und Zuletzt.",
    sections: [
      {
        heading: "Was das ist",
        paragraphs: [
          "Ein Handy meldet sich am selben Elara-Rechner und mit demselben Konto an wie ein Computer, daher sind deine Apps und Dateien dieselben. Nur der Desktop ist anders: ein Startbildschirm mit einer Kachel pro App, und jede App, die du öffnest, füllt den Bildschirm zwischen einer Statusleiste und einer Navigationsleiste.",
        ],
      },
      {
        heading: "Vom Handy aus verbinden",
        steps: [
          "Sorge dafür, dass der Elara-Rechner einen Eintrag in Elara Tunnels für den Remote-Desktop hat, mit TLS.",
          "Öffne die App Elara Remote, gib Serveradresse und Port ein und schalte TLS ein.",
          "Verbinde dich. Ein Bildschirm in Handygröße passt nicht zum Standard-Desktop, daher bekommt die App den mobilen Desktop angeboten und verbindet sich damit neu.",
          "Melde dich wie gewohnt auf der Anmeldekarte an.",
        ],
        callout: {
          title: "Noch im Test",
          body: "Die Android-App lief bisher nur in einem Emulator. Videostreams spielt sie noch nicht ab.",
        },
      },
      {
        heading: "Zurechtfinden",
        bullets: [
          "Tippe auf eine Kachel des Startbildschirms, um die App zu starten. Bis zu 20 Kacheln werden angezeigt.",
          "Start legt alle Apps weg und zeigt die Kacheln. Die Apps laufen weiter.",
          "Zurück legt die vorderste App weg und zeigt die darunter oder den Startbildschirm.",
          "Zuletzt listet die laufenden Apps auf. Tippe auf eine, um sie nach vorn zu holen, oder auf ihr X, um sie zu beenden. Hier findest du auch das Abmelden.",
          "Die Schaltfläche Keyboard oben rechts öffnet die Bildschirmtastatur. Langes Drücken ist ein Rechtsklick.",
        ],
      },
      {
        heading: "Aktuelle Grenzen",
        paragraphs: [
          "Manche Apps behalten ihr Desktop-Layout und werden am Rand abgeschnitten, und eine App ohne Layout für ein Handy sagt das und öffnet sich nicht. Zum Drehen des Handys musst du dich neu verbinden.",
        ],
      },
    ],
  },
  {
    slug: "setting-up-elara",
    title: "Elara, deine Assistentin, einrichten",
    group: "Desktop",
    summary: "Melde dich mit Claude an, wähle ein Modell und stelle deine erste Frage.",
    apps: ["elara-assistant", "desktop-mascot", "control-panel"],
    sections: [
      {
        heading: "Was du brauchst",
        paragraphs: [
          "Elara verwendet dein eigenes Konto in der Claude Console (OAuth-Anmeldung oder ein API-Schlüssel), eine funktionierende Netzwerkverbindung und den Zertifikatsspeicher des Systems. Die Nutzung wird über das Console-Konto dieser Organisation abgerechnet.",
        ],
      },
      {
        heading: "Anmelden",
        steps: [
          "Start › Settings und wähle „Elara“ in der linken Liste.",
          "Klicke auf „Sign in with Claude“. Der Status zeigt „Sign-in link copied“.",
          "Füge den Link in einen Browser ein, melde dich an, wähle eine Organisation und kopiere den Code, den die Seite anzeigt.",
          "Klicke zurück in Settings auf „Paste code“. Der Status wechselt zu „Signing in…“ und dann zu „Signed in“.",
        ],
        paragraphs: ["Lieber ein API-Schlüssel? Kopiere einen aus der Console und klicke auf „Paste API key“."],
      },
      {
        heading: "Ein Modell wählen und fragen",
        steps: [
          "Wähle in Settings › Elara unter „Model“: Opus 5.5, Sonnet 5.5 oder Haiku 5.5.",
          "Öffne Start › Elara oder klicke auf das Symbol im Infobereich oder auf das Maskottchen.",
          "Tippe eine Frage und drücke Enter oder klicke auf „Ask“.",
        ],
        callout: {
          title: "Vorerst nur Antworten",
          body: "Elara erklärt und antwortet. Sie bedient das Betriebssystem noch nicht für dich. Es gibt eine Agenten-Schnittstelle, über die genehmigte KI-Agenten Apps steuern können – immer hinter einer Abfrage „Allow AI access?“ –, aber sie wartet noch auf einen Live-Test.",
        },
      },
    ],
  },
];

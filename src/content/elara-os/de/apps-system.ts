import type { App } from "../types";

/** System-, Entwickler- und Sicherheits-Apps. Quelle: elara-os epa/app, master 36742b3a8 (12. Dezember 2026). */
export const systemApps: App[] = [
  {
    slug: "software-centre",
    name: "Software Centre",
    category: "System",
    tagline: "Apps durchsuchen, installieren, aktualisieren und entfernen sowie Systemversionen von Elara OS installieren.",
    summary:
      "Ein Fenster im Stil eines App-Stores, das die Pakete im lokalen Repository neben den installierten auflistet. Es ist das freundliche Gesicht des eos-Installers und des Update-Dienstes: Jede Installation erfordert eine gültige Signatur, und ein fehlgeschlagenes Update wird auf die vorherige Version zurückgesetzt.",
    launch: "Start › System › Software Centre",
    distribution: "bundled",
    features: [
      "Drei Seiten: Discover, Installed und Updates, mit Suchfeld und Seitenumschaltung",
      "Eine Karte pro App mit Name, Version, Größe und einer Schaltfläche Install / Update / Installed / Local only",
      "Update all, das die verfügbaren Updates nacheinander abarbeitet und beim ersten Fehler stoppt",
      "Ein Banner für System-Updates auf der Seite Updates („Elara OS update available“, „Update system“)",
      "Installationen verwenden nur signierte .eos-Pakete (--require-signed); ein verändertes oder unsigniertes Paket wird abgelehnt",
      "Updates bestehen aus Entfernen + Installieren, mit automatischer Rückkehr zur zwischengespeicherten vorherigen Version, falls die neue Installation fehlschlägt",
      "Offene Fenster der App werden zuerst zum Schließen aufgefordert, damit ein Update einer laufenden App nicht die Dateien unter den Füßen wegzieht",
      "Pakete des System-Images können nicht entfernt werden",
    ],
    status: "partial",
    statusNote:
      "Installieren, Aktualisieren, Entfernen und Signaturprüfungen wurden auf einem laufenden Gast erprobt. Abfragen zu Abhängigkeiten, die Anzeige von Prüfung/Bewertung, Installationen pro Benutzer und der vollständige Update-Manager sind noch nicht gebaut.",
    tasks: [
      { title: "Das Software Centre öffnen", steps: ["Klicke auf Start, dann auf „System“ und dann auf „Software Centre“."] },
      {
        title: "Eine App installieren",
        steps: [
          "Öffne das Software Centre und wähle in der linken Liste „Discover“. Optional kannst du in „Search apps“ tippen.",
          "Klicke auf der Karte der App auf „Install“.",
          "Wenn die Zeile „Admin password“ erscheint, gib das Administratorpasswort ein und klicke auf „OK“.",
          "Warte, bis die Statuszeile „Installed“ anzeigt. Klicke auf „Refresh“, falls sich die Karte noch nicht geändert hat.",
        ],
        note: "Ein neuer Verzeichniseintrag kann verspätet aufgelistet werden; die App versucht es bis zu 12-mal erneut und bittet dich dann, Refresh zu drücken.",
      },
      {
        title: "Eine App oder alle Apps aktualisieren",
        steps: [
          "Wähle in der linken Liste „Updates“.",
          "Klicke auf einer Karte auf „Update“ oder oben auf der Seite auf „Update all“.",
          "Gib auf Nachfrage das Administratorpasswort ein und klicke dann auf „OK“.",
        ],
      },
      {
        title: "Eine App entfernen",
        steps: [
          "Wähle „Installed“ und klicke auf der Karte der App auf „Remove“.",
          "Gib das Administratorpasswort ein und klicke auf „OK“.",
          "Wenn „The app is still open: close it, then remove it again“ erscheint, schließe die App und versuche es erneut.",
        ],
      },
      {
        title: "Eine Systemversion von Elara OS installieren",
        steps: [
          "Wähle „Updates“. Wenn das Banner „Elara OS update available“ anzeigt, klicke auf „Update system“.",
          "Gib auf Nachfrage das Administratorpasswort ein. Apps, die die Version verändert, werden zum Schließen aufgefordert: Speichere deine Arbeit und schließe sie, wenn die Einblendung dich darum bittet.",
          "Nach Abschluss zeigt die Statuszeile „System updated: restart apps to use it“.",
        ],
      },
    ],
    limits: [
      "Der Text ist vorerst nur auf Englisch.",
      "Hashen und Schreiben innerhalb der VM sind langsam: Ein kleines Paket installiert sich in etwa 10 Sekunden, eine App von mehreren Megabyte kann viele Minuten brauchen.",
      "Die Liste wird aus einem lokalen Zwischenspeicher gelesen, den der Update-Dienst alle 15 Minuten mit dem Paketserver abgleicht. Den Server legst du in Settings › Updates fest.",
      "Der Repository-Index ist auf 96 Pakete begrenzt.",
    ],
  },
  {
    slug: "elara-ide",
    name: "Elara IDE",
    category: "Development",
    tagline: "Code-Editor, Git-Client, Projekt-Tracker und Build-Werkzeug für Elara-Apps.",
    summary:
      "Ein von VS Code inspiriertes Entwicklungsfenster für Elara OS: Datei-Explorer, Editor mit Reitern und Syntaxhervorhebung, Versionskontrolle, Zertifikatsverwaltung und Build-Ausgabe an einem Ort. Es baut Elara-Apps mit der nativen E-Toolchain.",
    launch: "Start › Development › Elara IDE",
    distribution: "bundled",
    features: [
      "Aktivitätsleiste mit den Ansichten Explorer, Source Control, Auto Project und Certificates",
      "Editor mit Reitern, Zeilennummern, Syntaxhervorhebung, Auswahl, Zwischenablage, Rückgängig/Wiederholen und automatischem Einrücken",
      "Assistent New Project für Projekte der Arten GUI-Anwendung, LLM-Assistent, Kommandozeile, Systemdienst, 2D-Spiel und 3D-Spiel; ein Systemdienst-Projekt meldet sich bei der Installation beim Dienstverwalter an",
      "Build-Aktion, die den Projekt-Builder ausführt und die Ausgabe im Bereich Build Output zeigt",
      "Ansicht Source Control, die die echte git-Kommandozeile steuert: Staging-Status, Commit, Pull, Push und Fetch",
      "Project Manager: ein Aufgaben-Tracker mit Status, Priorität, Kategorien und Filtern",
      "Ansicht Certificates für Signier-Identitäten von Entwicklern (erstellen, anfordern, installieren, widerrufen, exportieren)",
      "Befehlspalette mit Ctrl+Shift+P",
      "Auto Project und ein Bereich Agents für KI-gestützte Arbeit an Aufgaben",
    ],
    status: "working",
    statusNote:
      "Editor, Projekte, Git-Ansicht, Build und der Assistent für neue Projekte funktionieren (Assistent und Build wurden am 07.11.2026 live verifiziert). Der Bereich Agents ist eine Attrappe, Ausführen und Debuggen sind geplant.",
    tasks: [
      {
        title: "Ein neues Projekt anlegen",
        steps: [
          "Start › Development › Elara IDE.",
          "Klicke auf dem Willkommensbildschirm auf New Project oder wähle File › New Project.",
          "Gib einen Projektnamen ein (Kleinbuchstaben und Ziffern, bis zu 16) und wähle mit Up/Down eine Art.",
          "Drücke Enter oder klicke auf „Create“. Das Projekt wird nach ~/Projects/<name> geschrieben und öffnet sich im Explorer.",
        ],
      },
      {
        title: "Ein bestehendes Projekt öffnen",
        steps: [
          "Wähle File › Open Project.",
          "Navigiere mit der Zeile „..“ und durch Klicken auf Ordner, bis die Auswahl „Project found“ meldet (der Ordner muss epa_config.json enthalten).",
          "Klicke auf „Open“.",
        ],
      },
      {
        title: "Eine Datei bearbeiten und speichern",
        steps: [
          "Klicke im Projektbaum auf eine Datei, um sie in einem Reiter zu öffnen.",
          "Bearbeite sie und drücke dann Ctrl+S (oder File › Save).",
          "Bei einem neuen, unbenannten Reiter fragt File › Save As nach einem Dateinamen; klicke auf „OK“.",
        ],
      },
      {
        title: "Das Projekt bauen",
        steps: [
          "Öffne ein Projekt und einen Datei-Reiter und wähle dann Build › Build oder drücke Ctrl+B.",
          "Lies das Ergebnis im Bereich Build Output: „Build succeeded“ oder „Build failed“.",
        ],
      },
      {
        title: "Änderungen mit git committen",
        steps: [
          "Öffne die Ansicht Source Control über die Aktivitätsleiste.",
          "Gib eine Nachricht in „Commit message“ ein und klicke auf „Commit“ (Änderungen müssen vorher gestaget sein).",
          "Nutze bei Bedarf „Push“, „Pull“ oder „Fetch“.",
        ],
        note: "Wenn das Projekt kein Git-Repository ist, zeigt die Ansicht „No repository in this project.“",
      },
      {
        title: "Eine Signier-Identität für Entwickler erstellen",
        steps: [
          "Öffne die Ansicht Certificates.",
          "Gib einen Namen in „Name for Create / Request“ ein und klicke auf „Create“.",
          "Beachte das Banner „MOCK PKI: not trusted for real“.",
        ],
      },
    ],
    limits: [
      "Noch kein Ausführen oder Debuggen, und Builds lassen sich nicht abbrechen.",
      "Ctrl+B funktioniert nur, solange ein Datei-Reiter geöffnet ist.",
      "Bildlaufleisten unterstützen nur Springen per Klick; Scrollen mit dem Mausrad oder Ziehen des Schiebers gibt es noch nicht.",
      "Der Explorer-Baum aktualisiert sich nicht automatisch.",
      "Die IDE braucht einen Bildschirm von mindestens 800 × 440. Auf einem Handy zeigt sie „IDE has no layout for this display.“ und schließt sich.",
      "Entwicklerzertifikate stammen von einer Attrappen-Zertifizierungsstelle und sind nicht wirklich vertrauenswürdig.",
    ],
  },
  {
    slug: "security-test-centre",
    name: "Security Test Centre",
    category: "Security",
    tagline: "Führe Live-Sicherheitsproben gegen das laufende Betriebssystem aus und sieh PASS / FAIL mit Belegen.",
    summary:
      "Eine Selbsttest-App. Jede Probe versucht etwas, das ein Angreifer oder eine fehlerhafte App tun würde – etwa einen Puffer überlaufen lassen, eine Absenderidentität fälschen oder eine privilegierte Operation anfordern – und prüft, dass das Betriebssystem das unterbindet und weiterläuft.",
    launch: "Start › System › Security Test Centre",
    distribution: "bundled",
    features: [
      "Etwa 75 aktive Proben in 21 Kategorien (Speicherüberlauf, Zugriff außerhalb der Grenzen, Absenderidentität, Rechteausweitung, Dateisystem-ACL und mehr)",
      "Jede Probe läuft in einem frischen Wegwerfprozess; PASS erfordert genau den erwarteten Fehler und eine anschließende gesunde Anfrage",
      "Ansichten Report und Description für jeden Test: Belege gegenüber der vollständigen Erklärung",
      "Steuerelemente „Run all tests“, „Run again“ und „Cancel“ sowie ein Kontrollkästchen Archived tests",
      "Ein Scan auf Validierungslücken über alle installierten ausführbaren Dateien",
      "Descriptor-Fuzzing in isolierten Gästen (kann in manchen Builds deaktiviert sein)",
    ],
    status: "partial",
    statusNote:
      "Die grafische Oberfläche und der Runner lassen sich bauen, und die Prüfungen auf dem Host bestehen. Die Live-Ausführung des vollständigen Probensatzes auf dem Desktop steht noch aus, und die Ergebnisse beschreiben nur diese Proben; sie sind keine Zertifizierung des Systems.",
    tasks: [
      {
        title: "Einen Test ausführen",
        steps: [
          "Start › System › Security Test Centre.",
          "Wähle in der linken Liste eine Kategorie (mit Previous / Next blätterst du durch die Kategorien).",
          "Klicke auf eine Test-Schaltfläche, zum Beispiel „Write overflow“ unter Memory overflow, und lies das Ergebnis im Berichtsbereich.",
        ],
      },
      {
        title: "Eine Reihe von Tests ausführen",
        steps: ["Klicke auf „Run all tests“. Mit „Cancel“ hältst du an."],
        note: "Ob dabei alle Kategorien oder nur die sichtbare ausgeführt werden, ist noch nicht bestätigt.",
      },
      {
        title: "Nachlesen, wozu ein Test da ist",
        steps: ["Wähle einen Test aus und dann den Radiobutton „Description“. Mit „Report“ kehrst du zu den Belegen zurück."],
      },
      { title: "Einen Test erneut ausführen", steps: ["Wähle den Test aus und klicke auf „Run again“."] },
      { title: "Archivierte Tests ansehen", steps: ["Setze das Häkchen bei „Archived tests“."] },
    ],
    limits: [
      "Berichte liegen nur für die Dauer der Sitzung im Speicher der App.",
      "Proben erschöpfen nie den Speicher des Hosts und lösen keine Fehler aus, die das System anhalten.",
      "Hängende Proben werden nach 120 Sekunden aufgeräumt.",
    ],
  },
  {
    slug: "firewall",
    name: "Firewall",
    category: "Security",
    tagline: "Den im Netzwerk-Kernel eingebauten Paketfilter ansehen und bearbeiten.",
    summary:
      "Ein Paketfilter im Stil von iptables, der im Netzwerk-Kernel sitzt, sodass kein Programm ihn umgehen kann. Für normale Benutzer öffnet sich das Fenster schreibgeschützt; „Unlock“ startet es mit Administratorrechten neu.",
    launch: "Start › System › Firewall",
    distribution: "bundled",
    features: [
      "Ketten INPUT und OUTPUT, Regeln werden der Reihe nach geprüft, danach greift die Policy der Kette (ACCEPT oder DROP)",
      "Abgleich nach Protokoll, Schnittstelle, Quell- und Zieladresse, Ports oder Portbereichen sowie Verbindungszustand (NEW, ESTABLISHED, RELATED)",
      "Ziele: ACCEPT, DROP, REJECT und LOG",
      "Paket- und Bytezähler pro Regel und pro Kette, jede Sekunde aktualisiert",
      "Steuerelemente zum Nach-oben- und Nach-unten-Verschieben, Löschen, Leeren und Zurücksetzen der Zähler",
      "Verbindungsverfolgung für den Abgleich nach Zustand",
      "Ein Kommandozeilen-Zwilling iptables (iptables -A, -I, -D, -R, -C, -F, -P, -Z, -L, -S)",
    ],
    status: "working",
    statusNote: "Der Regelabgleich ist mit Unit-Tests gegen ein iptables-Orakel geprüft. Regeln überstehen einen Neustart noch nicht.",
    tasks: [
      {
        title: "Die Regeln ansehen",
        steps: [
          "Start › System › Firewall. Ein normaler Benutzer sieht „Read-only: Unlock to change“.",
          "Wähle im Dropdown „Chain“ INPUT oder OUTPUT.",
        ],
      },
      {
        title: "Entsperren, um Regeln zu ändern",
        steps: [
          "Klicke auf „Unlock“. Der Status zeigt „Asking gsudo for root…“.",
          "Gib im Fenster „Run as root“ dein Passwort ein und klicke auf „Launch“.",
          "Die Firewall öffnet sich erneut mit „Administrator: changes allowed“.",
        ],
      },
      {
        title: "Eine Regel hinzufügen",
        steps: [
          "Wähle unter „Add a rule“ Chain, Target, Protocol und Interface; fülle Source, Destination und Ports nach Bedarf aus (leer bedeutet beliebig).",
          "Klicke auf „Add rule“. Der Status zeigt „Rule added“ oder einen Fehler wie „Ports need TCP or UDP“.",
        ],
        note: "Die Tabelle fasst bis zu 64 Regeln.",
      },
      {
        title: "Die Standard-Policy ändern",
        steps: ["Wähle im Policy-Dropdown ACCEPT oder DROP und klicke auf „Set policy“."],
      },
      {
        title: "Eine Regel umsortieren oder löschen",
        steps: ["Klicke in der Tabelle auf eine Regel und dann auf „Move up“, „Move down“ oder „Delete rule“."],
      },
    ],
    limits: [
      "Beim Booten ist die Tabelle leer und jede Policy ist ACCEPT; Regeln gehen beim Neustart verloren.",
      "Keine nat- oder mangle-Tabellen, keine benutzerdefinierten Ketten und keine negierten Abgleiche.",
      "Die Verbindungsverfolgung hat keine Zeitüberschreitungen, und noch wird nichts als RELATED eingestuft.",
    ],
  },
  {
    slug: "run-as-root",
    name: "Run as root (gsudo)",
    category: "Security",
    tagline: "Das kleine Fenster, das nach deinem Passwort fragt, bevor eine App Administratorrechte erhält.",
    summary:
      "Die Erhöhung auf Administratorrechte ist in Elara OS immer ausdrücklich. Entweder führst du im Terminal einen Befehl mit sudo aus, oder eine App öffnet das Fenster „Run as root“. Beide prüfen, ob dein Konto in /etc/sudoers eingetragen ist, authentifizieren dein Passwort und bitten erst dann die Prozessbefugnis, das Ziel als root zu starten.",
    launch: "Öffnet sich automatisch, zum Beispiel über die Schaltfläche „Unlock“ der Firewall",
    distribution: "bundled",
    features: [
      "Fenster „Run as root“ mit den Feldern Target, Password und Status und einer Schaltfläche Launch",
      "Prüft die sudoers-Datei und authentifiziert gegen das Benutzerregister",
      "Der vollständige Pfad des auszuführenden Programms wird angezeigt, über mehrere Zeilen umbrochen und nie gekürzt",
      "Start-Token sind nur einmal verwendbar",
      "Klare Statusmeldungen: „Not sudoer“, „Bad password“, „Launched as root“",
      "Mehrere falsche Passwörter hintereinander sperren das Konto für eine Weile; das setzt die Benutzerautorität durch, nicht das Fenster",
      "Derselbe Ablauf wird von sudo im Terminal und von der Zeile Admin password im Software Centre genutzt",
    ],
    status: "working",
    statusNote: "Wird vom Software Centre und von der Firewall live genutzt.",
    tasks: [
      {
        title: "Eine App mit Unlock-Funktion erhöhen",
        steps: [
          "Klicke auf die Schaltfläche „Unlock“ der App, zum Beispiel in der Firewall.",
          "Gib in „Run as root“ dein Passwort in „Password“ ein und klicke auf „Launch“.",
          "„Status“ zeigt „Launched as root“.",
        ],
      },
      {
        title: "Einen Befehl im Terminal als root ausführen",
        steps: [
          "Öffne das Terminal, gib sudo <command> ein (zum Beispiel sudo iptables -L) und drücke Enter.",
          "Gib bei „[sudo] password:“ dein Passwort ein.",
        ],
      },
    ],
    limits: [
      "Benutzernamen sind auf 16 Bytes begrenzt, Passwörter auf 128 Bytes.",
      "Einen Benutzer zu /etc/sudoers hinzuzufügen geschieht durch Bearbeiten der Datei; eine Oberfläche dafür wurde nicht gefunden.",
    ],
  },
  {
    slug: "evc-designer",
    name: "EVC Designer",
    category: "Development",
    tagline: "Grafiken im Elara Vector Container (.evc) bearbeiten, angefangen mit dem Mauszeiger-Theme.",
    summary:
      "Ein kleiner Editor für das eigene Vektorgrafikformat des Betriebssystems. In der Praxis bearbeitet er Mauszeiger-Dateien: Wähle einen Mauszeiger, füge Formen hinzu, verschiebe ihre Kontrollpunkte auf einem Raster und speichere.",
    launch: "Start › Development › Designer",
    distribution: "bundled",
    features: [
      "Mauszeiger-Liste: Default, Pointer, Hand, IBeam, Text, Move, Crosshair, Wait, EW Resize, NS Resize, All Scroll",
      "Eine Zeichenfläche von 32 × 32 Einheiten mit einer Rasterlinie alle vier Zellen und Punktgriffen",
      "Formen Line, Square, Circle und Triangle hinzufügen; Kontrollpunkte durch Klick auf eine Zelle verschieben",
      "Anweisungsliste und ein Bereich Properties",
      "Speichern, Neuladen und ein Schutz „Unsaved: close again to discard“",
    ],
    status: "partial",
    statusNote:
      "Der Bearbeitungsablauf funktioniert. Formen werden als Kästen vorangezeigt statt gerastert, nur 14 Anweisungen werden aufgelistet, und in der Oberfläche wurde keine Bearbeitung von Farbe oder Rahmen gefunden.",
    tasks: [
      {
        title: "Einen Mauszeiger bearbeiten",
        steps: [
          "Start › Development › Designer.",
          "Klicke in der Liste „Cursors“ auf einen Mauszeiger-Namen. Die Auswahl lädt ihn, und ungespeicherte Änderungen werden verworfen.",
          "Klicke auf „Add Line“, „Add Square“, „Add Circle“ oder „Add Tri“, wähle die Form unter „Instructions“, wähle eine Punkt-Schaltfläche (P0 bis P3) und klicke auf eine Zelle der Zeichenfläche.",
          "Klicke auf „Save“. Der Status zeigt „Saved“.",
        ],
      },
      {
        title: "Mit ungespeicherten Änderungen schließen",
        steps: ["Klicke auf die Schließen-Schaltfläche des Fensters. Es warnt „Unsaved: close again to discard“; schließe erneut, um zu verwerfen."],
      },
    ],
    limits: [
      "Dokumente sind auf 8 KB begrenzt.",
      "Speichern schreibt in die Dateien des System-Mauszeiger-Themes; welche Berechtigungen dafür nötig sind, ist noch nicht bestätigt.",
    ],
  },
  {
    slug: "ui-forms-test",
    name: "UI Forms Test",
    category: "Development",
    tagline: "Eine Nachweis-App für die deklarative Formular-Pipeline: JSON-Formular hinein, natives Fenster heraus.",
    summary:
      "Ein Fenster, das durch ein JSON-Formular beschrieben und in E-Code erzeugt wird. Es erprobt Texteingaben, ein Passwortfeld, Schaltflächen, eine Liste und ein mehrzeiliges Textfeld. Es ist ein Entwicklertest und keine App für Endbenutzer.",
    launch: "Start › Development › UI Test",
    distribution: "bundled",
    features: [
      "Felder Name und Password mit Live-Längenanzeige",
      "Schaltflächen Greet, Clear, Lock name und Close",
      "Eine Liste (Alpha, Beta, Gamma) und eine Anzeige „Last event“",
      "Schrift-Schnelltests: Pangramm, Unterschneidungspaare, gemischte Breiten",
      "Ein mehrzeiliger Bereich Notes mit Zeilenumbruch und Bytezähler",
      "Ein zweites, einspaltiges Layout für Handy-Sitzungen (handheld): dasselbe Programm wählt sein Layout nach dem Bildschirm, auf dem es sich öffnet",
    ],
    status: "working",
    statusNote: "Eine Entwickler-Test-App; sie speichert keine dauerhaften Daten.",
    tasks: [
      {
        title: "Das Formular-Toolkit ausprobieren",
        steps: [
          "Start › Development › UI Test.",
          "Gib einen Namen in „Name“ ein und klicke auf „Greet“.",
          "Klicke auf einen Listeneintrag (Alpha, Beta oder Gamma) und beobachte „Last event“.",
        ],
      },
      {
        title: "Das Handy-Layout ansehen",
        steps: [
          "Verbinde dich von einem Handy aus (zum Beispiel mit der App Elara Remote für Android), damit die Sitzung den Handy-Startbildschirm nutzt.",
          "Tippe auf dem Startbildschirm auf UI Test. Die Überschrift lautet „Forms test: handheld, touch“ und die Widgets stehen in einer Spalte.",
        ],
      },
    ],
  },
  {
    slug: "graphics-probe",
    name: "Graphics Probe",
    category: "System",
    tagline: "Eine Diagnose, die das Dekodieren von Bildern und Schriften durchgängig prüft.",
    summary:
      "Öffnet die Logo-Dateien des Systems und die Standardschrift, steuert die Module für PNG, JPEG, BMP und TrueType an und meldet jeden Dekodierschritt. Es ist eine Diagnose für Betriebssystem-Entwickler, ohne Widget-Oberfläche.",
    launch: "Start › System › Graphics Probe",
    distribution: "bundled",
    features: [
      "Dekodiert PNG-, JPEG- und BMP-Header und meldet Größe, Farbtyp und Farbtiefe",
      "Rastert ein Glyph über die TrueType-Tabellen directory, cmap, loca und glyf",
      "Gibt nummerierte Frames aus, die der Host lesen kann",
    ],
    status: "partial",
    statusNote: "Entwickler-Diagnose. Sie wird beim Booten nicht gestartet und zeigt nichts, worauf ein Benutzer reagieren müsste.",
    tasks: [],
  },
];

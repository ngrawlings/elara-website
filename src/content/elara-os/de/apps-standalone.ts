import type { App } from "../types";

/**
 * Eigenständige Apps: außerhalb des Betriebssystem-Baums gebaut, als signierte .eos-Pakete ausgeliefert und nie vorinstalliert.
 * Quelle: standalone-apps/*, abgeglichen mit master 36742b3a8 (12. Dezember 2026).
 */
export const standaloneApps: App[] = [
  {
    slug: "elara-word",
    name: "Elara Word",
    category: "Everyday",
    tagline: "Eine Textverarbeitung mit A4-Drucklayout, DOCX-Speichern/-Öffnen und PDF-Export.",
    summary:
      "Das erste Projekt einer eigenständigen App: ein echter seitenbasierter Dokumenteditor, geschrieben in E. Er zeichnet A4-Seiten mit Rändern von einem Zoll auf einem grauen Schreibtisch, speichert echte DOCX-Dateien und exportiert PDF.",
    launch: "Start › Office › Elara Word",
    distribution: "standalone",
    features: [
      "A4-Seiten im Drucklayout mit Cursor, Tippen, Enter, Backspace/Delete, Pfeiltasten, Home/End, Page Up/Down und wortweisem Springen mit Ctrl",
      "Fett, kursiv, unterstrichen und durchgestrichen; Schriftgröße; Ausrichtung links, zentriert, rechts und Blocksatz; UTF-8-Text",
      "Menüs File und Format mit einer Werkzeugleiste: New, Open, Save, B, I, U, Ausrichtung, Export PDF",
      "Save schreibt eine echte DOCX-Datei, und Open liest sie wieder ein (Absätze, Ausrichtung, Textabschnitte und Formatierung)",
      "Export PDF schreibt eine Datei im Format PDF 1.4",
      "Mitgelieferte Schriften: DejaVu, Liberation Serif/Sans/Mono, Carlito und Caladea",
    ],
    status: "partial",
    statusNote:
      "Eine funktionierende einfache Textverarbeitung, live auf einem Elara-OS-Image verifiziert. Von Industriestandard ist sie weit entfernt: Tabellen, Bilder, Formatvorlagen, Listen, Kopfzeilen, Rechtschreibprüfung und Rückgängig-Verlauf sind alle noch offen.",
    tasks: [
      {
        title: "Elara Word installieren",
        steps: [
          "Öffne das Software Centre und suche „Elara Word“ unter Discover.",
          "Klicke auf „Install“, gib das Administratorpasswort ein und klicke auf „OK“.",
          "Oder im Terminal mit einem lokalen Paket: sudo eos install word.eos",
        ],
      },
      {
        title: "Ein Dokument schreiben und speichern",
        steps: [
          "Start › Office › Elara Word.",
          "Schreibe auf der Seite; nutze die Schaltflächen B, I und U und die Ausrichtungsschaltflächen.",
          "Klicke auf Save (oder File › Save). Document.docx wird in deinen Ordner Documents geschrieben, und der Status zeigt „Saved to Documents“.",
        ],
      },
      {
        title: "Ein gespeichertes Dokument öffnen",
        steps: ["Klicke auf Open (oder File › Open). Document.docx wird aus deinem Ordner Documents wieder eingelesen."],
      },
      {
        title: "Als PDF exportieren",
        steps: ["Wähle File › Export › PDF oder klicke auf Export PDF.", "Der Status zeigt „PDF saved to Documents“."],
      },
    ],
    limits: [
      "Der Dateiname ist fest (Document.docx und Document.pdf), also immer nur ein Dokument gleichzeitig; eine Dateiauswahl gibt es noch nicht.",
      "Keine Tabellen, Bilder, Formatvorlagen, Listen, Kopf- oder Fußzeilen, Rechtschreibprüfung oder Änderungsverfolgung.",
      "Die Installation ist in der VM langsam: Ein Paket von mehreren Megabyte braucht Minuten zur Verifikation und noch länger zum Entpacken.",
    ],
  },
  {
    slug: "elara-sheets",
    name: "Elara Sheets",
    category: "Everyday",
    tagline: "Eine Tabellenkalkulation mit mehreren Tabellenblättern, Bearbeitungsleiste, 13 Diagrammtypen und CSV-Export.",
    summary:
      "Eine frühe Tabellenkalkulation in E: ein Raster mit Spaltenbuchstaben und Zeilennummern, aktive Zelle, Auswahlbereiche, Namensfeld und Bearbeitungsleiste, mehrere benannte Tabellenblätter und Diagramme, die aus einer Auswahl erstellt werden.",
    launch: "Start › Office › Elara Sheets",
    distribution: "standalone",
    features: [
      "Raster mit Auswahlbereichen (A1:C4), Namensfeld und Bearbeitungsleiste",
      "Zellwerte sind IEEE binary64; boolesche Werte TRUE und FALSE",
      "Bis zu 255 benannte Tabellenblätter mit Reitern und einem Menü Sheet: einfügen, löschen, umbenennen, nächstes und vorheriges",
      "13 Diagrammtypen: Säulen, gestapelte und 100-%-Säulen, Balken, Linie, gestapelte Linie, Fläche, gestapelte Fläche, Kreis, Ring, Punkt (XY) und Punkt mit Linien",
      "Statusleiste mit Summe, Mittelwert und Anzahl der Auswahl",
      "CSV-Export (RFC 4180) des aktiven Tabellenblatts",
    ],
    status: "partial",
    statusNote:
      "Raster, Diagramme und CSV-Export funktionieren. Formelauswertung, XLSX, Open/Save und PDF-Export sind noch nicht verfügbar (diese Menüpunkte zeigen „Not available yet“).",
    tasks: [
      {
        title: "Daten eingeben und ein Diagramm erstellen",
        steps: [
          "Start › Office › Elara Sheets.",
          "Klicke auf Zellen und gib Werte ein; drücke Enter oder Tab, um weiterzugehen.",
          "Wähle die Daten aus und dann Insert › Chart und einen Diagrammtyp.",
        ],
      },
      {
        title: "Ein Tabellenblatt als CSV exportieren",
        steps: [
          "Wähle File › Export › CSV.",
          "Die Datei wird als <Name des Tabellenblatts>.csv in deinen Ordner Documents geschrieben, zum Beispiel „Sheet1.csv saved to Documents“.",
        ],
      },
      {
        title: "Tabellenblätter verwalten",
        steps: ["Nutze das Menü Sheet, um Tabellenblätter einzufügen, umzubenennen, zu löschen oder zu wechseln, oder klicke auf einen Blattreiter."],
        note: "Namen von Tabellenblättern sind höchstens 31 Zeichen lang und dürfen : \\ / ? * [ ] nicht enthalten.",
      },
    ],
    limits: [
      "Noch keine Formeln: Die Bearbeitungsleiste zeigt nur den eingegebenen Zelltext.",
      "Keine Zahlenformate, kein Sortieren oder Filtern und keine Interoperabilität mit XLSX/ODS.",
    ],
  },
  {
    slug: "elara-studio-3d",
    name: "Elara Studio 3D",
    category: "Creative",
    tagline: "Ein 3D-Designstudio, in dem ein Mensch und Claude gemeinsam Szenen bauen – in seinen ersten Stufen.",
    summary:
      "Jede Szene soll als Testfall für die Elara 3D IR gespeichert werden, den Operationsstrom, den sowohl der Software-Renderer des Fenstermanagers als auch die Vulkan-Pipeline des Remote-Desktop-Clients ausführen. Heute hat es die Ansichtsfenster-Stufen des Plans: ein Ansichtsfenster, eine kleine Auswahl an Objekten und Auswählen per Klick.",
    launch: "Startschlüssel studio3d (ein Eintrag im Start-Menü ist noch nicht registriert)",
    distribution: "standalone",
    features: [
      "Ein Ansichtsfenster von 560 × 440 mit Seitenleiste; die App sendet einen 3D-IR-Datensatz an den Fenstermanager, der ihn rastert",
      "Ausgangsszene mit Bodenebene, Quader, Kugel und gerichtetem Licht; Lambert-Schattierung mit Rückseitenentfernung",
      "Orbit-Kamera: Ziehen mit linker oder mittlerer Taste umkreist, Ziehen mit rechter Taste verschiebt, Mausrad und +/− zoomen, R setzt zurück",
      "Füge einen Quader (B), eine Kugel (S) oder eine Ebenenkachel (P) hinzu; Delete entfernt die Auswahl",
      "Klicke auf ein Objekt, um es auszuwählen; ausgewählt wird, was gezeichnet ist, auf dem Bildschirm des Rechners wie in einer Remote-Sitzung",
      "Ein Bodenraster unter der Szene",
      "Mehrere Studio-Fenster können nebeneinander laufen",
    ],
    status: "partial",
    statusNote:
      "Die Ansichtsfenster-Stufen eines gestuften Plans, im November 2026 live laufend gesehen. Speichern und Laden von Szenen, Gliederungs- und Eigenschaftenbereich, ein Transformations-Gizmo und die Zusammenarbeit mit Claude sind spätere Stufen und nicht ausgeliefert.",
    tasks: [
      {
        title: "Dich umsehen und Objekte hinzufügen",
        steps: [
          "Installiere das Paket org.elara.studio3d aus dem Software Centre oder mit sudo eos install.",
          "Ziehe zum Umkreisen, ziehe mit der rechten Maustaste zum Verschieben, scrolle zum Zoomen oder klicke auf „Reset view“.",
          "Drücke B, S oder P (oder nutze die Schaltflächen), um einen Quader, eine Kugel oder eine Ebenenkachel hinzuzufügen. Das neue Objekt ist ausgewählt.",
          "Klicke auf ein Objekt, um es auszuwählen, oder auf den Hintergrund, um die Auswahl aufzuheben. Drücke Delete (oder klicke auf „Delete“), um die Auswahl zu entfernen.",
        ],
      },
    ],
    limits: [
      "Höchstens 24 Objekte („Scene full“) und ein IR-Datensatz von 16 KB.",
      "Benötigt einen Fenstermanager, der die Widget-Art 3D IR kennt, sonst zeichnet das Ansichtsfenster nichts.",
    ],
  },
  {
    slug: "elara-tor",
    name: "Elara Tor",
    category: "Internet",
    tagline: "Ein nativer Tor-Client in E: SOCKS5 und Onion-Dienste, in einem privaten Testnetz.",
    summary:
      "Ein Hintergrunddienst, der sich über Verzeichnisautoritäten initialisiert, einen Circuit mit drei Hops aufbaut und SOCKS5-Verbindungen darüber leitet. Er kann als Client v3-Onion-Dienste erreichen und bis zu zwei selbst hosten. Eine eigene grafische Oberfläche hat er nicht.",
    launch: "Dienst: sudo service start tor",
    distribution: "standalone",
    features: [
      "Verarbeitung von Konsens und Mikrodeskriptoren, ntor-Handshake, TLS-1.2-Verbindung zum Guard, SENDME-Flusskontrolle",
      "SOCKS5 CONNECT zu einer IPv4-Adresse oder einem Hostnamen, mit Namensauflösung am Exit, damit kein DNS abfließt",
      "Onion-Dienst-Client für .onion-Adressen mit 56 Zeichen",
      "Hostet bis zu zwei v3-Onion-Dienste aus torrc-Zeilen oder über die Control-Panel-Seite Tunnels",
      "Der Initialisierungsfortschritt wird an das System gemeldet; der Browser und Elara Tunnels können ihn nutzen",
    ],
    status: "partial",
    statusNote:
      "Verifiziert in einem privaten Netz aus unveränderten Tor-Relays: Initialisierung in unter zehn Sekunden und unversehrte Datenübertragung. Das öffentliche Tor-Netz wurde noch nicht ausprobiert, daher sollte er noch nicht als Anonymisierungswerkzeug genutzt werden.",
    tasks: [
      {
        title: "Den Dienst installieren und starten",
        steps: [
          "Installiere das Paket mit sudo eos install org.elara.tor-0.1.0.eos (oder aus dem Software Centre).",
          "Lege /var/lib/tor/torrc mit DirAuthority-Zeilen an (und optional einem SocksPort).",
          "Führe sudo service start tor aus.",
        ],
        note: "Es gibt keine eingebaute Liste von Verzeichnisautoritäten; ohne torrc lehnt der Dienst jede Verbindung ab. Der Dienst wird manuell gestartet und startet nicht beim Booten.",
      },
      {
        title: "Über Tor surfen",
        steps: [
          "Stelle sicher, dass der Dienst läuft.",
          "Klicke im Browser auf die Routen-Schaltfläche, sodass sie Tor statt „direct“ zeigt.",
          "Lade eine Seite, auch .onion-Adressen.",
        ],
      },
    ],
    limits: [
      "Verarbeitet höchstens 64 Relays pro Anfrage – genug für ein Testnetz, aber weit unter der Größe des öffentlichen Netzes.",
      "Keine bandbreitengewichtete Pfadauswahl, keine dauerhaften Guards, keine Circuit-Isolation und keine Client-Autorisierung für Onion-Dienste.",
      "Der Durchsatz ist durch die VM begrenzt, in Tests etwa 7 KiB/s.",
    ],
  },
  {
    slug: "elara-tunnels",
    name: "Elara Tunnels",
    category: "Internet",
    tagline: "Dauerhafte verschlüsselte TCP-Tunnel mit geschichtetem Verschlüsselungsstapel, TLS-1.3-Server-Tunneln und einer Control-Panel-Seite.",
    summary:
      "Ein Paket installiert den Dienst tunneld und eine Settings-Seite namens Tunnels. Ein Tunnel ist entweder ein Server (nimmt Verbindungen an, authentifiziert sie und leitet sie an ein lokales Ziel weiter) oder ein Client (lauscht lokal und verpackt jede Verbindung in einen verschlüsselten Tunnel). Ein Server-Tunnel kann auch Standard-TLS 1.3 sprechen; so kommen Elara-Dienste ins Netz.",
    launch: "Settings › Tunnels",
    distribution: "standalone",
    features: [
      "Authentifizierung pro Tunnel: vorab geteilter Schlüssel, asymmetrisch (ephemeres P-256-ECDH mit Ed25519-Identitäten) oder hybrid",
      "Eine bis vier geordnete Verschlüsselungsschichten aus aes128-ctr, aes128-gcm, sha256-ctr und hmac-sha256, mit mindestens einer authentifizierenden Schicht",
      "TLS-1.3-Server-Tunnel: Gewöhnliche Clients wie curl oder ein Webbrowser erreichen einen Dienst, der selbst nur auf dem Rechner lauscht",
      "Wiederholte, verworfene oder umsortierte Frames beenden die Sitzung",
      "Eine Ed25519-Identität pro Dienst, angezeigt als Identity key",
      "Optionales Leiten eines Client-Tunnels über Elara Tor und Veröffentlichen eines Server-Tunnels als Onion-Dienst",
      "Control-Panel-Seite mit Reload, Tunnel-Seiten, Verkehrs- und Fehlerzählern und einem Editor für den Verschlüsselungsstapel",
    ],
    status: "working",
    statusNote:
      "Ein getesteter Prototyp: live auf einem gebooteten Gast verifiziert, mit Daten bis 1 MB durch verkettete Tunnel und live bedienter Control-Panel-Seite. Über TLS-Server-Tunnel wird der Provisioning-Server per HTTPS erreicht. Der Durchsatz ist niedrig, weil die Kryptografie in der VM läuft.",
    tasks: [
      {
        title: "Installieren und die Seite öffnen",
        steps: [
          "Installiere mit sudo eos install org.elara.tunnels-0.1.3.eos (oder aus dem Software Centre). Der Dienst startet sofort und bei jedem Booten.",
          "Öffne Start › Settings und wähle in der linken Liste „Tunnels“.",
        ],
      },
      {
        title: "Tunnel konfigurieren",
        steps: [
          "Bearbeite /var/lib/tunnels/tunnels.json (bis zu 16 Tunnel).",
          "Drücke in Settings › Tunnels auf „Reload“.",
          "Tausche die öffentlichen Identitätsschlüssel zwischen beiden Enden aus und verwende auf beiden denselben Authentifizierungsmodus und Verschlüsselungsstapel.",
        ],
        note: "Das Anlegen eines ganz neuen Tunnels über die grafische Oberfläche ist nicht dokumentiert; Tunnel fügst du hinzu, indem du die JSON-Datei bearbeitest.",
      },
    ],
    limits: [
      "Höchstens 16 Tunnel und 64 gleichzeitige Sitzungen; nur IPv4.",
      "Ungefähr 40 KiB/s durch einen Tunnel, weniger mit GCM oder verketteten Stapeln.",
      "Bestehende Sitzungen behalten nach einer Änderung ihren alten Stapel.",
    ],
  },
  {
    slug: "local",
    name: "Local",
    category: "Everyday",
    tagline: "Chat und gemeinsame Projekt-Boards für alle, die sich am selben Rechner anmelden.",
    summary:
      "Ein Intranet für einen Elara-Rechner mit mehreren Benutzern. Ein Hub-Dienst besitzt alle Kanäle, Nachrichten und Dateien; jeder Benutzer startet ein Client-Fenster. Der Hub liest die Identität jedes Aufrufers aus dem von der VM gestempelten Absender, sodass sich kein Benutzer als ein anderer ausgeben kann.",
    launch: "Startschlüssel local (ein Eintrag im Start-Menü ist noch nicht registriert)",
    distribution: "standalone",
    features: [
      "Ein globaler Raum #, Gruppen und Direktunterhaltungen mit Zählern für Ungelesenes",
      "New group, Message, Add member und Leave",
      "Nachrichten bis 400 Bytes, eigene Nachrichten lassen sich bearbeiten und löschen",
      "Anhänge bis 2 MB mit Bildvorschauen; klicke auf einen, um ihn in ~/Downloads zu speichern",
      "Projekt-Boards, die Gruppenmitglieder teilen: Karten, Spalten, Zuständige und Fälligkeitsdaten, mit Verschieben per Ziehen",
    ],
    status: "partial",
    statusNote:
      "Chat, Anhänge und Boards sind gebaut und in der VM auf dem Host geprüft, aber die App wurde noch nicht auf einem gebooteten Elara OS ausgeführt. Betrachte sie als nicht durchgängig funktionsfähig.",
    tasks: [
      {
        title: "Local installieren und öffnen",
        steps: [
          "Führe als Administrator sudo eos install org.elara.local-0.1.2.eos aus.",
          "Jeder Benutzer öffnet Local über seinen Startschlüssel; einen Eintrag im Start-Menü kannst du bei Bedarf von Hand in ~/.config/start_menu.json hinzufügen.",
        ],
      },
      {
        title: "Eine Unterhaltung beginnen",
        steps: [
          "Wähle links einen Kanal oder klicke auf „Message“ und gib einen Benutzernamen ein.",
          "Schreibe in das Nachrichtenfeld und klicke auf „Send“ (Enter sendet; Shift+Enter fügt eine neue Zeile ein).",
        ],
      },
    ],
    limits: [
      "Nichts verlässt den Rechner: Es ist kein Netzwerk-Chat.",
      "Der Hub liefert die letzten 4096 Nachrichten über alle Kanäle; jeder Benutzer kann davon bis zu 1024 und 256 Anhänge halten („You hold your share; wait a bit“).",
      "Seitenweiser Verlauf, Checklisten auf Karten und Kommentar-Threads stehen noch aus.",
    ],
  },
  {
    slug: "provisioning-server",
    name: "Elara Provisioning Server",
    category: "System",
    tagline: "Das Elara-Paket-Repository: speichert jede veröffentlichte Version und liefert Updates aus.",
    summary:
      "Ein eigenständiger Dienst, geschrieben in E. Er speichert jede Version jedes .eos-Pakets, indiziert sie, führt ein Register der Paket- und Kernel-IDs und stellt eine HTTP-REST-API bereit, einschließlich des Update-Protokolls und der Kanäle für Systemversionen. Der erste Server entsteht, indem sein Paket von Hand installiert wird; andere Rechner beziehen dann Apps von ihm.",
    launch: "Dienst: elara.service.provisioning",
    distribution: "standalone",
    features: [
      "Veröffentlichen mit Signaturprüfung; der erste Signierende besitzt eine Paket-ID, und Versionen sind unveränderlich",
      "Herunterladen nach ID und Version oder nach SHA-256, gestreamt",
      "Update-Protokoll, das eine ganze Transaktion mit Abhängigkeiten, Artefakt-URLs, Hashes und Installationsreihenfolge plant",
      "Kanäle für Systemversionen, Befunde zu Validierungslücken, Rückrufe und signierte Rückrufhinweise",
      "Nur anhängender, CRC-geschützter Speicher mit inhaltsadressierten Blobs",
      "HTTPS über einen Elara-Tunnels-TLS-Tunnel davor; standardmäßig lauscht der Server selbst nur auf dem Rechner",
      "Lange Prüfungen von Uploads können später antworten: Ein Client, der darum bittet, erhält eine Upload-Nummer und fragt das Ergebnis ab",
      "Ein /healthz-Endpunkt",
    ],
    status: "partial",
    statusNote:
      "Die Engine ist gegen einen Referenzplaner verifiziert, und der Server ist live auf einer eigenen virtuellen Festplatte gelaufen; ein Live-Test eines Systemupdates betreibt ihn hinter einem Elara-Tunnels-TLS-Tunnel. Er bearbeitet immer nur eine Anfrage gleichzeitig.",
    tasks: [
      {
        title: "Einen Paketserver einrichten",
        steps: [
          "Baue das Paket mit dem Provisioning-Build-Werkzeug.",
          "Installiere es von Hand mit eos install <bundle> --require-signed auf einem Rechner mit konfiguriertem Netzwerk.",
          "Stelle einen Elara-Tunnels-TLS-Tunnel davor und prüfe es mit einem HTTPS-GET auf /healthz durch den Tunnel.",
        ],
      },
    ],
    limits: [
      "Kein eigenes TLS: HTTPS kommt vom Elara-Tunnels-TLS-Tunnel davor.",
      "Paketauflösung und Entwickler-Endpunkte sind zurückgestellt.",
    ],
  },
];

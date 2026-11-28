import type { Library, PlatformTopic, Service } from "../types";

export const platformTopics: PlatformTopic[] = [
  {
    slug: "authorities",
    title: "Das Design aus Befugnissen",
    summary:
      "Elara OS ist ein System im Mikrokernel-Stil, geschrieben in E und kompiliert nach EPA, dem Befehlssatz des Elara-Prozessors. Jeder Betriebssystemdienst ist ein eigenständiges Programm, eine sogenannte Befugnis (authority), die genau eine Ressource besitzt.",
    points: [
      "Befugnisse teilen keinen Speicher. Sie tauschen typisierte, größenbegrenzte Nachrichten aus, und ihre Namen sehen aus wie elara.os.filesystem oder elara.os.tcp.",
      "Jede Befugnis deklariert eine ACL der zulässigen Absender. Wege zwischen Befugnissen werden dynamisch gewährt – nur wenn beide Enden registriert sind und der Weg dem Befugnisbaum folgt.",
      "Die VM stempelt jede Nachricht mit der Prozess-ID und der Besitzer-ID des echten Absenders, sodass ein Benutzerprozess niemals eine uid in einer Nutzlast behaupten kann.",
      "Sensible Absender sind zusätzlich an ihren Startpfad gebunden: Die Installationsbefugnis handelt nur für das echte /usr/bin/eos, das als root läuft.",
      "Globaler gemeinsamer Speicher enthält veröffentlichte Statusdatensätze, die Apps unter ACL-Regeln lesen können, etwa die Uhrzeit.",
    ],
    status: "working",
    analogy:
      "Eine Stadt aus Ämtern mit jeweils nur einer Aufgabe: Eines führt das Grundbuch, eines die Poststelle, eines den Ausweisschalter. Sie verkehren nur über standardisierte Formulare, und ein Pförtner an der Tür prüft, ob ein Besucher für das gewünschte Amt auf der Liste steht.",
  },
  {
    slug: "boot",
    title: "Startablauf",
    summary:
      "Der Host liest die virtuelle Festplatte, der Boot-Code der Firmware findet das eigentliche Kernel-Image auf der ext4-Root-Partition, und das Betriebssystem fährt seine Befugnisse und den Anmeldebildschirm hoch.",
    points: [
      "Der Host startet aus einem NVRAM-Image im TPM-Stil und entpackt die Firmware erst, nachdem das virtuelle TPM die Hashes von Firmware und Zertifikat verifiziert hat.",
      "Die Firmware liest die GPT, registriert Partitionen und Blockgeräte, hängt das ext4-Root-Dateisystem ein und streamt /boot/elara/kernel.bin über das Block-IO.",
      "Der nachgeladene Kernel startet die Laufzeit-Befugnisse, hängt die Laufzeit-Dateisysteme ein und startet HID und die Shell. Die Shell startet zuerst die Anmelde-App, dann den Desktop.",
      "Systemkomponenten liegen in /elara/system/, im Besitz des Kernels und schreibgeschützt.",
      "Das System startet mit 1280 × 720 bei 60 Hz, zusammengesetzt vom Fenstermanager.",
    ],
    status: "working",
    analogy:
      "Wie ein PC-BIOS, das das Betriebssystem auf der Festplatte findet – nur dass sich das BIOS zuerst gegenüber einem virtuellen Sicherheitschip verifiziert und der Kernel über denselben ext4-Treiber gelesen wird, den das Betriebssystem später nutzt.",
  },
  {
    slug: "processes",
    title: "Prozesse",
    summary: "Die Prozessbefugnis ist die einzige Stelle, die Programme startet, auflistet und beendet und sich merkt, aus welcher Datei jedes stammt.",
    points: [
      "Programme sind gepackte ELXPE001-Executables. Ein Start öffnet die Datei über die Dateisystem-Befugnis, lädt sie vor, registriert eine PID und setzt den Besitzer, den der vertrauenswürdige Startpfad gewählt hat.",
      "Kindprozesse erben den Besitzer des Elternprozesses. Ein root-Startpfad kann einen Besitzer mit weniger Rechten wählen – so entsteht die Shell eines Benutzers, ohne jemals root zu sein.",
      "Die Signaturen ausführbarer Dateien werden vor jedem Start geprüft: Eine ungültige Signatur wird immer abgelehnt, und unsignierte Images sind nur unter einer Systemrichtlinie erlaubt.",
      "Apps werden per Schlüssel über ein Manifest und einen Startindex gestartet.",
      "Ein Prozess kann einen Fehler-Handler registrieren; behebbare Fehler lassen sich parken und fortsetzen.",
      "Ein Hypervisor-Grundbaustein (hvrun) führt einen Befehl isoliert in einer Gruppe aus.",
    ],
    status: "working",
  },
  {
    slug: "io",
    title: "IO-Befugnisse",
    summary: "Die der Hardware zugewandte Hälfte des Betriebssystems: Jede Ressource hat eine Befugnis, möglichst nah am virtuellen IO-Chipsatz auf dem Host.",
    points: [
      "Frame IO besitzt die Anzeige. Der Fenstermanager setzt Fenster, Taskleiste und Mauszeiger zusammen und übergibt dem Host ein fertiges RGB24-Bild.",
      "HID IO leitet Tastatur, Maus und andere Eingaben an das fokussierte Fenster weiter, wobei Tastaturbelegungen und Tottasten einmal für alle Apps angewendet werden.",
      "Block IO ist die einzige Befugnis, die mit Rohblöcken arbeitet. Partition IO liest die GPT. Die Dateisystem-Befugnis ergänzt ext4 und eine Klasse von Objekten im Besitz des Kernels, die selbst root nicht ändern kann.",
      "Stream IO überbrückt gerahmte Pakete zum Host. Darauf sitzen der Netzwerk-Controller sowie die TCP-, UDP- und DNS-Befugnisse, mit einer Firewall im Netzwerk-Kernel.",
      "Ein USB-Kanal bringt Geräte vom Host herein, und sichere Geräte fügen einen versiegelten AES-128-GCM-Kanal hinzu, dessen Schlüssel aus dem TPM stammt.",
      "Dokumentierte Grenzen: Schreibvorgänge von höchstens 512 Bytes pro Anfrage, kein fsync, noch kein ext4-Journal und kein IPv6.",
    ],
    status: "working",
    analogy:
      "Ein Containerhafen: Block IO ist der Kran, der nur Container bewegt, Partition IO der Lageplan des Hafengeländes, das Dateisystem das Lagerverzeichnis und der Netzwerk-Stack das Straßennetz mit eigenem Zollamt.",
  },
  {
    slug: "registry",
    title: "Registry- und Richtlinien-Befugnisse",
    summary: "Die Richtlinien-Befugnisse oberhalb der IO-Schicht entscheiden, wer ein Benutzer ist, wer was darf und wie Zufallszahlen und Installationen behandelt werden.",
    points: [
      "Die Benutzerbefugnis hält die Kontodatenbank, verifiziert Passwörter, verwaltet Gruppen und gesperrte Dienstkonten (Dienst-uids 200 bis 999, Menschen ab 1000).",
      "Die Entropiebefugnis mischt den Generator des Hosts, die Uhr, einen persistenten Seed und Timer-Jitter und ist die einzige Quelle für Schlüsselmaterial für Apps.",
      "Die Installationsbefugnis führt die Schreibvorgänge aus, die eos auf Objekten im Besitz des Kernels braucht – aber nur für root, wenn das echte eos läuft.",
      "Die Hypervisor-Befugnis beantwortet privilegierte Aufrufe eines Gastes innerhalb einer isolierten Gruppe und lehnt alle anderen ab.",
      "Ein reiner Kernel-Besitzer steht über root und besitzt Manifeste, den Startindex, die App-Verzeichnisse und /elara/system, schreibgeschützt.",
      "Die Sicherheitsbefugnis ist ein Platzhalter, der noch keine Anfrage bedient, und der durchsuchbare Registry-Baum ist ein Entwurf, keine Funktion.",
    ],
    status: "partial",
  },
  {
    slug: "packages",
    title: "Pakete: .eos und das Installationsprogramm",
    summary:
      "Eine .eos-Datei ist ein einzelnes gzip-komprimiertes tar-Archiv mit der App und einem Installationsskript, run.es, geschrieben in Elara Script. Das Installationsprogramm spielt es ohne Abhängigkeitskonflikte ein und protokolliert genau, was es getan hat.",
    points: [
      "run.es ist ein kleines deklaratives Skript: bundle, name, version, kind, ein elara-Kompatibilitätsbereich sowie Blöcke on install und on uninstall mit copy, register und echo.",
      "Es läuft in einer Sandbox und darf nur sein eigenes Verzeichnis berühren sowie das, was die register-Befehle freigeben: app, menu, service, panel und user.",
      "Versionen haben die Form MAJOR.MINOR.PATCH mit Bereichen wie >=1.2.0 <2.0.0. Eine Abhängigkeit wird systemweit installiert, wenn sie kompatibel ist, sonst in das eigene Verzeichnis der App.",
      "Archive werden vor dem Entpacken streng geprüft: nur reguläre Dateien, keine Links, keine Geräte, kein .. und keine absoluten Pfade.",
      "Bundles lassen sich mit Ed25519 signieren, Post-Quanten-Signaturen sind optional zuschaltbar, und --require-signed lehnt unsignierte Bundles ab.",
      "Entwicklerwerkzeuge: eos_pack, elara_dev new, build, pack und publish sowie Vorlagen für GUI-, LLM-, Befehls-, Dienst-, 2D- und 3D-Spiel-Apps.",
    ],
    status: "working",
    analogy:
      "Ein Frachtcontainer mit Packliste: Die Liste sagt, wohin jedes Teil gehört, und der Hafeninspektor prüft die Siegel und notiert jedes benutzte Regal.",
  },
  {
    slug: "updates",
    title: "Updates und Rückrufe",
    summary: "Ein Update-Dienst im Besitz von root plant Updates gegenüber dem Paketserver, hält einen lokalen Cache und bearbeitet Sicherheitsrückrufe. System-Updates sind separate signierte Releases.",
    points: [
      "Der Dienst erstellt selbst eine Planungsanfrage für bis zu acht Komponenten, und der Server antwortet mit einer Transaktion samt Abhängigkeiten, Artefakt-URLs, Hashes und Installationsreihenfolge.",
      "Er spiegelt den Paketserver zwei Minuten nach dem Start und danach alle fünfzehn Minuten in ein lokales Repository.",
      "Vor einem Update werden laufende Apps so zum Schließen aufgefordert, wie es ihre Schließen-Schaltfläche tut; nichts wird gewaltsam beendet.",
      "System-Releases sind signiert, monoton nummeriert, damit sie nicht zurückgerollt werden können, und werden mit einem A/B-Kernel-Slot und einem Probestart eingespielt.",
      "Eine bestätigte Validierungslücke führt dazu, dass der Server diese Version vom Netz nimmt und einen signierten Rückruf ausgibt, den Geräte im Hintergrund abholen.",
    ],
    status: "partial",
  },
  {
    slug: "provisioning",
    title: "Bereitstellungsserver",
    summary: "Die einzige maßgebliche Quelle für Software und System-Releases, geschrieben in E und installiert wie jede andere App.",
    points: [
      "Speichert jede veröffentlichte Version dauerhaft, nur anhängend, mit CRC-geschützten Datensätzen und inhaltsadressierten Blobs.",
      "Indiziert nach Paket, Version, Kernel-ID und Entwicklerzertifikat und führt ein Register, das verhindert, dass zwei Anbieter denselben Kernel-Namen verwenden.",
      "Bedient über HTTP Veröffentlichung, Download, Update-Planung, Kanäle für System-Releases, Befunde und Rückrufe.",
      "Geplant: eine Paketart „Profil“, damit ein neuer Client vom Server aus eingerichtet werden kann – mit OS-Kanal, Apps, Netzwerk, Hostname und Konto.",
    ],
    status: "partial",
  },
  {
    slug: "host",
    title: "Wie Elara OS heute läuft",
    summary: "Elara OS läuft in einer virtuellen Maschine auf einem Linux-Host. Auslieferbares Elara-Silizium für den direkten Betrieb auf der Hardware gibt es noch nicht.",
    points: [
      "Der C++-Host ist eine einfache Vulkan-Oberfläche, die das Anzeigefenster besitzt, die EPA-VM startet, Block-IO gegen virtuelle Laufwerks-Images bedient, Eingaben einspeist, USB weiterreicht und das Netzwerk anzapft.",
      "Ein virtueller IO-Chipsatz in Python stellt rohes Block-IO und das Takt-Routing bereit.",
      "Die Laufzeit libElaraParallelAssembly stellt die VM, den Befehlssatz und den E-Compiler bereit, mit Tests auf Gleichheit mit der Hardware. Ein VHDL-Backend existiert als Paritätsziel.",
      "Ein Launcher für Endbenutzer und ein Appliance-ISO auf Buildroot-Basis starten in QEMU und VirtualBox direkt in den Launcher. Ein Profil von einem Server zu wählen und einen fertigen Desktop zu erhalten, ist noch unvollständig.",
      "Ein Frontpanel-Fenster bietet vor dem Start die Schaltflächen Config und Disk: Anzahl der Kerne, Netzwerkadapter und den Laufwerkssatz.",
    ],
    status: "working",
  },
  {
    slug: "app-types",
    title: "Für Elara OS entwickeln",
    summary: "Vier vom Benutzer erweiterbare Arten ausführbarer Programme, alle gepackte EPA-Executables, die von der Prozessbefugnis gestartet werden und über typisierte Nachrichten mit Befugnissen sprechen.",
    points: [
      "GUI-App: per Startschlüssel gestartet, zeichnet als Formulare beschriebene Widgets und empfängt Eingaben über einen Eingangs-Router.",
      "CLI-Befehl: von der Shell oder einer SSH-Befehlssitzung gestartet, schreibt auf stdout und stderr und endet mit einem Exit-Ereignis.",
      "Systemdienst: vom Dienstmanager gestartet, langlebig und meist mit veröffentlichtem, größenbegrenztem Status.",
      "Control-Panel-Erweiterung: ein Werkzeug ohne eigene Oberfläche, dessen Zustand das Control-Panel-Fenster zeichnet, registriert mit register panel.",
      "Beginne mit elara_dev new oder dem Assistenten File › New Project der IDE. Es gibt kein Framework: Die Dokumentation zeigt den rohen Prozessvertrag plus die Registrierung, die jede Art braucht.",
      "Drei Änderungsgeschwindigkeiten: ein Hot-Update einer App in eine laufende VM, ein nativer Neubau mit VM-Neustart und ein vollständiger Neubau der Festplatte, der Konten und Daten erhält.",
    ],
    status: "working",
  },
  {
    slug: "status",
    title: "Ehrlicher Stand",
    summary: "Was Elara OS heute von sich behaupten kann – und was nicht.",
    points: [
      "Es startet in einer VM bis zu einem Anmeldebildschirm und Desktop, mit Fenstermanager, Shell, Terminal, Browser, IDE, Firewall-App, Software Centre und Control Panel.",
      "Es hat eine Architektur aus Befugnissen mit expliziten Wegen und von der VM gestempelter Absenderidentität, eine ext4-Befugnis und IPv4-Netzwerk mit TCP, UDP, DNS, DHCP und einer Firewall.",
      "Es hat ein Paketsystem mit Installationsskripten in der Sandbox, versiegelten App-Verzeichnissen und Signaturen sowie einen darauf aufbauenden Paketserver und ein Software Centre.",
      "Noch nicht zutreffend: Die Hürde für sichere Updates, die eine öffentliche Alpha voraussetzt, ist nicht erreicht, die Signatur-Wurzeln sind Attrappen (Mock), der Update-Verkehr läuft über unverschlüsseltes HTTP, und es gibt weder IPv6 noch einen TLS-Server noch echtes Silizium.",
      "Installation und Datei-IO sind in der VM langsam, daher dauern große Bundles Minuten.",
      "Word und Sheets sind in einem frühen Stadium, Studio 3D ist in Stufe 1, Local ist noch nicht auf einem gebooteten Betriebssystem gelaufen, und Tor wurde nur in einem privaten Netz erprobt.",
    ],
    status: "partial",
  },
];

export const services: Service[] = [
  {
    name: "service_manager",
    summary: "Der Supervisor beim Systemstart.",
    details: [
      "Liest /etc/services.json (bis zu 4096 Bytes und 16 Dienste), startet Boot-Dienste nacheinander als ihren konfigurierten Benutzer und wiederholt Fehlschläge nach der konfigurierten Verzögerung.",
      "Wird von Hand mit dem Befehl service gesteuert.",
    ],
    status: "working",
  },
  {
    name: "sshd",
    summary: "Ein SSH-Server mit interaktiver Shell, Befehlsausführung und SFTP.",
    details: [
      "Startet beim Systemstart. Die Konfiguration ist /etc/ssh/sshd.json: port (Standard 22), password_authentication und public_key_authentication.",
      "Ein Host-Schlüssel unter /etc/ssh/ssh_host_ed25519_key ist erforderlich. Schlüssel pro Benutzer kommen in ~/.ssh/authorized_keys.",
      "Nur Ed25519, mit AES-128-CTR und HMAC-SHA256.",
    ],
    status: "working",
  },
  {
    name: "http_server",
    summary: "Ein einfacher HTTP/1.0-Webserver mit virtuellen Hosts, statischen Dateien und dynamischen Routen.",
    details: [
      "Wird nicht beim Systemstart gestartet. Starte ihn mit sudo service start http_server; er lauscht auf Port 80.",
      "Liefert /var/www/<host> aus, dann Platzhalter-Verzeichnisse, dann /var/www/default. Eine Standard-Website ist im Image enthalten.",
      "Dynamische Routen führen ein Handler-Binary aus dem Dokumentstamm aus. Kein HTTPS – halte ihn also hinter der Firewall, sofern du ihn nicht bewusst veröffentlichen willst.",
    ],
    status: "partial",
  },
  {
    name: "remote_desktop",
    summary: "Jeder sich verbindende Client bekommt seinen eigenen Relay-Prozess, Fenstermanager und seine eigene Desktop-Sitzung.",
    details: [
      "Startet beim Systemstart und lauscht auf TCP-Port 5959.",
      "Ein Prototyp: Der Transport ist weder verschlüsselt noch authentifiziert, also tunnele ihn über SSH oder sperre ihn per Firewall.",
    ],
    status: "partial",
  },
  {
    name: "network_manager",
    summary: "Konfiguriert eth0 per DHCP oder mit statischer Adresse und hält die Lease aktuell.",
    details: [
      "Die Konfiguration ist /etc/networking/interfaces.json: Modus, Adresse, Präfix, Gateway, MTU und Wiederholungssekunden. Standard sind DHCP, Präfix 24 und MTU 1500.",
      "Die Seite Settings › Network und die Befehle dhcp, ip und arp setzen darauf auf.",
      "Eine Schnittstelle plus Loopback; nur IPv4.",
    ],
    status: "working",
  },
  {
    name: "update",
    summary: "Plant Updates, hält den lokalen Paket-Cache aktuell und bearbeitet Sicherheitsrückrufe.",
    details: [
      "Sendet Update-Pläne an den Paketserver und spiegelt ihn alle fünfzehn Minuten nach /var/lib/elara/repository.",
      "Prüft zwei Minuten nach dem Start, alle sechs Stunden und bei jedem Sitzungsbeginn auf Rückrufe.",
      "Heute nur unverschlüsseltes HTTP.",
    ],
    status: "partial",
  },
  {
    name: "indexed_records",
    summary: "Der systemweite dauerhafte Key-Value-Datensatzspeicher.",
    details: [
      "Ein nur anhängendes Journal mit CRC32C-geprüften Frames; die Wiederherstellung schneidet einen unvollständigen letzten Frame ab.",
      "Schlüssel sind 1 bis 32 Bytes lang, Werte bis zu 512 Bytes pro Nachricht. Noch kein Löschen und keine Verdichtung, und die SQL-Schicht existiert nur für Tabellen im Arbeitsspeicher.",
    ],
    status: "working",
  },
  {
    name: "desktop_manager_registry",
    summary: "Ermittelt, welches Paar aus Anmeldung und Desktop installiert ist, damit die Shell es nicht fest einprogrammieren muss.",
    details: ["Heute gibt es nur das Standardpaar; ein Paar für Mobilgeräte ist zurückgestellt."],
    status: "working",
  },
];

export const libraries: Library[] = [
  { name: "archive", summary: "Deflate, gzip mit CRC-Prüfungen, ein ZIP-Leser und -Schreiber und ein ustar-tar-Leser mit Pfadvalidierung. Grundlage für .eos-Bundles, PNG, git und Office-Dateien." },
  { name: "bmp, jpeg, png", summary: "Bilddecoder, die als eigene Kernel laufen. PNG ist der vollständige Decoder; das Dekodieren von JPEG-Headern ist bestätigt." },
  { name: "browser", summary: "Die Web-Engine: HTML-Baumaufbau, CSS-Kaskade und Layout, Webfonts einschließlich WOFF, SVG-Boxen, Laden von Bildern und ein Skript-DOM als Brücke zu EJS." },
  { name: "chart", summary: "Ein Diagrammmodell und Renderer im Excel-Stil: gruppierte, gestapelte und 100-%-Säulen und -Balken, Linie, Fläche, Kreis, Ring und Streuung, mit Ausgabe auf die Rich-Text-Fläche und nach PDF." },
  { name: "claude", summary: "Der Anfrage-Builder für die Anthropic Messages API, eine HTTPS-Verbindung für eine einzelne Anfrage und eine OAuth-2.0-Anmeldung mit PKCE für die Claude Console." },
  { name: "compress", summary: "Brotli-Dekompression für Webinhalte." },
  { name: "crypto", summary: "SHA-1, -256 und -512, AES-128 mit GCM, Ed25519, P-256 und P-384, Bignum, Keccak, Verifikation von ML-DSA-65 und SLH-DSA, ein Entropie-Pool und ein TLS-1.2-Client." },
  { name: "css", summary: "Design-CSS und ein webkonformer Stylesheet-Parser mit @media." },
  { name: "edit", summary: "Ein gemeinsamer, UTF-8-fähiger Kern zum Bearbeiten von Textpuffern, dazu die Zwischenablage pro Sitzung." },
  { name: "font", summary: "Eine TrueType-Engine für mehrere Schriftschnitte mit CFF-Unterstützung, beliebigen Größen und identischen Werten für Vermessung und Rasterung." },
  { name: "game3d", summary: "Eine 3D-Spiel-Engine mit Kamera, Mesh, Szene, Eingabe, Rendering und Uhr, gemeinsam genutzt von Desktop- und Telefon-Layouts." },
  { name: "git", summary: "Objekte, Packfiles mit Delta-Auflösung, Smart HTTP v2, Push, Drei-Wege-Merge, Myers-Diff, Ignore-Regeln und Konfiguration." },
  { name: "heap", summary: "Ein sprachneutraler verwalteter Heap mit Freilisten nach Größenklassen und einem in Scheiben arbeitenden, nicht verschiebenden Mark-Sweep-GC, gemeinsam genutzt von der JavaScript-Engine und dem DOM." },
  { name: "http", summary: "Eine HTTP/1.1-Nachrichtenschicht, ein HTTPS-Client, URL-Parsing und eine Sans-IO-Server-Engine." },
  { name: "i18n", summary: "Gebietsschema-Datensätze und Pluralregeln, Formatierung von Zahlen, Größen, Datum und Uhrzeit, Sortierung und ein Katalog-Lader für 24 Sprachen." },
  { name: "install", summary: "Versionsbereiche, ein Abhängigkeitsauflöser, ein Manifest-Builder mit Manipulationsregel und der Prüfer für Rückrufhinweise. Grundlage für eos." },
  { name: "js (EJS)", summary: "Eine von Grund auf neu geschriebene JavaScript-Engine: Parser, Bytecode-Compiler, fortsetzbarer Interpreter, reguläre Ausdrücke, BigInt, typisierte Arrays, Map und Set, JSON und ein GC. Grundlage für node und den Browser." },
  { name: "json, ljson", summary: "Ein begrenzter, iterativer Parser für Konfigurationsdateien und ein Streaming-Leser für JSON-Dokumente von Hunderten Megabytes." },
  { name: "net", summary: "TCP-Client-Sockets, die sich direkt oder über benannte Tunnel verbinden, und Tor-Status für Apps." },
  { name: "pdf", summary: "Ein PDF-1.4-Writer mit Standardtext, Rechtecken, Pfaden und optionalem Deflate. Wird von Elara Word genutzt." },
  { name: "pki", summary: "Zertifikatsanfragen für Entwickler, eine Attrappe einer Entwickler-CA (Mock) und Widerrufsanfragen." },
  { name: "script (Elara Script)", summary: "Lexer, Parser und Sandbox-Interpreter für run.es-Installationsskripte." },
  { name: "ssh", summary: "Zustandsautomaten für SSH-Client und -Server mit AES-128-CTR, HMAC-SHA256 und Parsing von OpenSSH-Schlüsseln." },
  { name: "store", summary: "Ein inhaltsadressierter Blob-Speicher, nur anhängende Datensatzdateien, Signieren und Untersuchen von .eos-Bundles und Verifikation von Entwicklersignaturen." },
  { name: "text", summary: "UTF-8, Groß-/Kleinschreibung und Normalisierung, bidirektionaler Text mit arabischem Shaping, Punycode, reguläre Ausdrücke in linearer Zeit, Glob und Tastaturbelegungen." },
  { name: "ui", summary: "Die UI-Laufzeit für aus Formularen gebaute Apps: Werkzeugschaltflächen, Symbolzeichnung, Textbereiche sowie die Clients für Rich Text, geformte Fenster und 3D-Ansicht." },
  { name: "x509", summary: "Ein DER-Leser, ein X.509-Zertifikatsparser, Base64 und die Validierung von Zertifikatsketten gegen den Root-Speicher." },
  { name: "xml", summary: "Ein iterativer XML-Parser, -Leser und -Schreiber mit HTML-bewussten Regeln." },
];

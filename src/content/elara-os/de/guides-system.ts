import type { Guide } from "../types";

export const systemGuides: Guide[] = [
  /* ------------------------------ Command line ------------------------------ */
  {
    slug: "terminal-basics",
    title: "Das Terminal und die Shell",
    group: "Command line",
    summary: "Öffne ein Terminal und bewege dich mit der eingebauten Shell durch das System.",
    apps: ["terminal"],
    sections: [
      {
        heading: "Ein Terminal öffnen",
        steps: [
          "Start › Terminal. Du bekommst eine Eingabeaufforderung wie name@elara:~$ (ein # für root).",
          "Tippe einen Befehl und drücke Enter. Mit Ctrl+C stoppst du einen laufenden Befehl.",
          "Ziehe mit der Maus, um Text auszuwählen; Ctrl+Shift+C kopiert und Ctrl+Shift+V fügt ein, oder klicke mit der rechten Maustaste für Copy und Paste.",
        ],
      },
      {
        heading: "Grundlegende Befehle",
        bullets: [
          "ls -l, cd /etc, pwd und cat file.txt, um dich umzusehen.",
          "mkdir -p projects/demo, cp a b, mv a b und rm -r folder, um Dateien zu verwalten.",
          "echo hello > hello.txt schreibt eine Datei; >> hängt an.",
          "grep -n hello hello.txt durchsucht Text.",
          "cd allein oder cd ~ bringt dich nach Hause. $HOME, $PWD und $USER werden expandiert.",
        ],
      },
      {
        heading: "Pipes, Schleifen und Globs",
        paragraphs: [
          "Die Shell von Elara ist nicht GNU bash. Sie führt einfache Zeilen selbst aus und übergibt alles mit Pipes, Listen, Schleifen oder Globs an eine POSIX-artige sh, sodass Folgendes wie erwartet funktioniert: ls | wc -l, grep -r TODO . | sort | uniq -c und for f in *.txt; do wc -l $f; done.",
          "Zeilen, die nach dem Umschließen länger als 256 Bytes sind, werden mit „the line is too long to run with sh“ abgelehnt. Ein unbekannter Befehl gibt „bash: foo: command not found“ aus.",
        ],
      },
      {
        heading: "Wer und was gerade läuft",
        bullets: ["whoami gibt deinen Benutzernamen aus.", "ps listet Prozesse mit PID, Besitzer und Pfad auf.", "kill <pid> beendet einen davon."],
        callout: {
          title: "Noch nicht vorhanden",
          body: "Tab-Vervollständigung und Befehlsverlauf sind im Quellcode nicht bestätigt, und es gibt kein man, wget, ping oder git init. Was es gibt, steht in der Befehlsreferenz.",
        },
      },
    ],
  },
  {
    slug: "sudo-and-accounts",
    title: "Administratorrechte und Konten",
    group: "Command line",
    summary: "Verwende sudo, lege Benutzer an und setze Passwörter von der Kommandozeile aus.",
    apps: ["run-as-root", "control-panel"],
    sections: [
      {
        heading: "Einen Befehl als Administrator ausführen",
        steps: [
          "Setze sudo vor den Befehl, zum Beispiel sudo eos list.",
          "Gib bei „[sudo] password:“ dein Passwort ein.",
        ],
        paragraphs: [
          "Dein Konto muss in /etc/sudoers stehen. Mögliche Meldungen: „sudo: not sudoer“, „sudo: authentication failed“ und „sudo: missing command“. Um einen Befehl als anderer Benutzer auszuführen, verwende runas <user> <command>.",
        ],
      },
      {
        heading: "Einen Benutzer anlegen",
        steps: ["Führe sudo adduser <name> <password> aus. Das Ergebnis ist „adduser: user added“ oder „adduser: user exists“."],
        paragraphs: [
          "adduser --system <name> legt ein gesperrtes Dienstkonto an. Namen sind höchstens 16 Bytes lang und Passwörter höchstens 128, und ohne root geben beide Befehle „account: permission denied“ aus.",
        ],
      },
      {
        heading: "Ein Passwort ändern",
        steps: ["Führe sudo passwd <name> <newpassword> aus. Das Ergebnis ist „passwd: password updated“."],
        paragraphs: ["Der grafische Weg ist Settings › Users: Suche den Benutzer, gib ein neues Passwort ein und klicke auf „Change password“."],
      },
      {
        heading: "Jemanden zum Administrator machen",
        steps: [
          "Start › Settings › „Users“.",
          "Gib den Namen in „Username“ ein und klicke auf „Look up“.",
          "Klicke auf „Administrator“ (oder „Standard“). Der Status zeigt „Role updated“.",
        ],
        callout: {
          title: "Zwei Stellen",
          body: "Die Rolle im Control Panel ist die Mitgliedschaft in der Administratorgruppe. Für sudo muss der Benutzer zusätzlich in /etc/sudoers stehen.",
        },
      },
      {
        heading: "Virtuelle und gebundene Konten",
        paragraphs: [
          "Ein virtuelles Konto ist ein Anmeldename mit eigenem Passwort, der ein echtes Konto anmeldet, sodass eine Team-App viele Mitglieder auf einem Systemkonto haben kann. Als root legt sudo vaccount add anna team <password> eines an, und sudo vaccount lock <name> <pair> lässt einen Namen nur über ein Paar aus Anmeldung und Desktop anmelden.",
          "Settings › Users hat einen Abschnitt „Virtual login mapping“ für die Tabellen- und Feldnamen, die diese Zeilen verwenden.",
        ],
      },
    ],
  },
  {
    slug: "services-guide",
    title: "Dienste starten und stoppen",
    group: "Command line",
    summary: "Steuere Hintergrunddienste wie sshd und den Webserver.",
    sections: [
      {
        heading: "Der Befehl service",
        bullets: [
          "service status sshd zeigt „sshd running pid N“ oder „sshd inactive“.",
          "sudo service start http_server startet einen Dienst.",
          "sudo service stop http_server stoppt ihn.",
        ],
        paragraphs: [
          "Dienste mit konfiguriertem Benutzer starten als dieser Benutzer und niemals stillschweigend als root. Antwortet ein Dienst nicht rechtzeitig, siehst du „service: no answer from the service in time“.",
        ],
      },
      {
        heading: "Was beim Systemstart startet",
        paragraphs: [
          "Die Liste steht in /etc/services.json. Standardmäßig starten indexed_records, network_manager, sshd, remote_desktop, update und privileged beim Systemstart; http_server nicht. Setze das boot-Flag eines Eintrags auf true oder false (als root), um das zu ändern. Ein Update des Betriebssystems ergänzt Dienste, die in der mitgelieferten Liste neu sind, und behält deine eigenen Einträge.",
        ],
      },
      {
        heading: "Wichtige Konfigurationsdateien",
        bullets: [
          "/etc/ssh/sshd.json für den SSH-Server.",
          "/etc/networking/interfaces.json für den Netzwerkmanager.",
          "/etc/system.json für Systemrichtlinien wie Gebietsschema und Energieregeln.",
          "/etc/elara/privileged-ops dafür, wer über den Dienst privileged herunterfahren, neu starten, den Paketserver ändern und Dienste starten oder stoppen darf.",
          "/etc/desktop_pairs.tab für die installierten Paare aus Anmeldung und Desktop.",
        ],
      },
    ],
  },
  {
    slug: "git-and-ssh",
    title: "Git und SSH",
    group: "Command line",
    summary: "Klonen, committen und pushen aus Elara heraus und Verbindungen zu anderen Rechnern.",
    apps: ["elara-ide"],
    sections: [
      {
        heading: "Git",
        steps: [
          "Lege deine Identität fest: git config user.name \"Your Name\" und git config user.email you@example.com.",
          "Klone ein Repository: git clone https://host/user/repo.",
          "Bearbeite Dateien, dann git status, git add . und git commit -m \"message\".",
          "Veröffentliche mit git push.",
        ],
        paragraphs: [
          "Elara hat einen eigenen Git-Client mit HTTPS- und SSH-Transport, Branches, Drei-Wege-Merge mit Konfliktmarkierungen, stash, tag, rebase und mehr. Für ein HTTPS-Remote, das ein Token braucht, führe git auth TOKEN aus (git auth --clear entfernt es).",
        ],
        callout: {
          title: "Kein git init",
          body: "Ein Repository entsteht, indem du eines klonst. Branch-Namen mit Schrägstrich werden noch nicht unterstützt.",
        },
      },
      {
        heading: "SSH-Schlüssel",
        steps: [
          "Führe git ssh-keygen aus, um ~/.ssh/id_ed25519 zu schreiben.",
          "Füge den öffentlichen Schlüssel auf dem Server hinzu, den du erreichen willst.",
          "Füge den Host-Schlüssel des Servers zu ~/.ssh/known_hosts hinzu.",
        ],
      },
      {
        heading: "Einen entfernten Befehl ausführen",
        paragraphs: [
          "ssh [-i KEYFILE] [-p PORT] user@host COMMAND führt einen Befehl aus, zum Beispiel ssh admin@myhost ls /home. Nur Ed25519-Schlüssel werden unterstützt, und die Aufrufform verlangt einen Befehl, statt eine interaktive Anmeldung zu öffnen.",
        ],
      },
    ],
  },
  {
    slug: "network-commands",
    title: "Netzwerkwerkzeuge",
    group: "Command line",
    summary: "Prüfe deine Adresse, löse Namen auf, rufe Seiten ab und teste Verbindungen.",
    sections: [
      {
        heading: "Wie lautet meine Adresse?",
        bullets: [
          "ip listet lo und eth0 mit ihren Adressen und dem Gateway auf.",
          "arp listet die ARP-Tabelle auf; arp a.b.c.d löst eine Adresse auf.",
          "dhcp erneuert die DHCP-Lease auf eth0.",
        ],
      },
      {
        heading: "Namen, Seiten und Ports",
        bullets: [
          "dig example.org gibt einen A-Eintrag aus. @server und +Optionen werden nicht unterstützt.",
          "curl -i https://example.org/ ruft eine Seite über HTTP oder HTTPS ab. -k überspringt die Prüfung, und --pin pinnt einen Schlüssel.",
          "tcpc host 80 \"GET / HTTP/1.0\" öffnet eine TCP-Verbindung, sendet eine Nachricht und gibt die Antwort aus.",
          "icmp sendet ein einzelnes Echo, und zwar nur an das Gateway. Es ist ein Schichttest, kein allgemeines ping.",
        ],
      },
      {
        heading: "Code ausführen",
        bullets: [
          "node -p \"2+2\" und node script.js führen JavaScript auf Elaras eigener Engine aus (teilweise, noch keine REPL).",
          "sh script.sh führt ein Shell-Skript aus.",
          "Einmal claude auth <token>, dann fragt claude \"explain this error\" Claude direkt aus der Shell.",
        ],
      },
    ],
  },

  /* ------------------------------ Software & updates ------------------------------ */
  {
    slug: "installing-software",
    title: "Software installieren und entfernen",
    group: "Software & updates",
    summary: "Verwende das Software Centre oder den Befehl eos.",
    apps: ["software-centre", "run-as-root"],
    sections: [
      {
        heading: "Der Weg über das Software Centre",
        steps: [
          "Start › System › Software Centre und wähle „Discover“.",
          "Klicke auf der Karte der App auf „Install“.",
          "Gib in der Zeile „Admin password“ das Administratorpasswort ein und klicke auf „OK“.",
          "Warte auf „Installed“ und klicke auf „Refresh“, falls sich die Karte nicht geändert hat.",
        ],
        paragraphs: [
          "Installationen erfordern immer eine gültige Signatur. Um eine App zu entfernen, wähle „Installed“ und klicke auf „Remove“. Ist die App geöffnet, wirst du gebeten, sie zuerst zu schließen.",
        ],
      },
      {
        heading: "Der Weg über eos",
        steps: [
          "Kopiere ein .eos-Bundle auf den Rechner.",
          "Führe sudo eos install app.eos --require-signed aus.",
          "Prüfe es mit eos list und eos info <id> und verifiziere es mit eos verify <id>.",
          "Entferne es mit sudo eos uninstall <id>.",
        ],
        paragraphs: [
          "Ohne --require-signed akzeptiert eos unsignierte Bundles; das Software Centre übergibt die Option immer. eos check <file> validiert ein Bundle, ohne es zu installieren und ohne root.",
        ],
      },
      {
        heading: "Direkt vom Paketserver",
        steps: [
          "sudo sh /usr/share/elara/elara-get.sh versions <id> listet auf, was der Server anbietet.",
          "sudo sh /usr/share/elara/elara-get.sh install <id> lädt die App herunter und installiert sie mit Signaturpflicht.",
          "sudo sh /usr/share/elara/elara-get.sh update <id> aktualisiert sie, und remove <id> deinstalliert sie.",
        ],
        paragraphs: ["Eine App, die weitere Pakete vom Server braucht, lässt sich auf diesem Weg noch nicht installieren."],
      },
      {
        heading: "Was eine installierte App darf",
        paragraphs: [
          "Jede App lebt in ihrem eigenen versiegelten Verzeichnis unter /elara/apps/<id>/, das selbst root nicht direkt ändern kann. Ein Paket kann Einträge im Start-Menü, Boot-Dienste und Settings-Seiten nur über sein Installationsskript hinzufügen und nur seine eigenen Einträge ändern. Brauchen zwei Apps inkompatible Versionen einer Bibliothek, bekommt jede ihre eigene private Kopie.",
        ],
      },
    ],
  },
  {
    slug: "standalone-apps",
    title: "Die eigenständigen Apps bekommen",
    group: "Software & updates",
    summary: "Elara Word, Sheets, Tunnels, Tor, Local und Studio 3D.",
    apps: ["elara-word", "elara-sheets", "elara-tunnels", "elara-tor", "local", "elara-studio-3d"],
    sections: [
      {
        heading: "Niemals vorinstalliert",
        paragraphs: [
          "Eigenständige Apps werden außerhalb des OS-Quellbaums gebaut und als signierte .eos-Bundles über einen Bereitstellungsserver ausgeliefert, der das Paket-Repository ist. Sie werden bei Bedarf aus dem Software Centre oder mit eos installiert.",
        ],
      },
      {
        heading: "Eine installieren",
        steps: [
          "Öffne das Software Centre, suche die App unter Discover und klicke auf „Install“.",
          "Oder führe im Terminal sudo eos install <bundle>.eos aus.",
          "Öffne sie über das Start-Menü, falls sie einen Eintrag registriert hat.",
        ],
        bullets: [
          "Elara Word und Elara Sheets erscheinen unter Start › Office.",
          "Elara Tunnels fügt Settings eine Seite Tunnels hinzu.",
          "Elara Tor ist ein Dienst: Konfiguriere eine torrc, dann sudo service start tor.",
          "Local und Elara Studio 3D registrieren noch keinen Eintrag im Start-Menü. Für Local füge { \"label\": \"Local\", \"app\": \"local\" } zu ~/.config/start_menu.json hinzu.",
        ],
      },
      {
        heading: "Wie das Repository synchron gehalten wird",
        paragraphs: [
          "Der Update-Dienst spiegelt den Paketserver zwei Minuten nach dem Start und danach alle fünfzehn Minuten in ein lokales Repository. Das Software Centre listet diese lokale Kopie auf. Solange kein Administrator einen Server gewählt hat, wird der Standardserver des Systems genutzt.",
        ],
      },
    ],
  },
  {
    slug: "updating-elara-os",
    title: "Apps und Elara OS aktualisieren",
    group: "Software & updates",
    summary: "Eine App, alle Apps oder das ganze System aktualisieren – und was ein Rückruf bedeutet.",
    apps: ["software-centre"],
    sections: [
      {
        heading: "Apps aktualisieren",
        steps: [
          "Öffne das Software Centre und wähle „Updates“.",
          "Klicke auf einer Karte auf „Update“ oder auf „Update all“, um sie nacheinander abzuarbeiten.",
          "Gib das Administratorpasswort ein, wenn du danach gefragt wirst.",
        ],
        paragraphs: [
          "Ein Update entfernt die installierte Version und installiert die neue. Schlägt die neue Installation fehl, wird die vorherige Version aus dem Cache wiederhergestellt. Offene Fenster der App werden zuerst zum Schließen aufgefordert; bleibt eines 30 Sekunden lang offen, wird das Update mit „The app is still open: close it, then update again“ übersprungen.",
        ],
      },
      {
        heading: "Elara OS selbst aktualisieren",
        steps: [
          "Achte auf der Seite Updates auf das Banner „Elara OS update available“.",
          "Klicke auf „Update system“ und gib das Administratorpasswort ein, falls du danach gefragt wirst.",
          "Speichere deine Arbeit und schließe die Apps, die die Benachrichtigung nennt. Apps werden nie gewaltsam beendet.",
          "Wenn es fertig ist, lautet der Status „System updated: restart apps to use it“.",
        ],
      },
      {
        heading: "Den Paketserver wählen",
        steps: [
          "Start › Settings › „Updates“ zeigt den „Server in use“.",
          "Gib eine Adresse wie https://host:port in „New address“ ein und klicke auf „Apply“, oder klicke auf „Use default“, um zum Server des Systems zurückzukehren.",
          "Warte auf „Server saved“. „Saved, but it does not answer“ bedeutet, dass die Adresse gespeichert wurde, der Server aber nicht geantwortet hat.",
        ],
        paragraphs: ["Nur Administratoren können ihn ändern; alle anderen sehen „Administrators only“. Adressen sind höchstens 32 Zeichen lang."],
      },
      {
        heading: "Sicherheitsrückrufe",
        paragraphs: [
          "Wird in einer App oder einem Release ein bestätigtes Sicherheitsproblem gefunden, ruft der Paketserver diese Version zurück, und Geräte erfahren davon über eine Prüfung im Hintergrund. Du siehst dann einen Systemdialog „Security recall“ mit „Update now“ und „Later“. Update now bringt dich auf die sichere Version; Later fragt beim nächsten Sitzungsbeginn erneut.",
        ],
      },
      {
        heading: "Wo die Updates stehen",
        callout: {
          title: "Update-System im Vorabstadium",
          body: "App-Updates und der Kanal für System-Updates funktionieren mit kleinen Releases. Ein System-Release in voller Größe ist für den Weg in den Gast noch zu groß und zu langsam, noch ist nicht der gesamte Update-Verkehr verschlüsselt, und die Signatur-Wurzel ist eine Attrappe (Mock). Die projekteigene Hürde für eine öffentliche Alpha ist noch nicht erreicht.",
        },
      },
    ],
  },

  /* ------------------------------ Security & networking ------------------------------ */
  {
    slug: "network-setup",
    title: "Das Netzwerk einrichten",
    group: "Security & networking",
    summary: "DHCP oder eine statische IPv4-Adresse in Settings.",
    apps: ["control-panel", "taskbar"],
    sections: [
      {
        heading: "Die Verbindung prüfen",
        paragraphs: [
          "Start › Settings › „Network“ zeigt live Adapter (zum Beispiel „eth0, DHCP lease“), Address und Gateway. Der Host stellt ein Ethernet-Gerät bereit; alles andere wird hier konfiguriert.",
        ],
      },
      {
        heading: "DHCP verwenden",
        steps: ["Klicke unter „Mode:“ auf „DHCP“.", "Klicke auf „Apply“. Warte auf „Applied and saved“."],
      },
      {
        heading: "Eine statische Adresse verwenden",
        steps: [
          "Klicke auf „Static“.",
          "Fülle „IP address“, „Prefix length“ und „Gateway“ mit Ziffern und Punkten aus.",
          "Klicke auf „Apply“. Warte auf „Applied and saved“.",
        ],
        callout: {
          title: "Nur IPv4",
          body: "Jeder Teil der Adresse braucht 1 bis 3 Ziffern bis höchstens 255 und genau drei Punkte. Ist der Netzwerkmanager gestoppt, zeigt die Seite „service not up“. Es gibt noch kein IPv6 und kein WLAN.",
        },
      },
      {
        heading: "Eine Schnittstelle aus- oder einschalten",
        steps: ["Klicke auf das Netzwerksymbol im Infobereich.", "Klicke auf den Schalter in der Zeile der Schnittstelle (nur Administratoren)."],
      },
    ],
  },
  {
    slug: "firewall-basics",
    title: "Firewall-Grundlagen",
    group: "Security & networking",
    summary: "Verkehr mit der App Firewall oder mit iptables sperren oder erlauben.",
    apps: ["firewall", "run-as-root"],
    sections: [
      {
        heading: "Wie es funktioniert",
        paragraphs: [
          "Die Firewall ist ein Filter im iptables-Stil innerhalb des Netzwerk-Kernels, daher kann kein Programm sie umgehen. Beim Systemstart ist die Tabelle leer, und jede Richtlinie ist ACCEPT. Regeln werden der Reihe nach geprüft, der erste Treffer gewinnt, danach greift die Richtlinie der Kette.",
        ],
      },
      {
        heading: "SSH erlauben, restlichen eingehenden Verkehr verwerfen",
        steps: [
          "Öffne ein Terminal.",
          "Bestehende Verbindungen erlauben: sudo iptables -A INPUT -m state --state ESTABLISHED -j ACCEPT",
          "SSH erlauben: sudo iptables -A INPUT -p tcp --dport 22 -j ACCEPT",
          "DROP zum Standard machen: sudo iptables -P INPUT DROP",
          "Prüfe mit iptables -L -n -v.",
        ],
        callout: {
          title: "Regeln gehen beim Neustart verloren",
          body: "Dauerhaftes Speichern ist noch nicht gebaut, also wende deine Regeln nach jedem Systemstart erneut an. Jeder kann die Tabelle auflisten, aber nur root kann sie ändern.",
        },
      },
      {
        heading: "Dasselbe mit der App",
        steps: [
          "Start › System › Firewall, klicke auf „Unlock“ und gib dann in „Run as root“ dein Passwort ein.",
          "Wähle unter „Add a rule“ Chain INPUT, Target ACCEPT, Protocol TCP und einen Zielport.",
          "Klicke auf „Add rule“ und setze dann die Richtlinie der Kette mit „Set policy“.",
        ],
      },
    ],
  },
  {
    slug: "remote-access",
    title: "Fernzugriff und Tunnel",
    group: "Security & networking",
    summary: "Per SSH einloggen, eine Webseite ausliefern und den Remote-Desktop nutzen, alles über Elara Tunnels.",
    apps: ["elara-tunnels", "elara-tor"],
    sections: [
      {
        heading: "Wie Netzwerkdienste erreicht werden",
        paragraphs: [
          "Elaras eigene Dienste wie sshd, der Webserver und der Remote-Desktop lauschen nur auf dem Rechner selbst. Nur Elara Tunnels darf im Netz lauschen, daher bekommt jeder Dienst, den du von außen erreichen willst, einen Tunnel-Eintrag: TLS für gewöhnliche Clients oder Elaras eigenen Handshake zwischen zwei Elara-Rechnern. Installiere Elara Tunnels und richte die Einträge auf seiner Seite in Settings ein.",
        ],
      },
      {
        heading: "Per SSH auf einen Elara-Rechner",
        steps: [
          "Stelle sicher, dass sshd läuft: service status sshd (es startet beim Systemstart).",
          "Lege deinen öffentlichen Ed25519-Schlüssel in ~/.ssh/authorized_keys des Kontos ab oder verwende die Passwort-Anmeldung, die standardmäßig eingeschaltet ist.",
          "Lege einen Eintrag in Elara Tunnels für Port 22 an und verbinde dich darüber. Du bekommst eine interaktive Shell, Befehlsausführung und SFTP.",
        ],
        paragraphs: ["sshd liest /etc/ssh/sshd.json. Heute werden nur port und die beiden booleschen Werte für die Authentifizierung berücksichtigt."],
      },
      {
        heading: "Eine Webseite ausliefern",
        steps: [
          "Lege Dateien in /var/www/<host>/ (oder /var/www/default) ab.",
          "Führe sudo service start http_server aus. Er lauscht auf Port 80 der Loopback-Adresse.",
          "Um ihn zu veröffentlichen, lege einen Eintrag in Elara Tunnels für Port 80 an. Ein TLS-Eintrag liefert ihn als HTTPS aus.",
        ],
        callout: {
          title: "Ein einfacher Server",
          body: "http_server selbst kann nur HTTP/1.0; die Verschlüsselung kommt vom Tunnel davor.",
        },
      },
      {
        heading: "Verschlüsselte Tunnel",
        paragraphs: [
          "Elara Tunnels packt eine TCP-Verbindung in einen authentifizierten Tunnel mit geschichteter Verschlüsselung, bietet TLS-1.3-Einträge für gewöhnliche Clients und kann über Tor routen. Siehe die Seite der App im Bereich Apps.",
        ],
      },
      {
        heading: "Remote-Desktop",
        steps: [
          "Lege auf dem Elara-Rechner einen TLS-Eintrag in Elara Tunnels für den Remote-Desktop-Port 5959 an.",
          "Installiere auf einem Linux-Computer das Paket elara-remote-desktop aus dem apt-Repository von Elara und starte elara-remote-desktop mit der Adresse des Rechners und eingeschaltetem TLS. Auf einem Handy nimmst du die App Elara Remote.",
          "Melde dich an. Jeder Client bekommt seine eigene Desktop-Sitzung; ein Handy bekommt den mobilen Desktop.",
        ],
        paragraphs: [
          "Programme in der Sitzung können Ton auf deinem Computer abspielen, sein Mikrofon oder seine Kamera anfordern und Video an ihn streamen. Der Client muss jedes Gerät erlauben, und ein Administrator kann jedes davon für alle Sitzungen sperren, mit dem Befehl policy oder der Seite Policy in Settings.",
        ],
        callout: {
          title: "Noch in Entwicklung",
          body: "Der Remote-Desktop läuft jetzt in einem TLS-Tunnel, ist aber noch in Arbeit: Einige Medienwege wurden auf echten Geräten nicht erprobt, und die Android-App wird noch getestet.",
        },
      },
    ],
  },
  {
    slug: "trust-and-signing",
    title: "Paketsignaturen und Vertrauen",
    group: "Security & networking",
    summary: "Was signierte Pakete heute garantieren – und was noch eine Attrappe ist.",
    apps: ["software-centre", "security-test-centre"],
    sections: [
      {
        heading: "Was geprüft wird",
        bullets: [
          "Bundles können Ed25519-Signaturen tragen, ML-DSA-65- und SLH-DSA-Post-Quanten-Signaturen sind optional zuschaltbar. Jede Signatur muss gültig und nicht abgelaufen sein, den richtigen Verwendungszweck haben und darf nicht widerrufen sein.",
          "Ausführbare Dateien können Entwicklersignaturen tragen, die vor dem Start geprüft werden. Eine ungültige Signatur wird immer abgelehnt.",
          "System-Releases werden unter einer separaten Update-Befugnis signiert, sodass ein Entwicklerschlüssel kein System-Update autorisieren kann.",
          "Das Dateisystem behandelt App-Verzeichnisse und Systemordner als Besitz des Kernels, sodass selbst root Software nur über das Installationsprogramm ändert.",
        ],
      },
      {
        heading: "Was nicht fertig ist",
        callout: {
          title: "Ein Vertrauensanker als Attrappe",
          body: "Die Zertifizierungsstelle für Entwickler und die Update-Befugnis sind Attrappen-Wurzeln (Mock) im Vertrauensprofil für die Entwicklung, daher steht in jedem Zertifikat MOCK. Unsignierte ausführbare Dateien sind erlaubt, solange die Richtlinie nicht eingeschaltet ist, und noch ist nicht der gesamte Update-Verkehr verschlüsselt. Betrachte das Paketvertrauen als reine Mechanik, bis eine echte Zertifizierungsstelle ausgeliefert wird.",
        },
      },
      {
        heading: "Überzeuge dich selbst",
        paragraphs: [
          "Das Security Test Centre führt rund 80 Live-Prüfungen gegen das laufende Betriebssystem aus, etwa Pufferüberläufe, gefälschte Absenderidentitäten und Rechteausweitung, und zeigt PASS oder FAIL mit Nachweisen. Es ist ein Selbsttest dieser Prüfungen, keine Zertifizierung des Systems.",
        ],
      },
    ],
  },
  {
    slug: "secure-devices",
    title: "Sichere USB-Geräte",
    group: "Security & networking",
    summary: "Ein Gerät und seinen Schlüssel für einen verschlüsselten Kanal speichern.",
    apps: ["control-panel"],
    sections: [
      {
        heading: "Ein Gerät speichern",
        steps: [
          "Schließe das Gerät an. Es erscheint in lsusb.",
          "Start › Settings › „Secure devices“. Drücke unter „Remember a USB device“ auf „Next“, bis das Gerät angezeigt wird.",
          "Gib einen „Name“ und den 32-stelligen hexadezimalen „Key“ ein und drücke dann „Remember“. Warte auf „Device remembered“.",
        ],
      },
      {
        heading: "Ein Gerät vergessen",
        steps: ["Wähle es unter „Remembered devices“ aus und drücke „Forget“."],
      },
      {
        heading: "Wie es funktioniert",
        paragraphs: [
          "Der 128-Bit-Schlüssel liegt im TPM, und jeder Frame an das Gerät wird mit AES-128-GCM versiegelt, sodass die USB-Schicht auf der Host-Seite ihn weder lesen noch fälschen kann. Die Zustände sind Not connected, Connecting, Secure, Wrong key, Error und In use. Auf der Kommandozeile listet securedev gespeicherte Geräte auf und führt mit einem davon einen Echo-Test durch.",
        ],
        callout: {
          title: "Gebaut für FPGA-Geräte",
          body: "Die Geräteseite erwartet FPGA-Hardware. Im C++-Host gibt es ein virtuelles Referenzgerät.",
        },
      },
    ],
  },
];

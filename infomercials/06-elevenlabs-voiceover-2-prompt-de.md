# Voice-over 2: ElevenLabs-Anleitung für „Jenseits des Hardware-Vertrauens“

Erzeugt von `scripts/gen-hardware-slides.py` aus `05-hardware-security-narration-de.md`. Nicht von Hand bearbeiten: Skript ändern und neu ausführen.
Eine Folie = ein Clip. Gleiche Satzzahl wie im Englischen, damit die Bilder auf ihren Satz fallen.

## 1. Stimme

Stimme: **Sarah - Storyteller** (ElevenLabs-Bibliothek, akzentfreies Hochdeutsch), Modell **Eleven v4**. Die gesamte deutsche Elara-Erzählung verwendet diese Stimme. Eleven v4 nutzt keine `<break>`-Tags: die installierten Clips wurden mit `[pause]` statt `<break time="1.0s" />` und `[short pause]` statt `0.6s` erzeugt (siehe `infomercials/Hardware-security/de/prompts-v4.json`).

Regie: filmisch, minimalistisch, mit ruhiger Autorität. Die Fragen am Anfang sollen offen klingen, nicht rhetorisch.

## 2. Einstellungen (für alle Clips gleich)

| Einstellung | Wert |
|---|---|
| Modell | Eleven v4 (Pausen mit `[pause]` / `[short pause]`; bei v2-Modellen die `<break>`-Tags unverändert verwenden) |
| Ausgabe | MP3 44,1 kHz |

Dateinamen `vo2-de-slide-01.mp3` bis `vo2-de-slide-29.mp3` in `public/audio/vo2/`. Fehlt ein deutscher Clip, läuft der englische dieser Folie; fehlt auch der, läuft die Folie mit Timer und Untertiteln.

## 3. Aussprache

| Wort | Aussprache | Hinweis |
|---|---|---|
| Elara | E-LA-ra | Betonung auf „la“, wie im Mythos |
| Firmware / Hardware / Software | englisch | übliche deutsche Aussprache der Lehnwörter |
| FPGA | F-P-G-A | buchstabiert |

## 4. Pausen

`[pause]` zwischen Absätzen, `[short pause]` zwischen den kurzen Schlägen einer Aufzählung. Keine Pausen innerhalb eines Satzes.

## 5. Clips (jeden Block einzeln einfügen)

### 01. Die unbequeme Frage  ·  `vo2-de-slide-01.mp3`

On-screen: *Was, wenn man der Hardware selbst nicht trauen kann?*

```
Jeder Computer der Welt beruht auf einer Annahme. <break time="1.0s" />

Dass sich die Hardware unter seinem Betriebssystem genau so verhält, wie ihr Hersteller es vorgesehen hat. <break time="1.0s" />

Milliarden von Transistoren. Milliarden mikroskopisch kleiner Verbindungen. Proprietäre Firmware. Undokumentierte interne Mechanismen. <break time="1.0s" />

Und irgendwo unter allem, was wir sehen, ein gewaltiges Fundament aus stillschweigendem Vertrauen. <break time="1.0s" />

Doch was passiert, wenn dieses Vertrauen fehl am Platz ist? <break time="1.0s" />

Was passiert, wenn die Schwachstelle nicht in deiner Software liegt, sondern darunter?
```

### 02. Das unsichtbare Fundament  ·  `vo2-de-slide-02.mp3`

On-screen: *Die privilegierteste Komponente ist oft die am wenigsten sichtbare.*

```
Moderne Computer hängen von Komponenten ab, die außerhalb des Blickfelds ihrer Nutzer arbeiten. <break time="1.0s" />

Management-Prozessoren. Eingebettete Controller. Firmware. Peripherieschnittstellen. Interne Kommunikationsmechanismen. <break time="1.0s" />

Viele dieser Komponenten arbeiten unabhängig vom Betriebssystem. <break time="1.0s" />

Manche verfügen über Fähigkeiten, die das Betriebssystem weder vollständig einsehen noch kontrollieren kann. <break time="1.0s" />

Daraus ergibt sich eine unbequeme Wirklichkeit. <break time="1.0s" />

Die Sicherheitssoftware, die deinen Computer schützt, kann selbst von Komponenten abhängen, die sie nicht überwachen kann.
```

### 03. Die Grenzen herkömmlicher Sicherheit  ·  `vo2-de-slide-03.mp3`

On-screen: *Ein Fundament sichert man nicht, indem man höhere Mauern baut.*

```
Firewalls. Virenscanner. Sandboxes. Zugriffsrechte. <break time="1.0s" />

Herkömmliche Sicherheitsmechanismen schützen Computerumgebungen vor Bedrohungen, die sie von ihrer Position aus beobachten können. <break time="1.0s" />

Doch eine Kompromittierung unterhalb dieser Mechanismen ist eine grundlegend andere Herausforderung. <break time="1.0s" />

Eine weitere Softwareschicht beseitigt nicht unbedingt die Privilegien der Hardware darunter. <break time="1.0s" />

Elara geht dieses Problem aus einer anderen Richtung an. <break time="1.0s" />

Statt die Mauern nur zu verstärken, versucht Elara, die Architektur des Gebäudes selbst zu verändern.
```

### 04. Eine andere Sicherheitsphilosophie  ·  `vo2-de-slide-04.mp3`

On-screen: *Kompromittierung nicht nur verhindern. Ihre Folgen eindämmen.*

```
Was, wenn Sicherheit nicht ausschließlich davon abhinge, die Vertrauenswürdigkeit jeder einzelnen Komponente zu beweisen? <break time="1.0s" />

Was, wenn man einer möglicherweise kompromittierten Komponente genau die Fähigkeiten entziehen könnte, die ihre Kompromittierung wertvoll machen? <break time="1.0s" />

Eine Hintertür ist nicht schon deshalb nützlich, weil es sie gibt. <break time="1.0s" />

Ihr Nutzen hängt davon ab, was sie beobachten, was sie beeinflussen und was sie übermitteln kann. <break time="1.0s" />

Elara versucht, genau diese Gelegenheiten systematisch einzuschränken. <break time="1.0s" />

Nicht durch die Annahme, dass sich jede Bedrohung entdecken lässt. <break time="1.0s" />

Sondern durch eine Umgebung, die so gestaltet ist, dass ganze Kategorien von Bedrohungen weniger Gelegenheiten haben, zu wirken.
```

### 05. Souveränität der Berechnung  ·  `vo2-de-slide-05.mp3`

On-screen: *Die Fähigkeit zu rechnen darf nicht automatisch die Befugnis zur Kommunikation bedeuten.*

```
In herkömmlichen Computern sind Berechnung und Kommunikation eng miteinander verflochten. <break time="1.0s" />

Dieselbe grundlegende Umgebung, die Anwendungen ausführt, kann auch den Zugang zu Netzwerken, Peripheriegeräten und externen Diensten bereitstellen. <break time="1.0s" />

Elara trennt diese Zuständigkeiten. <break time="0.6s" />

Berechnung ist eine Fähigkeit. <break time="0.6s" />

Kommunikation ist eine andere. <break time="1.0s" />

Und die Befugnis zum einen sollte niemals automatisch die Befugnis zum anderen gewähren. <break time="1.0s" />

Diese Trennung ist ein Grundprinzip von Elara.
```

### 06. Das isolierte Fundament  ·  `vo2-de-slide-06.mp3`

On-screen: *Ein grundlegendes Substrat ohne direkten Internetzugang.*

```
Im Herzen der virtuellen Architektur von Elara liegt eine isolierte Rechenumgebung. <break time="1.0s" />

Dem grundlegenden Host-Substrat wird der direkte Internetzugang absichtlich vorenthalten. <break time="1.0s" />

Es braucht keine gewöhnliche Netzwerkverbindung, um seine Rechenaufgaben zu erfüllen. <break time="1.0s" />

Innerhalb dieser Umgebung baut die virtuelle Maschine von Elara ihre eigene, kontrollierte Kommunikationsarchitektur auf. <break time="1.0s" />

Das darunterliegende Substrat stellt Rechenressourcen bereit. <break time="1.0s" />

Die externe Kommunikation aber wird über eine separat eingerichtete Grenze geleitet. <break time="1.0s" />

Das Ziel ist einfach. <break time="1.0s" />

Das Fundament sollte keinen eigenen, uneingeschränkten Kanal zur Außenwelt besitzen.
```

### 07. Der vertrauenswürdige Hardware-Adapter  ·  `vo2-de-slide-07.mp3`

On-screen: *Vertrauen beginnt an einer physischen Grenze.*

```
Elara führt einen unabhängig vertrauenswürdigen Hardware-Adapter ein. <break time="1.0s" />

Ein physisches Gerät, das dafür ausgelegt ist, eine geschützte Kommunikationsgrenze zwischen dem Elara-Kern und der Welt dahinter herzustellen. <break time="1.0s" />

Statt das grundlegende Substrat die gewöhnliche externe Kommunikation abwickeln zu lassen, nutzt Elara eine eigene Schnittstelle. <break time="1.0s" />

Der Adapter wird zu einem kontrollierten Ein- und Ausgangspunkt für geschützte Informationen. <break time="1.0s" />

Eine physische Komponente mit einer bewusst eng gefassten Aufgabe. <break time="1.0s" />

Weniger Funktionen. <break time="0.6s" />

Weniger Komplexität. <break time="0.6s" />

Weniger unnötige Befugnisse.
```

### 08. Vertrauen herstellen  ·  `vo2-de-slide-08.mp3`

On-screen: *Vertrauen stellt der Mensch her. Es wird nicht von der Maschine geerbt.*

```
Bevor geschützte Kommunikation beginnen kann, müssen der Elara-Kern und sein vertrauenswürdiger Hardware-Adapter eine kryptografische Beziehung herstellen. <break time="1.0s" />

Elara führt dafür ein vom Menschen gesteuertes Kopplungsverfahren ein. <break time="1.0s" />

Statt einfach ein gewöhnliches Passwort über eine herkömmliche Tastatur einzugeben, arbeitet man mit Zahlenwerten, die sich ständig bewegen. <break time="1.0s" />

Das schafft eine zusätzliche Trennung zwischen herkömmlichen Eingabeereignissen und den Informationen, für die sie stehen. <break time="1.0s" />

Zusammen mit einer geschützten Kopplungsumgebung bildet diese Interaktion die Grundlage für einen verschlüsselten Kommunikationstunnel. <break time="1.0s" />

Vertrauen ist dann nicht länger nur eine unsichtbare Annahme, die vom Computer geerbt wird. <break time="1.0s" />

Es wird zu einer bewussten Handlung des Menschen.
```

### 09. Der Tunnel in der Maschine  ·  `vo2-de-slide-09.mp3`

On-screen: *Transport muss nicht Zugriff bedeuten.*

```
Sobald die kryptografische Beziehung hergestellt ist, können Informationen durch einen verschlüsselten Tunnel zwischen dem Elara-Kern und seinem vertrauenswürdigen Hardware-Adapter reisen. <break time="1.0s" />

Das grundlegende Substrat kann am Transport dieser Informationen beteiligt sein. <break time="1.0s" />

Doch die Architektur ist darauf ausgelegt, dieses Substrat nicht zu einem befugten Empfänger der geschützten Kommunikation zu machen. <break time="1.0s" />

Es ist ein grundlegender Unterschied, ob man Informationen trägt oder sie versteht. <break time="1.0s" />

Eine Komponente kann den Transport übernehmen, ohne dass ihr bewusst die Bedeutung dessen anvertraut wird, was sie transportiert. <break time="1.0s" />

Elara macht aus dieser Unterscheidung ein architektonisches Prinzip.
```

### 10. Informationen unvorhersehbar machen  ·  `vo2-de-slide-10.mp3`

On-screen: *Dieselbe Handlung muss nicht dieselbe äußere Darstellung erzeugen.*

```
Ein geschütztes Kommunikationssystem sollte mehr tun, als nur den offensichtlichen Inhalt einer Nachricht zu verbergen. <break time="1.0s" />

Wiederholte Handlungen sollten nicht unbedingt erkennbare Muster in den verschlüsselten Daten erzeugen. <break time="1.0s" />

Moderne kryptografische Verfahren können dafür sorgen, dass identische Informationen bei aufeinanderfolgenden Übertragungen jedes Mal anders verschlüsselt dargestellt werden. <break time="1.0s" />

Eine Authentifizierung kann außerdem verhindern, dass unbefugte Änderungen akzeptiert werden. <break time="1.0s" />

Das Ziel ist, den Kommunikationsstrom immer weniger geeignet zu machen für Beobachtung, Vorhersage, Manipulation und das Vortäuschen einer fremden Identität. <break time="1.0s" />

Das grundlegende Substrat wird so zum Träger von authentifiziertem Chiffretext, statt ein vorgesehener Teilnehmer des Gesprächs zu sein.
```

### 11. Mehr als Verschlüsselung  ·  `vo2-de-slide-11.mp3`

On-screen: *Selbst Schweigen kann etwas verraten.*

```
Verschlüsselung schützt den Inhalt einer Kommunikation. <break time="1.0s" />

Doch auch Kommunikationsmuster können Informationen verraten. <break time="1.0s" />

Die Größe einer Nachricht. Der Zeitpunkt einer Übertragung. Die Häufigkeit der Aktivität. <break time="1.0s" />

Die Architektur von Elara bietet eine Grundlage, auf der weitere Mechanismen zum Schutz des Datenverkehrs entwickelt werden können. <break time="1.0s" />

Übertragungseinheiten fester Größe. Fülldaten. Kontrolliertes Timing. Kryptografisch geschützte Sitzungsabfolgen. <break time="1.0s" />

Diese Mechanismen können die Menge an aussagekräftigen Informationen verringern, die über beobachtbare Kommunikationsmuster preisgegeben werden. <break time="1.0s" />

Denn zu schützen, was gesagt wird, ist nur ein Teil davon, ein Gespräch zu schützen.
```

### 12. Die menschliche Schnittstelle sichern  ·  `vo2-de-slide-12.mp3`

On-screen: *Schutz sollte dort beginnen, wo Informationen in die Maschine gelangen.*

```
Die Tastatur. Die Maus. Das Mikrofon. Die Kamera. <break time="1.0s" />

An diesen Punkten wird menschliches Handeln zu digitaler Information. <break time="1.0s" />

Herkömmliche Architekturen legen diese Informationen unter Umständen mehreren zwischengeschalteten Komponenten offen, bevor sie ihr eigentliches Ziel erreichen. <break time="1.0s" />

Das Konzept der vertrauenswürdigen Gerätebrücke von Elara zielt darauf ab, die Kommunikation unterstützter Peripheriegeräte näher an ihrem physischen Ursprung zu schützen. <break time="1.0s" />

Informationen können verschlüsselt werden, bevor sie in die herkömmliche Host-Umgebung gelangen, und dann zu ihrem befugten Ziel innerhalb von Elara geleitet werden. <break time="1.0s" />

Der zwischengeschalteten Umgebung muss die ursprüngliche Eingabe nicht bewusst zur Verfügung gestellt werden. <break time="1.0s" />

Der Schutz von Informationen sollte beginnen, bevor diese Informationen durch eine möglicherweise nicht vertrauenswürdige Infrastruktur laufen.
```

### 13. Physische Befugnis  ·  `vo2-de-slide-13.mp3`

On-screen: *Manche Sicherheitsentscheidungen sollten außerhalb der Software liegen.*

```
Softwareberechtigungen sind nur so vertrauenswürdig wie die Umgebung, die sie durchsetzen soll. <break time="1.0s" />

Die umfassendere Hardware-Sicherheitsphilosophie von Elara eröffnet die Möglichkeit einer unabhängig durchgesetzten physischen Befugnis. <break time="1.0s" />

Eine eigene Hardwarekomponente kann mitentscheiden, ob eine Kommunikationsschnittstelle oder ein sensibles Peripheriegerät überhaupt verfügbar ist. <break time="1.0s" />

Eine Kamera, die physisch getrennt ist, lässt sich nicht durch einen gewöhnlichen Softwarebefehl einschalten. <break time="1.0s" />

Ein Mikrofon ohne Strom kann keinen Ton aufnehmen. <break time="1.0s" />

Indem Elara ausgewählte Sicherheitsentscheidungen aus der Hauptrechenumgebung herausverlagert, versucht es, seine Abhängigkeit davon zu verringern, dass Software sich selbst überwacht.
```

### 14. Physischer Widerruf  ·  `vo2-de-slide-14.mp3`

On-screen: *Der Mensch behält die letzte Befugnis, die Verbindung zu trennen.*

```
Ein vertrauenswürdiger Kommunikationsadapter bringt etwas mit, das rein softwaredefinierte Sicherheit nicht immer bieten kann. <break time="1.0s" />

Einen greifbaren Kontrollpunkt. <break time="1.0s" />

Wird die vertrauenswürdige Kommunikationsschnittstelle entfernt oder deaktiviert, kann das die geschützte externe Verbindung widerrufen. <break time="1.0s" />

Die isolierte Rechenumgebung kann lokal weiterlaufen. <break time="1.0s" />

Doch ihr vorgesehener Kommunikationsweg steht nicht mehr zur Verfügung. <break time="1.0s" />

Keine komplizierte Firewall-Konfiguration. <break time="1.0s" />

Keine Abhängigkeit davon, dass eine Anwendung eine geänderte Berechtigung richtig auslegt. <break time="1.0s" />

Eine physische Handlung mit einer direkt sichtbaren Folge. <break time="1.0s" />

Vorausgesetzt, die übrigen externen Schnittstellen sind ebenfalls isoliert, behält der Mensch die Befugnis, die Verbindung zu trennen.
```

### 15. Das Isolierte verbinden  ·  `vo2-de-slide-15.mp3`

On-screen: *Isolation muss nicht Trennung bedeuten.*

```
Ein isolierter Computer ist wertvoll. <break time="1.0s" />

Doch die moderne Welt lebt von Zusammenarbeit. <break time="1.0s" />

Elara erweitert seine geschützte Kommunikationsarchitektur über den einzelnen Rechner hinaus. <break time="1.0s" />

Über unabhängig authentifizierte und verschlüsselte Internettunnel können getrennte Elara-Umgebungen miteinander kommunizieren. <break time="1.0s" />

Jede Umgebung behält ihre eigene Sicherheitsgrenze. <break time="1.0s" />

Jede behält ihre eigene Kommunikationsbefugnis. <break time="1.0s" />

Das Internet wird zur Transportinfrastruktur, die diese isolierten Rechendomänen verbindet. <break time="1.0s" />

Es muss nicht zu einer uneingeschränkten Erweiterung ihrer grundlegenden Substrate werden.
```

### 16. Unabhängige Vertrauensdomänen  ·  `vo2-de-slide-16.mp3`

On-screen: *Verbundene Umgebungen. Unabhängig geschützt.*

```
Stell dir Tausende von Elara-Umgebungen vor. <break time="1.0s" />

Privathaushalte. Unternehmen. Forschungseinrichtungen. Rechenzentren. Industrieanlagen. <break time="1.0s" />

Jede legt ihre eigenen geschützten Kommunikationsgrenzen unabhängig fest. <break time="1.0s" />

Statt Konnektivität als Grund zu sehen, die Isolation aufzugeben, nutzt Elara kontrollierte Konnektivität, um sie zu erweitern. <break time="1.0s" />

Ein Netzwerk aus einzeln verwalteten Rechenumgebungen. <break time="1.0s" />

Jede fähig zu kommunizieren. <break time="1.0s" />

Jede fähig, selbst zu bestimmen, welche Kommunikation sie annimmt. <break time="1.0s" />

Und jede darauf ausgelegt, ihre eigenen Grenzen zu wahren.
```

### 17. Identität vor Verbindung  ·  `vo2-de-slide-17.mp3`

On-screen: *Eine Verbindung sollte nie mit Vertrauen verwechselt werden.*

```
Einen anderen Computer erreichen zu können, sollte nicht automatisch die Befugnis verleihen, mit seiner geschützten Umgebung zu kommunizieren. <break time="1.0s" />

Authentifizierte Geräteidentitäten können es Elara-Umgebungen ermöglichen, genau festzulegen, mit welchen Endpunkten sie kommunizieren wollen. <break time="1.0s" />

Eine Verbindung kann verschlüsselt sein und trotzdem zur falschen Gegenstelle führen. <break time="1.0s" />

Deshalb muss Identität mit Vertraulichkeit einhergehen. <break time="1.0s" />

Jede geschützte Beziehung sollte einen erkennbaren Ursprung, ein befugtes Ziel und eine ausdrücklich hergestellte kryptografische Grundlage haben. <break time="1.0s" />

Das Netzwerk sorgt für Erreichbarkeit. <break time="0.6s" />

Die Endpunkte stellen Vertrauen her.
```

### 18. Das Prinzip der minimalen Offenlegung  ·  `vo2-de-slide-18.mp3`

On-screen: *Keine Komponente sollte mehr wissen, als sie wissen muss.*

```
Moderne Computer bündeln Informationen, Privilegien und Zuständigkeiten häufig in hochkomplexen Umgebungen. <break time="1.0s" />

Die Philosophie von Elara geht in die entgegengesetzte Richtung. <break time="1.0s" />

Eine Rechenkomponente sollte die Informationen erhalten, die sie für ihre Aufgabe braucht. <break time="1.0s" />

Eine Transportkomponente sollte die Informationen erhalten, die sie braucht, um ihre Pakete zuzustellen. <break time="1.0s" />

Ein Peripherie-Controller sollte nur die Befugnis erhalten, die er für den Betrieb seines vorgesehenen Geräts benötigt. <break time="1.0s" />

Zuständigkeiten sollten ausdrücklich festgelegt sein. <break time="0.6s" />

Privilegien sollten begrenzt sein. <break time="1.0s" />

Und unnötige Offenlegung sollte als architektonischer Mangel gelten, nicht als unvermeidliche Eigenschaft von Computern.
```

### 19. Den Kommunikationsweg entschärfen  ·  `vo2-de-slide-19.mp3`

On-screen: *Einer Hintertür ohne nutzbaren Kommunikationskanal fehlt ein Großteil ihres Werts.*

```
Elara behauptet nicht, dass sich jeder verborgene Hardwaremechanismus aufspüren lässt. <break time="1.0s" />

Ebenso wenig behauptet es, dass Software bösartige Schaltkreise physisch aus einem vorhandenen Prozessor entfernen kann. <break time="1.0s" />

Stattdessen setzt Elara bei einer der grundlegenden Voraussetzungen vieler von außen gesteuerter Kompromittierungen an. <break time="1.0s" />

Kommunikation. <break time="1.0s" />

Ein Mechanismus, der Informationen senden soll, braucht einen nutzbaren Sendeweg. <break time="1.0s" />

Ein Mechanismus, der Anweisungen von außen empfangen soll, braucht einen nutzbaren Empfangsweg. <break time="1.0s" />

Indem Elara den gewöhnlichen Kommunikationszugang entfernt und unabhängig kontrollierte, authentifizierte Kanäle einführt, versucht es, diese Mechanismen deutlich schwerer ausnutzbar zu machen. <break time="1.0s" />

Die mögliche Hintertür kann weiterhin existieren. <break time="1.0s" />

Doch ihre Fähigkeit, an von außen koordinierten Aktivitäten mitzuwirken, lässt sich einschränken.
```

### 20. Die Angriffskette unterbrechen  ·  `vo2-de-slide-20.mp3`

On-screen: *Ein Angriff muss in mehr als einer Phase erfolgreich sein.*

```
Eine erfolgreiche Kompromittierung der Hardware aus der Ferne kann eine ganze Reihe von Fähigkeiten erfordern. <break time="1.0s" />

Zugang zu Informationen. <break time="0.6s" />

Die Fähigkeit, sie zu deuten. <break time="0.6s" />

Die Fähigkeit, sie zu übermitteln. <break time="1.0s" />

Ein Ziel, das sie empfangen kann. <break time="1.0s" />

Und in manchen Fällen ein externer Mechanismus, der Anweisungen zurückschicken kann. <break time="1.0s" />

Elara versucht, entlang dieser Abfolge unabhängige Hürden zu errichten. <break time="1.0s" />

Unnötige Kommunikationsbefugnisse entfernen. <break time="0.6s" />

Vorgesehene Datenströme schützen. <break time="0.6s" />

Endpunkte authentifizieren. <break time="0.6s" />

Externe Schnittstellen einschränken. <break time="1.0s" />

Das Ziel ist nicht, sich auf eine einzige perfekte Verteidigung zu verlassen. <break time="1.0s" />

Es geht darum, dass ein erfolgreicher Angriff mehrere unabhängig gestaltete Grenzen überwinden muss.
```

### 21. Kompromittierungen eindämmen  ·  `vo2-de-slide-21.mp3`

On-screen: *Ein einzelner Fehler sollte nicht automatisch das ganze System zu Fall bringen.*

```
Keine ernsthafte Sicherheitsarchitektur sollte auf der Annahme beruhen, dass jede Komponente für immer unkompromittiert bleibt. <break time="1.0s" />

Die Folgen eines Fehlers zählen ebenso viel wie seine Wahrscheinlichkeit. <break time="1.0s" />

Die Philosophie von Elara besteht darin, Zuständigkeiten in klar abgegrenzten Domänen einzuschließen. <break time="1.0s" />

Ein Fehler in einer Komponente sollte nicht automatisch uneingeschränkten Zugriff auf alle anderen Komponenten gewähren. <break time="1.0s" />

Ein kompromittierter Kommunikationsendpunkt sollte nicht automatisch neue Vertrauensbeziehungen herstellen. <break time="1.0s" />

Eine fehlgeschlagene Authentifizierung sollte nicht automatisch auf eine ungeschützte Verbindung zurückfallen. <break time="1.0s" />

Sicherheit ist nicht bloß die Verhinderung von Fehlern. <break time="1.0s" />

Sie ist der Umgang damit, wozu ein Fehler werden darf.
```

### 22. Im Fehlerfall sperren  ·  `vo2-de-slide-22.mp3`

On-screen: *Wenn sich kein Vertrauen herstellen lässt, sollte die Kommunikation enden.*

```
Viele Systeme sind darauf ausgelegt, ununterbrochene Verfügbarkeit an die erste Stelle zu setzen. <break time="1.0s" />

Fällt ein Mechanismus aus, übernimmt ein anderer. <break time="1.0s" />

Doch in einer sicherheitskritischen Umgebung kann eine ungeschützte Ausweichlösung genau den Schutz untergraben, den das System bieten sollte. <break time="1.0s" />

Die von Elara vorgeschlagenen geschützten Kommunikationsmechanismen sollten im Fehlerfall sperren. <break time="1.0s" />

Eine ungültige Identität. <break time="0.6s" />

Ein Authentifizierungsfehler. <break time="0.6s" />

Eine unerwartete Kommunikationsabfolge. <break time="1.0s" />

Eine verlorene Verbindung zur vertrauenswürdigen Hardware. <break time="1.0s" />

Solche Zustände sollten die betroffene Kommunikation beenden oder aussetzen, statt ihren Schutz stillschweigend herabzustufen. <break time="1.0s" />

Verfügbarkeit ist wertvoll. <break time="1.0s" />

Aber sie sollte die Sicherheit nicht stillschweigend aushebeln.
```

### 23. Die vertrauenswürdige Rechenbasis verkleinern  ·  `vo2-de-slide-23.mp3`

On-screen: *Je weniger du vertrauen musst, desto mehr kannst du prüfen.*

```
Jede weitere Komponente, der sensible Informationen anvertraut werden, macht es schwieriger, Sicherheit herzustellen. <break time="1.0s" />

Jedes unnötige Privileg schafft eine weitere mögliche Gelegenheit zur Kompromittierung. <break time="1.0s" />

Elara versucht, die Zahl der Komponenten, denen ausdrücklich vertraut werden muss, so klein wie möglich zu halten. <break time="1.0s" />

Eigene Adapter mit eng gefassten Aufgaben. <break time="1.0s" />

Kontrollierte Kommunikationsschnittstellen. <break time="0.6s" />

Unabhängige Authentifizierung. <break time="0.6s" />

Klar definierte Ausführungsgrenzen. <break time="1.0s" />

Das Ziel ist nicht einfach, noch mehr Sicherheitssoftware zu schaffen. <break time="1.0s" />

Es geht darum, die Menge an Maschinerie zu verringern, von der die Sicherheit abhängen muss. <break time="1.0s" />

Und diese Maschinerie immer besser für Inspektion, Verifikation und unabhängige Prüfung zugänglich zu machen.
```

### 24. Sicherheit durch architektonische Transparenz  ·  `vo2-de-slide-24.mp3`

On-screen: *Sicherheit sollte nachweisbar sein, nicht nur beworben.*

```
Eine Sicherheitsarchitektur muss letztlich in der Lage sein, schwierige Fragen zu beantworten. <break time="1.0s" />

Welche Komponenten können auf Informationen zugreifen? <break time="1.0s" />

Welche Komponenten können eine Kommunikation einleiten? <break time="1.0s" />

Welche Schnittstellen können Daten übertragen? <break time="0.6s" />

Wo werden kryptografische Identitäten hergestellt? <break time="1.0s" />

Was passiert, wenn die Authentifizierung fehlschlägt? <break time="1.0s" />

Die architektonischen Grenzen von Elara sollen diese Fragen immer deutlicher sichtbar machen. <break time="1.0s" />

Das Ziel ist, wegzukommen von Sicherheit, die auf pauschalen Zusicherungen beruht, hin zu Sicherheit, die sich durch konkrete, unabhängig prüfbare Eigenschaften beschreiben lässt. <break time="1.0s" />

Vertrauen sollte einen Ort haben. <break time="0.6s" />

Befugnis sollte eine Grenze haben. <break time="1.0s" />

Und beides sollte eine Begründung haben.
```

### 25. Von der virtuellen Architektur zum eigenen Silizium  ·  `vo2-de-slide-25.mp3`

On-screen: *Zuerst kommt die Architektur. Das Silizium folgt.*

```
Die virtuelle Architektur von Elara ist der Anfang einer umfassenderen technologischen Entwicklung. <break time="1.0s" />

Heute kann Elara sein Ausführungs- und Kommunikationsmodell auf bestehender Recheninfrastruktur entwickeln und vorführen. <break time="1.0s" />

Mit eigenen Hardwareschnittstellen und FPGA-Implementierungen können nach und nach weitere Aufgaben in unabhängig kontrollierte Schaltkreise wandern. <break time="1.0s" />

Das langfristige Ziel ist, diese architektonischen Prinzipien direkt in eigenem Elara-Silizium umzusetzen. <break time="1.0s" />

Die Abhängigkeit von herkömmlichen Prozessoren verringern. <break time="1.0s" />

Die Notwendigkeit verringern, undurchsichtige Ausführungsmechanismen zu übernehmen. <break time="1.0s" />

Und Sicherheitsgrenzen zu einem Teil der physischen Architektur des Rechnens selbst machen. <break time="1.0s" />

Elara entwickelt nicht einfach eine weitere Schicht auf herkömmlicher Datenverarbeitung. <break time="1.0s" />

Es entwickelt ein alternatives Fundament für das Rechnen.
```

### 26. Mehr als der herkömmliche Computer  ·  `vo2-de-slide-26.mp3`

On-screen: *Eine Architektur. Viele physische Umsetzungen.*

```
Sicherheit sollte nicht für jede Computerumgebung eine völlig andere Philosophie erfordern. <break time="1.0s" />

Von der virtuellen Workstation bis zum eigenen Hardwaregerät. <break time="1.0s" />

Vom privaten Rechner bis zum Unternehmensserver. <break time="1.0s" />

Von isolierten Edge-Geräten bis zu großen Recheninfrastrukturen. <break time="1.0s" />

Elara hat das Ziel, dieselben grundlegenden Ausführungs- und Kommunikationsprinzipien auf unterschiedliche physische Umsetzungen zu übertragen. <break time="1.0s" />

Die Hardware kann sich weiterentwickeln. <break time="0.6s" />

Die Leistung kann wachsen. <break time="1.0s" />

Doch die architektonischen Prinzipien für Befugnis, Kommunikation und Isolation sollten gleich bleiben.
```

### 27. Digitale Souveränität  ·  `vo2-de-slide-27.mp3`

On-screen: *Deine Berechnung. Deine Kommunikation. Deine Befugnis.*

```
Digitale Souveränität bedeutet mehr, als einen Computer zu besitzen. <break time="1.0s" />

Sie bedeutet, echte Befugnis darüber zu haben, was dieser Computer kommuniziert. <break time="1.0s" />

Sie bedeutet zu verstehen, wohin Informationen fließen. <break time="1.0s" />

Sie bedeutet zu bestimmen, welche Geräte an seinem Betrieb beteiligt sind. <break time="1.0s" />

Und sie bedeutet, die Fähigkeit zu behalten, diese Befugnis wieder zu entziehen. <break time="1.0s" />

Elara versucht, diese Fähigkeiten als Eigenschaften der Architektur festzuschreiben, nicht als optionale Softwarefunktionen. <break time="1.0s" />

Denn der Mensch sollte nicht bloß Nutzer einer Recheninfrastruktur sein. <break time="1.0s" />

Der Mensch sollte über sie bestimmen.
```

### 28. Ein neues Fundament des Vertrauens  ·  `vo2-de-slide-28.mp3`

On-screen: *Sicherheit ist nicht die Abwesenheit von Bedrohungen. Sie ist die Begrenzung ihrer Macht.*

```
Die Zukunft sicherer Computer kann nicht allein auf der Hoffnung beruhen, dass jeder Hersteller, jede Firmwarekomponente und jeder Transistor vertrauenswürdig bleibt. <break time="1.0s" />

Wir müssen Architekturen entwickeln, die mit der Möglichkeit einer Kompromittierung rechnen. <break time="1.0s" />

Architekturen, die Berechnung und Kommunikation trennen. <break time="1.0s" />

Architekturen, die unnötige Befugnisse verringern. <break time="1.0s" />

Architekturen, die bewusste, unabhängig kontrollierte Grenzen setzen. <break time="1.0s" />

Elara versucht, Sicherheit von einer Annahme über die zugrunde liegende Maschine in eine Eigenschaft der Bauweise der Computerumgebung zu verwandeln. <break time="1.0s" />

Kein perfektes Vertrauen. <break time="0.6s" />

Kontrolliertes Vertrauen. <break time="0.6s" />

Keine uneingeschränkte Konnektivität. <break time="0.6s" />

Befugte Kommunikation. <break time="0.6s" />

Keine Sicherheit als nachträglicher Gedanke. <break time="0.6s" />

Sicherheit als Architektur.
```

### 29. ELARA  ·  `vo2-de-slide-29.mp3`

On-screen: *Vertraue nicht einfach der Architektur. Gestalte die Grenzen des Vertrauens.*

```
Elara. <break time="1.0s" />

Ein anderes Fundament für das Rechnen. <break time="1.0s" />

Eine andere Beziehung zur Hardware. <break time="0.6s" />

Ein anderes Verständnis von Vertrauen. <break time="1.0s" />

Die Zukunft der digitalen Souveränität beginnt bei der Architektur.
```

## 6. Prüfung der Takes

- Lautstärke und Tempo zwischen den Clips gleich halten; einzelne Clips neu erzeugen, nicht das ganze Set.
- Die Fragen in Folie 1 und 4 sollen am Ende steigen.
- Aufzählungen (Folien 2, 3, 11, 20, 22) als getrennte Schläge.

Erwartete Gesamtdauer: etwa 22.8 Minuten (2317 Wörter).

## 7. Zeitplan (Schätzung bei etwa 2,2 Wörtern pro Sekunde; nach der Aufnahme gemessen)

Die Diashow setzt ihre Bilder auf diese Satzanfänge.

### 01. Die unbequeme Frage (35.79 s)

- `0:00.0` Jeder Computer der Welt beruht auf einer Annahme.
- `0:04.2` Dass sich die Hardware unter seinem Betriebssystem genau so verhält, wie ihr Hersteller es vorgesehen hat.
- `0:10.6` Milliarden von Transistoren.
- `0:12.6` Milliarden mikroskopisch kleiner Verbindungen.
- `0:15.6` Proprietäre Firmware.
- `0:17.4` Undokumentierte interne Mechanismen.
- `0:20.4` Und irgendwo unter allem, was wir sehen, ein gewaltiges Fundament aus stillschweigendem Vertrauen.
- `0:27.1` Doch was passiert, wenn dieses Vertrauen fehl am Platz ist?
- `0:31.2` Was passiert, wenn die Schwachstelle nicht in deiner Software liegt, sondern darunter?

### 02. Das unsichtbare Fundament (37.96 s)

- `0:00.0` Moderne Computer hängen von Komponenten ab, die außerhalb des Blickfelds ihrer Nutzer arbeiten.
- `0:06.4` Management-Prozessoren.
- `0:08.2` Eingebettete Controller.
- `0:10.0` Firmware.
- `0:11.1` Peripherieschnittstellen.
- `0:12.8` Interne Kommunikationsmechanismen.
- `0:15.8` Viele dieser Komponenten arbeiten unabhängig vom Betriebssystem.
- `0:20.4` Manche verfügen über Fähigkeiten, die das Betriebssystem weder vollständig einsehen noch kontrollieren kann.
- `0:27.5` Daraus ergibt sich eine unbequeme Wirklichkeit.
- `0:31.4` Die Sicherheitssoftware, die deinen Computer schützt, kann selbst von Komponenten abhängen, die sie nicht überwachen kann.

### 03. Die Grenzen herkömmlicher Sicherheit (36.44 s)

- `0:00.0` Firewalls.
- `0:01.3` Virenscanner.
- `0:02.6` Sandboxes.
- `0:04.0` Zugriffsrechte.
- `0:06.2` Herkömmliche Sicherheitsmechanismen schützen Computerumgebungen vor Bedrohungen, die sie von ihrer Position aus beobachten können.
- `0:14.4` Doch eine Kompromittierung unterhalb dieser Mechanismen ist eine grundlegend andere Herausforderung.
- `0:20.8` Eine weitere Softwareschicht beseitigt nicht unbedingt die Privilegien der Hardware darunter.
- `0:26.6` Elara geht dieses Problem aus einer anderen Richtung an.
- `0:30.5` Statt die Mauern nur zu verstärken, versucht Elara, die Architektur des Gebäudes selbst zu verändern.

### 04. Eine andere Sicherheitsphilosophie (44.12 s)

- `0:00.0` Was, wenn Sicherheit nicht ausschließlich davon abhinge, die Vertrauenswürdigkeit jeder einzelnen Komponente zu beweisen?
- `0:08.0` Was, wenn man einer möglicherweise kompromittierten Komponente genau die Fähigkeiten entziehen könnte, die ihre Kompromittierung wertvoll machen?
- `0:17.2` Eine Hintertür ist nicht schon deshalb nützlich, weil es sie gibt.
- `0:21.4` Ihr Nutzen hängt davon ab, was sie beobachten, was sie beeinflussen und was sie übermitteln kann.
- `0:27.9` Elara versucht, genau diese Gelegenheiten systematisch einzuschränken.
- `0:32.8` Nicht durch die Annahme, dass sich jede Bedrohung entdecken lässt.
- `0:36.5` Sondern durch eine Umgebung, die so gestaltet ist, dass ganze Kategorien von Bedrohungen weniger Gelegenheiten haben, zu wirken.

### 05. Souveränität der Berechnung (32.52 s)

- `0:00.0` In herkömmlichen Computern sind Berechnung und Kommunikation eng miteinander verflochten.
- `0:06.2` Dieselbe grundlegende Umgebung, die Anwendungen ausführt, kann auch den Zugang zu Netzwerken, Peripheriegeräten und externen Diensten bereitstellen.
- `0:15.7` Elara trennt diese Zuständigkeiten.
- `0:18.7` Berechnung ist eine Fähigkeit.
- `0:21.1` Kommunikation ist eine andere.
- `0:23.8` Und die Befugnis zum einen sollte niemals automatisch die Befugnis zum anderen gewähren.
- `0:29.6` Diese Trennung ist ein Grundprinzip von Elara.

### 06. Das isolierte Fundament (42.76 s)

- `0:00.0` Im Herzen der virtuellen Architektur von Elara liegt eine isolierte Rechenumgebung.
- `0:06.1` Dem grundlegenden Host-Substrat wird der direkte Internetzugang absichtlich vorenthalten.
- `0:12.2` Es braucht keine gewöhnliche Netzwerkverbindung, um seine Rechenaufgaben zu erfüllen.
- `0:17.3` Innerhalb dieser Umgebung baut die virtuelle Maschine von Elara ihre eigene, kontrollierte Kommunikationsarchitektur auf.
- `0:25.4` Das darunterliegende Substrat stellt Rechenressourcen bereit.
- `0:29.5` Die externe Kommunikation aber wird über eine separat eingerichtete Grenze geleitet.
- `0:35.4` Das Ziel ist einfach.
- `0:37.6` Das Fundament sollte keinen eigenen, uneingeschränkten Kanal zur Außenwelt besitzen.

### 07. Der vertrauenswürdige Hardware-Adapter (39.08 s)

- `0:00.0` Elara führt einen unabhängig vertrauenswürdigen Hardware-Adapter ein.
- `0:05.0` Ein physisches Gerät, das dafür ausgelegt ist, eine geschützte Kommunikationsgrenze zwischen dem Elara-Kern und der Welt dahinter herzustellen.
- `0:14.3` Statt das grundlegende Substrat die gewöhnliche externe Kommunikation abwickeln zu lassen, nutzt Elara eine eigene Schnittstelle.
- `0:22.6` Der Adapter wird zu einem kontrollierten Ein- und Ausgangspunkt für geschützte Informationen.
- `0:28.3` Eine physische Komponente mit einer bewusst eng gefassten Aufgabe.
- `0:33.0` Weniger Funktionen.
- `0:34.8` Weniger Komplexität.
- `0:36.7` Weniger unnötige Befugnisse.

### 08. Vertrauen herstellen (48.12 s)

- `0:00.0` Bevor geschützte Kommunikation beginnen kann, müssen der Elara-Kern und sein vertrauenswürdiger Hardware-Adapter eine kryptografische Beziehung herstellen.
- `0:09.9` Elara führt dafür ein vom Menschen gesteuertes Kopplungsverfahren ein.
- `0:14.7` Statt einfach ein gewöhnliches Passwort über eine herkömmliche Tastatur einzugeben, arbeitet man mit Zahlenwerten, die sich ständig bewegen.
- `0:23.6` Das schafft eine zusätzliche Trennung zwischen herkömmlichen Eingabeereignissen und den Informationen, für die sie stehen.
- `0:31.2` Zusammen mit einer geschützten Kopplungsumgebung bildet diese Interaktion die Grundlage für einen verschlüsselten Kommunikationstunnel.
- `0:39.6` Vertrauen ist dann nicht länger nur eine unsichtbare Annahme, die vom Computer geerbt wird.
- `0:45.3` Es wird zu einer bewussten Handlung des Menschen.

### 09. Der Tunnel in der Maschine (43.0 s)

- `0:00.0` Sobald die kryptografische Beziehung hergestellt ist, können Informationen durch einen verschlüsselten Tunnel zwischen dem Elara-Kern und seinem vertrauenswürdigen Hardware-Adapter reisen.
- `0:11.6` Das grundlegende Substrat kann am Transport dieser Informationen beteiligt sein.
- `0:17.1` Doch die Architektur ist darauf ausgelegt, dieses Substrat nicht zu einem befugten Empfänger der geschützten Kommunikation zu machen.
- `0:25.1` Es ist ein grundlegender Unterschied, ob man Informationen trägt oder sie versteht.
- `0:31.0` Eine Komponente kann den Transport übernehmen, ohne dass ihr bewusst die Bedeutung dessen anvertraut wird, was sie transportiert.
- `0:38.9` Elara macht aus dieser Unterscheidung ein architektonisches Prinzip.

### 10. Informationen unvorhersehbar machen (50.83 s)

- `0:00.0` Ein geschütztes Kommunikationssystem sollte mehr tun, als nur den offensichtlichen Inhalt einer Nachricht zu verbergen.
- `0:07.4` Wiederholte Handlungen sollten nicht unbedingt erkennbare Muster in den verschlüsselten Daten erzeugen.
- `0:13.8` Moderne kryptografische Verfahren können dafür sorgen, dass identische Informationen bei aufeinanderfolgenden Übertragungen jedes Mal anders verschlüsselt dargestellt werden.
- `0:24.8` Eine Authentifizierung kann außerdem verhindern, dass unbefugte Änderungen akzeptiert werden.
- `0:31.1` Das Ziel ist, den Kommunikationsstrom immer weniger geeignet zu machen für Beobachtung, Vorhersage, Manipulation und das Vortäuschen einer fremden Identität.
- `0:42.6` Das grundlegende Substrat wird so zum Träger von authentifiziertem Chiffretext, statt ein vorgesehener Teilnehmer des Gesprächs zu sein.

### 11. Mehr als Verschlüsselung (46.68 s)

- `0:00.0` Verschlüsselung schützt den Inhalt einer Kommunikation.
- `0:04.0` Doch auch Kommunikationsmuster können Informationen verraten.
- `0:08.5` Die Größe einer Nachricht.
- `0:10.5` Der Zeitpunkt einer Übertragung.
- `0:12.8` Die Häufigkeit der Aktivität.
- `0:15.7` Die Architektur von Elara bietet eine Grundlage, auf der weitere Mechanismen zum Schutz des Datenverkehrs entwickelt werden können.
- `0:23.6` Übertragungseinheiten fester Größe.
- `0:26.3` Fülldaten.
- `0:27.6` Kontrolliertes Timing.
- `0:29.3` Kryptografisch geschützte Sitzungsabfolgen.
- `0:32.6` Diese Mechanismen können die Menge an aussagekräftigen Informationen verringern, die über beobachtbare Kommunikationsmuster preisgegeben werden.
- `0:41.7` Denn zu schützen, was gesagt wird, ist nur ein Teil davon, ein Gespräch zu schützen.

### 12. Die menschliche Schnittstelle sichern (57.0 s)

- `0:00.0` Die Tastatur.
- `0:01.6` Die Maus.
- `0:02.7` Das Mikrofon.
- `0:04.1` Die Kamera.
- `0:06.3` An diesen Punkten wird menschliches Handeln zu digitaler Information.
- `0:11.3` Herkömmliche Architekturen legen diese Informationen unter Umständen mehreren zwischengeschalteten Komponenten offen, bevor sie ihr eigentliches Ziel erreichen.
- `0:21.4` Das Konzept der vertrauenswürdigen Gerätebrücke von Elara zielt darauf ab, die Kommunikation unterstützter Peripheriegeräte näher an ihrem physischen Ursprung zu schützen.
- `0:32.4` Informationen können verschlüsselt werden, bevor sie in die herkömmliche Host-Umgebung gelangen, und dann zu ihrem befugten Ziel innerhalb von Elara geleitet werden.
- `0:42.5` Der zwischengeschalteten Umgebung muss die ursprüngliche Eingabe nicht bewusst zur Verfügung gestellt werden.
- `0:49.0` Der Schutz von Informationen sollte beginnen, bevor diese Informationen durch eine möglicherweise nicht vertrauenswürdige Infrastruktur laufen.

### 13. Physische Befugnis (46.11 s)

- `0:00.0` Softwareberechtigungen sind nur so vertrauenswürdig wie die Umgebung, die sie durchsetzen soll.
- `0:06.3` Die umfassendere Hardware-Sicherheitsphilosophie von Elara eröffnet die Möglichkeit einer unabhängig durchgesetzten physischen Befugnis.
- `0:15.1` Eine eigene Hardwarekomponente kann mitentscheiden, ob eine Kommunikationsschnittstelle oder ein sensibles Peripheriegerät überhaupt verfügbar ist.
- `0:24.7` Eine Kamera, die physisch getrennt ist, lässt sich nicht durch einen gewöhnlichen Softwarebefehl einschalten.
- `0:31.3` Ein Mikrofon ohne Strom kann keinen Ton aufnehmen.
- `0:35.4` Indem Elara ausgewählte Sicherheitsentscheidungen aus der Hauptrechenumgebung herausverlagert, versucht es, seine Abhängigkeit davon zu verringern, dass Software sich selbst überwacht.

### 14. Physischer Widerruf (49.95 s)

- `0:00.0` Ein vertrauenswürdiger Kommunikationsadapter bringt etwas mit, das rein softwaredefinierte Sicherheit nicht immer bieten kann.
- `0:08.3` Einen greifbaren Kontrollpunkt.
- `0:11.4` Wird die vertrauenswürdige Kommunikationsschnittstelle entfernt oder deaktiviert, kann das die geschützte externe Verbindung widerrufen.
- `0:20.1` Die isolierte Rechenumgebung kann lokal weiterlaufen.
- `0:23.9` Doch ihr vorgesehener Kommunikationsweg steht nicht mehr zur Verfügung.
- `0:28.6` Keine komplizierte Firewall-Konfiguration.
- `0:32.0` Keine Abhängigkeit davon, dass eine Anwendung eine geänderte Berechtigung richtig auslegt.
- `0:38.1` Eine physische Handlung mit einer direkt sichtbaren Folge.
- `0:42.2` Vorausgesetzt, die übrigen externen Schnittstellen sind ebenfalls isoliert, behält der Mensch die Befugnis, die Verbindung zu trennen.

### 15. Das Isolierte verbinden (39.39 s)

- `0:00.0` Ein isolierter Computer ist wertvoll.
- `0:03.3` Doch die moderne Welt lebt von Zusammenarbeit.
- `0:07.0` Elara erweitert seine geschützte Kommunikationsarchitektur über den einzelnen Rechner hinaus.
- `0:13.2` Über unabhängig authentifizierte und verschlüsselte Internettunnel können getrennte Elara-Umgebungen miteinander kommunizieren.
- `0:21.2` Jede Umgebung behält ihre eigene Sicherheitsgrenze.
- `0:25.0` Jede behält ihre eigene Kommunikationsbefugnis.
- `0:28.8` Das Internet wird zur Transportinfrastruktur, die diese isolierten Rechendomänen verbindet.
- `0:34.6` Es muss nicht zu einer uneingeschränkten Erweiterung ihrer grundlegenden Substrate werden.

### 16. Unabhängige Vertrauensdomänen (39.97 s)

- `0:00.0` Stell dir Tausende von Elara-Umgebungen vor.
- `0:03.9` Privathaushalte.
- `0:05.3` Unternehmen.
- `0:06.4` Forschungseinrichtungen.
- `0:08.0` Rechenzentren.
- `0:09.3` Industrieanlagen.
- `0:11.4` Jede legt ihre eigenen geschützten Kommunikationsgrenzen unabhängig fest.
- `0:16.9` Statt Konnektivität als Grund zu sehen, die Isolation aufzugeben, nutzt Elara kontrollierte Konnektivität, um sie zu erweitern.
- `0:25.6` Ein Netzwerk aus einzeln verwalteten Rechenumgebungen.
- `0:29.3` Jede fähig zu kommunizieren.
- `0:31.9` Jede fähig, selbst zu bestimmen, welche Kommunikation sie annimmt.
- `0:36.3` Und jede darauf ausgelegt, ihre eigenen Grenzen zu wahren.

### 17. Identität vor Verbindung (44.43 s)

- `0:00.0` Einen anderen Computer erreichen zu können, sollte nicht automatisch die Befugnis verleihen, mit seiner geschützten Umgebung zu kommunizieren.
- `0:08.6` Authentifizierte Geräteidentitäten können es Elara-Umgebungen ermöglichen, genau festzulegen, mit welchen Endpunkten sie kommunizieren wollen.
- `0:18.5` Eine Verbindung kann verschlüsselt sein und trotzdem zur falschen Gegenstelle führen.
- `0:24.0` Deshalb muss Identität mit Vertraulichkeit einhergehen.
- `0:28.4` Jede geschützte Beziehung sollte einen erkennbaren Ursprung, ein befugtes Ziel und eine ausdrücklich hergestellte kryptografische Grundlage haben.
- `0:38.6` Das Netzwerk sorgt für Erreichbarkeit.
- `0:42.0` Die Endpunkte stellen Vertrauen her.

### 18. Das Prinzip der minimalen Offenlegung (48.35 s)

- `0:00.0` Moderne Computer bündeln Informationen, Privilegien und Zuständigkeiten häufig in hochkomplexen Umgebungen.
- `0:08.2` Die Philosophie von Elara geht in die entgegengesetzte Richtung.
- `0:12.9` Eine Rechenkomponente sollte die Informationen erhalten, die sie für ihre Aufgabe braucht.
- `0:19.0` Eine Transportkomponente sollte die Informationen erhalten, die sie braucht, um ihre Pakete zuzustellen.
- `0:26.0` Ein Peripherie-Controller sollte nur die Befugnis erhalten, die er für den Betrieb seines vorgesehenen Geräts benötigt.
- `0:33.7` Zuständigkeiten sollten ausdrücklich festgelegt sein.
- `0:37.8` Privilegien sollten begrenzt sein.
- `0:40.8` Und unnötige Offenlegung sollte als architektonischer Mangel gelten, nicht als unvermeidliche Eigenschaft von Computern.

### 19. Den Kommunikationsweg entschärfen (57.16 s)

- `0:00.0` Elara behauptet nicht, dass sich jeder verborgene Hardwaremechanismus aufspüren lässt.
- `0:05.7` Ebenso wenig behauptet es, dass Software bösartige Schaltkreise physisch aus einem vorhandenen Prozessor entfernen kann.
- `0:13.5` Stattdessen setzt Elara bei einer der grundlegenden Voraussetzungen vieler von außen gesteuerter Kompromittierungen an.
- `0:20.7` Kommunikation.
- `0:22.8` Ein Mechanismus, der Informationen senden soll, braucht einen nutzbaren Sendeweg.
- `0:28.4` Ein Mechanismus, der Anweisungen von außen empfangen soll, braucht einen nutzbaren Empfangsweg.
- `0:34.8` Indem Elara den gewöhnlichen Kommunikationszugang entfernt und unabhängig kontrollierte, authentifizierte Kanäle einführt, versucht es, diese Mechanismen deutlich schwerer ausnutzbar zu machen.
- `0:47.5` Die mögliche Hintertür kann weiterhin existieren.
- `0:51.4` Doch ihre Fähigkeit, an von außen koordinierten Aktivitäten mitzuwirken, lässt sich einschränken.

### 20. Die Angriffskette unterbrechen (49.01 s)

- `0:00.0` Eine erfolgreiche Kompromittierung der Hardware aus der Ferne kann eine ganze Reihe von Fähigkeiten erfordern.
- `0:06.9` Zugang zu Informationen.
- `0:09.3` Die Fähigkeit, sie zu deuten.
- `0:11.7` Die Fähigkeit, sie zu übermitteln.
- `0:14.2` Ein Ziel, das sie empfangen kann.
- `0:16.8` Und in manchen Fällen ein externer Mechanismus, der Anweisungen zurückschicken kann.
- `0:22.2` Elara versucht, entlang dieser Abfolge unabhängige Hürden zu errichten.
- `0:27.1` Unnötige Kommunikationsbefugnisse entfernen.
- `0:30.5` Vorgesehene Datenströme schützen.
- `0:33.1` Endpunkte authentifizieren.
- `0:35.4` Externe Schnittstellen einschränken.
- `0:38.2` Das Ziel ist nicht, sich auf eine einzige perfekte Verteidigung zu verlassen.
- `0:42.9` Es geht darum, dass ein erfolgreicher Angriff mehrere unabhängig gestaltete Grenzen überwinden muss.

### 21. Kompromittierungen eindämmen (50.36 s)

- `0:00.0` Keine ernsthafte Sicherheitsarchitektur sollte auf der Annahme beruhen, dass jede Komponente für immer unkompromittiert bleibt.
- `0:08.9` Die Folgen eines Fehlers zählen ebenso viel wie seine Wahrscheinlichkeit.
- `0:14.1` Die Philosophie von Elara besteht darin, Zuständigkeiten in klar abgegrenzten Domänen einzuschließen.
- `0:21.3` Ein Fehler in einer Komponente sollte nicht automatisch uneingeschränkten Zugriff auf alle anderen Komponenten gewähren.
- `0:29.0` Ein kompromittierter Kommunikationsendpunkt sollte nicht automatisch neue Vertrauensbeziehungen herstellen.
- `0:36.0` Eine fehlgeschlagene Authentifizierung sollte nicht automatisch auf eine ungeschützte Verbindung zurückfallen.
- `0:42.9` Sicherheit ist nicht bloß die Verhinderung von Fehlern.
- `0:46.8` Sie ist der Umgang damit, wozu ein Fehler werden darf.

### 22. Im Fehlerfall sperren (53.39 s)

- `0:00.0` Viele Systeme sind darauf ausgelegt, ununterbrochene Verfügbarkeit an die erste Stelle zu setzen.
- `0:06.7` Fällt ein Mechanismus aus, übernimmt ein anderer.
- `0:10.4` Doch in einer sicherheitskritischen Umgebung kann eine ungeschützte Ausweichlösung genau den Schutz untergraben, den das System bieten sollte.
- `0:19.4` Die von Elara vorgeschlagenen geschützten Kommunikationsmechanismen sollten im Fehlerfall sperren.
- `0:26.0` Eine ungültige Identität.
- `0:28.7` Ein Authentifizierungsfehler.
- `0:31.2` Eine unerwartete Kommunikationsabfolge.
- `0:34.6` Eine verlorene Verbindung zur vertrauenswürdigen Hardware.
- `0:38.7` Solche Zustände sollten die betroffene Kommunikation beenden oder aussetzen, statt ihren Schutz stillschweigend herabzustufen.
- `0:47.0` Verfügbarkeit ist wertvoll.
- `0:49.8` Aber sie sollte die Sicherheit nicht stillschweigend aushebeln.

### 23. Die vertrauenswürdige Rechenbasis verkleinern (50.52 s)

- `0:00.0` Jede weitere Komponente, der sensible Informationen anvertraut werden, macht es schwieriger, Sicherheit herzustellen.
- `0:07.8` Jedes unnötige Privileg schafft eine weitere mögliche Gelegenheit zur Kompromittierung.
- `0:14.0` Elara versucht, die Zahl der Komponenten, denen ausdrücklich vertraut werden muss, so klein wie möglich zu halten.
- `0:21.2` Eigene Adapter mit eng gefassten Aufgaben.
- `0:24.7` Kontrollierte Kommunikationsschnittstellen.
- `0:27.9` Unabhängige Authentifizierung.
- `0:30.6` Klar definierte Ausführungsgrenzen.
- `0:33.8` Das Ziel ist nicht einfach, noch mehr Sicherheitssoftware zu schaffen.
- `0:38.0` Es geht darum, die Menge an Maschinerie zu verringern, von der die Sicherheit abhängen muss.
- `0:43.5` Und diese Maschinerie immer besser für Inspektion, Verifikation und unabhängige Prüfung zugänglich zu machen.

### 24. Sicherheit durch architektonische Transparenz (52.19 s)

- `0:00.0` Eine Sicherheitsarchitektur muss letztlich in der Lage sein, schwierige Fragen zu beantworten.
- `0:06.3` Welche Komponenten können auf Informationen zugreifen?
- `0:10.5` Welche Komponenten können eine Kommunikation einleiten?
- `0:14.7` Welche Schnittstellen können Daten übertragen?
- `0:18.1` Wo werden kryptografische Identitäten hergestellt?
- `0:21.9` Was passiert, wenn die Authentifizierung fehlschlägt?
- `0:25.8` Die architektonischen Grenzen von Elara sollen diese Fragen immer deutlicher sichtbar machen.
- `0:31.9` Das Ziel ist, wegzukommen von Sicherheit, die auf pauschalen Zusicherungen beruht, hin zu Sicherheit, die sich durch konkrete, unabhängig prüfbare Eigenschaften beschreiben lässt.
- `0:43.4` Vertrauen sollte einen Ort haben.
- `0:46.3` Befugnis sollte eine Grenze haben.
- `0:49.3` Und beides sollte eine Begründung haben.

### 25. Von der virtuellen Architektur zum eigenen Silizium (57.16 s)

- `0:00.0` Die virtuelle Architektur von Elara ist der Anfang einer umfassenderen technologischen Entwicklung.
- `0:06.7` Heute kann Elara sein Ausführungs- und Kommunikationsmodell auf bestehender Recheninfrastruktur entwickeln und vorführen.
- `0:14.8` Mit eigenen Hardwareschnittstellen und FPGA-Implementierungen können nach und nach weitere Aufgaben in unabhängig kontrollierte Schaltkreise wandern.
- `0:24.7` Das langfristige Ziel ist, diese architektonischen Prinzipien direkt in eigenem Elara-Silizium umzusetzen.
- `0:32.4` Die Abhängigkeit von herkömmlichen Prozessoren verringern.
- `0:36.5` Die Notwendigkeit verringern, undurchsichtige Ausführungsmechanismen zu übernehmen.
- `0:41.8` Und Sicherheitsgrenzen zu einem Teil der physischen Architektur des Rechnens selbst machen.
- `0:48.1` Elara entwickelt nicht einfach eine weitere Schicht auf herkömmlicher Datenverarbeitung.
- `0:53.5` Es entwickelt ein alternatives Fundament für das Rechnen.

### 26. Mehr als der herkömmliche Computer (40.44 s)

- `0:00.0` Sicherheit sollte nicht für jede Computerumgebung eine völlig andere Philosophie erfordern.
- `0:06.2` Von der virtuellen Workstation bis zum eigenen Hardwaregerät.
- `0:10.7` Vom privaten Rechner bis zum Unternehmensserver.
- `0:14.5` Von isolierten Edge-Geräten bis zu großen Recheninfrastrukturen.
- `0:19.5` Elara hat das Ziel, dieselben grundlegenden Ausführungs- und Kommunikationsprinzipien auf unterschiedliche physische Umsetzungen zu übertragen.
- `0:28.9` Die Hardware kann sich weiterentwickeln.
- `0:31.6` Die Leistung kann wachsen.
- `0:33.6` Doch die architektonischen Prinzipien für Befugnis, Kommunikation und Isolation sollten gleich bleiben.

### 27. Digitale Souveränität (40.59 s)

- `0:00.0` Digitale Souveränität bedeutet mehr, als einen Computer zu besitzen.
- `0:05.2` Sie bedeutet, echte Befugnis darüber zu haben, was dieser Computer kommuniziert.
- `0:10.9` Sie bedeutet zu verstehen, wohin Informationen fließen.
- `0:15.2` Sie bedeutet zu bestimmen, welche Geräte an seinem Betrieb beteiligt sind.
- `0:20.1` Und sie bedeutet, die Fähigkeit zu behalten, diese Befugnis wieder zu entziehen.
- `0:25.7` Elara versucht, diese Fähigkeiten als Eigenschaften der Architektur festzuschreiben, nicht als optionale Softwarefunktionen.
- `0:33.9` Denn der Mensch sollte nicht bloß Nutzer einer Recheninfrastruktur sein.
- `0:38.2` Der Mensch sollte über sie bestimmen.

### 28. Ein neues Fundament des Vertrauens (55.33 s)

- `0:00.0` Die Zukunft sicherer Computer kann nicht allein auf der Hoffnung beruhen, dass jeder Hersteller, jede Firmwarekomponente und jeder Transistor vertrauenswürdig bleibt.
- `0:11.0` Wir müssen Architekturen entwickeln, die mit der Möglichkeit einer Kompromittierung rechnen.
- `0:16.5` Architekturen, die Berechnung und Kommunikation trennen.
- `0:20.8` Architekturen, die unnötige Befugnisse verringern.
- `0:24.7` Architekturen, die bewusste, unabhängig kontrollierte Grenzen setzen.
- `0:30.0` Elara versucht, Sicherheit von einer Annahme über die zugrunde liegende Maschine in eine Eigenschaft der Bauweise der Computerumgebung zu verwandeln.
- `0:39.6` Kein perfektes Vertrauen.
- `0:42.0` Kontrolliertes Vertrauen.
- `0:44.4` Keine uneingeschränkte Konnektivität.
- `0:47.4` Befugte Kommunikation.
- `0:50.0` Keine Sicherheit als nachträglicher Gedanke.
- `0:53.2` Sicherheit als Architektur.

### 29. ELARA (14.29 s)

- `0:00.0` Elara.
- `0:01.6` Ein anderes Fundament für das Rechnen.
- `0:04.6` Eine andere Beziehung zur Hardware.
- `0:07.1` Ein anderes Verständnis von Vertrauen.
- `0:10.1` Die Zukunft der digitalen Souveränität beginnt bei der Architektur.

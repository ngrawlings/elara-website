# ELARA
## Jenseits des Vertrauens in die Hardware

**Präsentation:** Hardware-Sicherheit und Souveränität der Kommunikation
**Übersetzung** von `05-hardware-security-narration.md`, in Standarddeutsch. Gleiche Zahl an Sätzen pro Folie wie im Englischen, damit die Szenen auf denselben Satz fallen.

---

## Slide 01 — Die unbequeme Frage

### On-screen text

**Was, wenn man der Hardware selbst nicht trauen kann?**

### Narration

Jeder Computer der Welt beruht auf einer Annahme.

Dass sich die Hardware unter seinem Betriebssystem genau so verhält, wie ihr Hersteller es vorgesehen hat.

Milliarden von Transistoren. Milliarden mikroskopisch kleiner Verbindungen. Proprietäre Firmware. Undokumentierte interne Mechanismen.

Und irgendwo unter allem, was wir sehen, ein gewaltiges Fundament aus stillschweigendem Vertrauen.

Doch was passiert, wenn dieses Vertrauen fehl am Platz ist?

Was passiert, wenn die Schwachstelle nicht in deiner Software liegt, sondern darunter?

---

## Slide 02 — Das unsichtbare Fundament

### On-screen text

**Die privilegierteste Komponente ist oft die am wenigsten sichtbare.**

### Narration

Moderne Computer hängen von Komponenten ab, die außerhalb des Blickfelds ihrer Nutzer arbeiten.

Management-Prozessoren. Eingebettete Controller. Firmware. Peripherieschnittstellen. Interne Kommunikationsmechanismen.

Viele dieser Komponenten arbeiten unabhängig vom Betriebssystem.

Manche verfügen über Fähigkeiten, die das Betriebssystem weder vollständig einsehen noch kontrollieren kann.

Daraus ergibt sich eine unbequeme Wirklichkeit.

Die Sicherheitssoftware, die deinen Computer schützt, kann selbst von Komponenten abhängen, die sie nicht überwachen kann.

---

## Slide 03 — Die Grenzen herkömmlicher Sicherheit

### On-screen text

**Ein Fundament sichert man nicht, indem man höhere Mauern baut.**

### Narration

Firewalls. Virenscanner. Sandboxes. Zugriffsrechte.

Herkömmliche Sicherheitsmechanismen schützen Computerumgebungen vor Bedrohungen, die sie von ihrer Position aus beobachten können.

Doch eine Kompromittierung unterhalb dieser Mechanismen ist eine grundlegend andere Herausforderung.

Eine weitere Softwareschicht beseitigt nicht unbedingt die Privilegien der Hardware darunter.

Elara geht dieses Problem aus einer anderen Richtung an.

Statt die Mauern nur zu verstärken, versucht Elara, die Architektur des Gebäudes selbst zu verändern.

---

## Slide 04 — Eine andere Sicherheitsphilosophie

### On-screen text

**Kompromittierung nicht nur verhindern. Ihre Folgen eindämmen.**

### Narration

Was, wenn Sicherheit nicht ausschließlich davon abhinge, die Vertrauenswürdigkeit jeder einzelnen Komponente zu beweisen?

Was, wenn man einer möglicherweise kompromittierten Komponente genau die Fähigkeiten entziehen könnte, die ihre Kompromittierung wertvoll machen?

Eine Hintertür ist nicht schon deshalb nützlich, weil es sie gibt.

Ihr Nutzen hängt davon ab, was sie beobachten, was sie beeinflussen und was sie übermitteln kann.

Elara versucht, genau diese Gelegenheiten systematisch einzuschränken.

Nicht durch die Annahme, dass sich jede Bedrohung entdecken lässt.

Sondern durch eine Umgebung, die so gestaltet ist, dass ganze Kategorien von Bedrohungen weniger Gelegenheiten haben, zu wirken.

---

## Slide 05 — Souveränität der Berechnung

### On-screen text

**Die Fähigkeit zu rechnen darf nicht automatisch die Befugnis zur Kommunikation bedeuten.**

### Narration

In herkömmlichen Computern sind Berechnung und Kommunikation eng miteinander verflochten.

Dieselbe grundlegende Umgebung, die Anwendungen ausführt, kann auch den Zugang zu Netzwerken, Peripheriegeräten und externen Diensten bereitstellen.

Elara trennt diese Zuständigkeiten.

Berechnung ist eine Fähigkeit.

Kommunikation ist eine andere.

Und die Befugnis zum einen sollte niemals automatisch die Befugnis zum anderen gewähren.

Diese Trennung ist ein Grundprinzip von Elara.

---

## Slide 06 — Das isolierte Fundament

### On-screen text

**Ein grundlegendes Substrat ohne direkten Internetzugang.**

### Narration

Im Herzen der virtuellen Architektur von Elara liegt eine isolierte Rechenumgebung.

Dem grundlegenden Host-Substrat wird der direkte Internetzugang absichtlich vorenthalten.

Es braucht keine gewöhnliche Netzwerkverbindung, um seine Rechenaufgaben zu erfüllen.

Innerhalb dieser Umgebung baut die virtuelle Maschine von Elara ihre eigene, kontrollierte Kommunikationsarchitektur auf.

Das darunterliegende Substrat stellt Rechenressourcen bereit.

Die externe Kommunikation aber wird über eine separat eingerichtete Grenze geleitet.

Das Ziel ist einfach.

Das Fundament sollte keinen eigenen, uneingeschränkten Kanal zur Außenwelt besitzen.

---

## Slide 07 — Der vertrauenswürdige Hardware-Adapter

### On-screen text

**Vertrauen beginnt an einer physischen Grenze.**

### Narration

Elara führt einen unabhängig vertrauenswürdigen Hardware-Adapter ein.

Ein physisches Gerät, das dafür ausgelegt ist, eine geschützte Kommunikationsgrenze zwischen dem Elara-Kern und der Welt dahinter herzustellen.

Statt das grundlegende Substrat die gewöhnliche externe Kommunikation abwickeln zu lassen, nutzt Elara eine eigene Schnittstelle.

Der Adapter wird zu einem kontrollierten Ein- und Ausgangspunkt für geschützte Informationen.

Eine physische Komponente mit einer bewusst eng gefassten Aufgabe.

Weniger Funktionen.

Weniger Komplexität.

Weniger unnötige Befugnisse.

---

## Slide 08 — Vertrauen herstellen

### On-screen text

**Vertrauen stellt der Mensch her. Es wird nicht von der Maschine geerbt.**

### Narration

Bevor geschützte Kommunikation beginnen kann, müssen der Elara-Kern und sein vertrauenswürdiger Hardware-Adapter eine kryptografische Beziehung herstellen.

Elara führt dafür ein vom Menschen gesteuertes Kopplungsverfahren ein.

Statt einfach ein gewöhnliches Passwort über eine herkömmliche Tastatur einzugeben, arbeitet man mit Zahlenwerten, die sich ständig bewegen.

Das schafft eine zusätzliche Trennung zwischen herkömmlichen Eingabeereignissen und den Informationen, für die sie stehen.

Zusammen mit einer geschützten Kopplungsumgebung bildet diese Interaktion die Grundlage für einen verschlüsselten Kommunikationstunnel.

Vertrauen ist dann nicht länger nur eine unsichtbare Annahme, die vom Computer geerbt wird.

Es wird zu einer bewussten Handlung des Menschen.

---

## Slide 09 — Der Tunnel in der Maschine

### On-screen text

**Transport muss nicht Zugriff bedeuten.**

### Narration

Sobald die kryptografische Beziehung hergestellt ist, können Informationen durch einen verschlüsselten Tunnel zwischen dem Elara-Kern und seinem vertrauenswürdigen Hardware-Adapter reisen.

Das grundlegende Substrat kann am Transport dieser Informationen beteiligt sein.

Doch die Architektur ist darauf ausgelegt, dieses Substrat nicht zu einem befugten Empfänger der geschützten Kommunikation zu machen.

Es ist ein grundlegender Unterschied, ob man Informationen trägt oder sie versteht.

Eine Komponente kann den Transport übernehmen, ohne dass ihr bewusst die Bedeutung dessen anvertraut wird, was sie transportiert.

Elara macht aus dieser Unterscheidung ein architektonisches Prinzip.

---

## Slide 10 — Informationen unvorhersehbar machen

### On-screen text

**Dieselbe Handlung muss nicht dieselbe äußere Darstellung erzeugen.**

### Narration

Ein geschütztes Kommunikationssystem sollte mehr tun, als nur den offensichtlichen Inhalt einer Nachricht zu verbergen.

Wiederholte Handlungen sollten nicht unbedingt erkennbare Muster in den verschlüsselten Daten erzeugen.

Moderne kryptografische Verfahren können dafür sorgen, dass identische Informationen bei aufeinanderfolgenden Übertragungen jedes Mal anders verschlüsselt dargestellt werden.

Eine Authentifizierung kann außerdem verhindern, dass unbefugte Änderungen akzeptiert werden.

Das Ziel ist, den Kommunikationsstrom immer weniger geeignet zu machen für Beobachtung, Vorhersage, Manipulation und das Vortäuschen einer fremden Identität.

Das grundlegende Substrat wird so zum Träger von authentifiziertem Chiffretext, statt ein vorgesehener Teilnehmer des Gesprächs zu sein.

---

## Slide 11 — Mehr als Verschlüsselung

### On-screen text

**Selbst Schweigen kann etwas verraten.**

### Narration

Verschlüsselung schützt den Inhalt einer Kommunikation.

Doch auch Kommunikationsmuster können Informationen verraten.

Die Größe einer Nachricht. Der Zeitpunkt einer Übertragung. Die Häufigkeit der Aktivität.

Die Architektur von Elara bietet eine Grundlage, auf der weitere Mechanismen zum Schutz des Datenverkehrs entwickelt werden können.

Übertragungseinheiten fester Größe. Fülldaten. Kontrolliertes Timing. Kryptografisch geschützte Sitzungsabfolgen.

Diese Mechanismen können die Menge an aussagekräftigen Informationen verringern, die über beobachtbare Kommunikationsmuster preisgegeben werden.

Denn zu schützen, was gesagt wird, ist nur ein Teil davon, ein Gespräch zu schützen.

---

## Slide 12 — Die menschliche Schnittstelle sichern

### On-screen text

**Schutz sollte dort beginnen, wo Informationen in die Maschine gelangen.**

### Narration

Die Tastatur. Die Maus. Das Mikrofon. Die Kamera.

An diesen Punkten wird menschliches Handeln zu digitaler Information.

Herkömmliche Architekturen legen diese Informationen unter Umständen mehreren zwischengeschalteten Komponenten offen, bevor sie ihr eigentliches Ziel erreichen.

Das Konzept der vertrauenswürdigen Gerätebrücke von Elara zielt darauf ab, die Kommunikation unterstützter Peripheriegeräte näher an ihrem physischen Ursprung zu schützen.

Informationen können verschlüsselt werden, bevor sie in die herkömmliche Host-Umgebung gelangen, und dann zu ihrem befugten Ziel innerhalb von Elara geleitet werden.

Der zwischengeschalteten Umgebung muss die ursprüngliche Eingabe nicht bewusst zur Verfügung gestellt werden.

Der Schutz von Informationen sollte beginnen, bevor diese Informationen durch eine möglicherweise nicht vertrauenswürdige Infrastruktur laufen.

---

## Slide 13 — Physische Befugnis

### On-screen text

**Manche Sicherheitsentscheidungen sollten außerhalb der Software liegen.**

### Narration

Softwareberechtigungen sind nur so vertrauenswürdig wie die Umgebung, die sie durchsetzen soll.

Die umfassendere Hardware-Sicherheitsphilosophie von Elara eröffnet die Möglichkeit einer unabhängig durchgesetzten physischen Befugnis.

Eine eigene Hardwarekomponente kann mitentscheiden, ob eine Kommunikationsschnittstelle oder ein sensibles Peripheriegerät überhaupt verfügbar ist.

Eine Kamera, die physisch getrennt ist, lässt sich nicht durch einen gewöhnlichen Softwarebefehl einschalten.

Ein Mikrofon ohne Strom kann keinen Ton aufnehmen.

Indem Elara ausgewählte Sicherheitsentscheidungen aus der Hauptrechenumgebung herausverlagert, versucht es, seine Abhängigkeit davon zu verringern, dass Software sich selbst überwacht.

---

## Slide 14 — Physischer Widerruf

### On-screen text

**Der Mensch behält die letzte Befugnis, die Verbindung zu trennen.**

### Narration

Ein vertrauenswürdiger Kommunikationsadapter bringt etwas mit, das rein softwaredefinierte Sicherheit nicht immer bieten kann.

Einen greifbaren Kontrollpunkt.

Wird die vertrauenswürdige Kommunikationsschnittstelle entfernt oder deaktiviert, kann das die geschützte externe Verbindung widerrufen.

Die isolierte Rechenumgebung kann lokal weiterlaufen.

Doch ihr vorgesehener Kommunikationsweg steht nicht mehr zur Verfügung.

Keine komplizierte Firewall-Konfiguration.

Keine Abhängigkeit davon, dass eine Anwendung eine geänderte Berechtigung richtig auslegt.

Eine physische Handlung mit einer direkt sichtbaren Folge.

Vorausgesetzt, die übrigen externen Schnittstellen sind ebenfalls isoliert, behält der Mensch die Befugnis, die Verbindung zu trennen.

---

## Slide 15 — Das Isolierte verbinden

### On-screen text

**Isolation muss nicht Trennung bedeuten.**

### Narration

Ein isolierter Computer ist wertvoll.

Doch die moderne Welt lebt von Zusammenarbeit.

Elara erweitert seine geschützte Kommunikationsarchitektur über den einzelnen Rechner hinaus.

Über unabhängig authentifizierte und verschlüsselte Internettunnel können getrennte Elara-Umgebungen miteinander kommunizieren.

Jede Umgebung behält ihre eigene Sicherheitsgrenze.

Jede behält ihre eigene Kommunikationsbefugnis.

Das Internet wird zur Transportinfrastruktur, die diese isolierten Rechendomänen verbindet.

Es muss nicht zu einer uneingeschränkten Erweiterung ihrer grundlegenden Substrate werden.

---

## Slide 16 — Unabhängige Vertrauensdomänen

### On-screen text

**Verbundene Umgebungen. Unabhängig geschützt.**

### Narration

Stell dir Tausende von Elara-Umgebungen vor.

Privathaushalte. Unternehmen. Forschungseinrichtungen. Rechenzentren. Industrieanlagen.

Jede legt ihre eigenen geschützten Kommunikationsgrenzen unabhängig fest.

Statt Konnektivität als Grund zu sehen, die Isolation aufzugeben, nutzt Elara kontrollierte Konnektivität, um sie zu erweitern.

Ein Netzwerk aus einzeln verwalteten Rechenumgebungen.

Jede fähig zu kommunizieren.

Jede fähig, selbst zu bestimmen, welche Kommunikation sie annimmt.

Und jede darauf ausgelegt, ihre eigenen Grenzen zu wahren.

---

## Slide 17 — Identität vor Verbindung

### On-screen text

**Eine Verbindung sollte nie mit Vertrauen verwechselt werden.**

### Narration

Einen anderen Computer erreichen zu können, sollte nicht automatisch die Befugnis verleihen, mit seiner geschützten Umgebung zu kommunizieren.

Authentifizierte Geräteidentitäten können es Elara-Umgebungen ermöglichen, genau festzulegen, mit welchen Endpunkten sie kommunizieren wollen.

Eine Verbindung kann verschlüsselt sein und trotzdem zur falschen Gegenstelle führen.

Deshalb muss Identität mit Vertraulichkeit einhergehen.

Jede geschützte Beziehung sollte einen erkennbaren Ursprung, ein befugtes Ziel und eine ausdrücklich hergestellte kryptografische Grundlage haben.

Das Netzwerk sorgt für Erreichbarkeit.

Die Endpunkte stellen Vertrauen her.

---

## Slide 18 — Das Prinzip der minimalen Offenlegung

### On-screen text

**Keine Komponente sollte mehr wissen, als sie wissen muss.**

### Narration

Moderne Computer bündeln Informationen, Privilegien und Zuständigkeiten häufig in hochkomplexen Umgebungen.

Die Philosophie von Elara geht in die entgegengesetzte Richtung.

Eine Rechenkomponente sollte die Informationen erhalten, die sie für ihre Aufgabe braucht.

Eine Transportkomponente sollte die Informationen erhalten, die sie braucht, um ihre Pakete zuzustellen.

Ein Peripherie-Controller sollte nur die Befugnis erhalten, die er für den Betrieb seines vorgesehenen Geräts benötigt.

Zuständigkeiten sollten ausdrücklich festgelegt sein.

Privilegien sollten begrenzt sein.

Und unnötige Offenlegung sollte als architektonischer Mangel gelten, nicht als unvermeidliche Eigenschaft von Computern.

---

## Slide 19 — Den Kommunikationsweg entschärfen

### On-screen text

**Einer Hintertür ohne nutzbaren Kommunikationskanal fehlt ein Großteil ihres Werts.**

### Narration

Elara behauptet nicht, dass sich jeder verborgene Hardwaremechanismus aufspüren lässt.

Ebenso wenig behauptet es, dass Software bösartige Schaltkreise physisch aus einem vorhandenen Prozessor entfernen kann.

Stattdessen setzt Elara bei einer der grundlegenden Voraussetzungen vieler von außen gesteuerter Kompromittierungen an.

Kommunikation.

Ein Mechanismus, der Informationen senden soll, braucht einen nutzbaren Sendeweg.

Ein Mechanismus, der Anweisungen von außen empfangen soll, braucht einen nutzbaren Empfangsweg.

Indem Elara den gewöhnlichen Kommunikationszugang entfernt und unabhängig kontrollierte, authentifizierte Kanäle einführt, versucht es, diese Mechanismen deutlich schwerer ausnutzbar zu machen.

Die mögliche Hintertür kann weiterhin existieren.

Doch ihre Fähigkeit, an von außen koordinierten Aktivitäten mitzuwirken, lässt sich einschränken.

---

## Slide 20 — Die Angriffskette unterbrechen

### On-screen text

**Ein Angriff muss in mehr als einer Phase erfolgreich sein.**

### Narration

Eine erfolgreiche Kompromittierung der Hardware aus der Ferne kann eine ganze Reihe von Fähigkeiten erfordern.

Zugang zu Informationen.

Die Fähigkeit, sie zu deuten.

Die Fähigkeit, sie zu übermitteln.

Ein Ziel, das sie empfangen kann.

Und in manchen Fällen ein externer Mechanismus, der Anweisungen zurückschicken kann.

Elara versucht, entlang dieser Abfolge unabhängige Hürden zu errichten.

Unnötige Kommunikationsbefugnisse entfernen.

Vorgesehene Datenströme schützen.

Endpunkte authentifizieren.

Externe Schnittstellen einschränken.

Das Ziel ist nicht, sich auf eine einzige perfekte Verteidigung zu verlassen.

Es geht darum, dass ein erfolgreicher Angriff mehrere unabhängig gestaltete Grenzen überwinden muss.

---

## Slide 21 — Kompromittierungen eindämmen

### On-screen text

**Ein einzelner Fehler sollte nicht automatisch das ganze System zu Fall bringen.**

### Narration

Keine ernsthafte Sicherheitsarchitektur sollte auf der Annahme beruhen, dass jede Komponente für immer unkompromittiert bleibt.

Die Folgen eines Fehlers zählen ebenso viel wie seine Wahrscheinlichkeit.

Die Philosophie von Elara besteht darin, Zuständigkeiten in klar abgegrenzten Domänen einzuschließen.

Ein Fehler in einer Komponente sollte nicht automatisch uneingeschränkten Zugriff auf alle anderen Komponenten gewähren.

Ein kompromittierter Kommunikationsendpunkt sollte nicht automatisch neue Vertrauensbeziehungen herstellen.

Eine fehlgeschlagene Authentifizierung sollte nicht automatisch auf eine ungeschützte Verbindung zurückfallen.

Sicherheit ist nicht bloß die Verhinderung von Fehlern.

Sie ist der Umgang damit, wozu ein Fehler werden darf.

---

## Slide 22 — Im Fehlerfall sperren

### On-screen text

**Wenn sich kein Vertrauen herstellen lässt, sollte die Kommunikation enden.**

### Narration

Viele Systeme sind darauf ausgelegt, ununterbrochene Verfügbarkeit an die erste Stelle zu setzen.

Fällt ein Mechanismus aus, übernimmt ein anderer.

Doch in einer sicherheitskritischen Umgebung kann eine ungeschützte Ausweichlösung genau den Schutz untergraben, den das System bieten sollte.

Die von Elara vorgeschlagenen geschützten Kommunikationsmechanismen sollten im Fehlerfall sperren.

Eine ungültige Identität.

Ein Authentifizierungsfehler.

Eine unerwartete Kommunikationsabfolge.

Eine verlorene Verbindung zur vertrauenswürdigen Hardware.

Solche Zustände sollten die betroffene Kommunikation beenden oder aussetzen, statt ihren Schutz stillschweigend herabzustufen.

Verfügbarkeit ist wertvoll.

Aber sie sollte die Sicherheit nicht stillschweigend aushebeln.

---

## Slide 23 — Die vertrauenswürdige Rechenbasis verkleinern

### On-screen text

**Je weniger du vertrauen musst, desto mehr kannst du prüfen.**

### Narration

Jede weitere Komponente, der sensible Informationen anvertraut werden, macht es schwieriger, Sicherheit herzustellen.

Jedes unnötige Privileg schafft eine weitere mögliche Gelegenheit zur Kompromittierung.

Elara versucht, die Zahl der Komponenten, denen ausdrücklich vertraut werden muss, so klein wie möglich zu halten.

Eigene Adapter mit eng gefassten Aufgaben.

Kontrollierte Kommunikationsschnittstellen.

Unabhängige Authentifizierung.

Klar definierte Ausführungsgrenzen.

Das Ziel ist nicht einfach, noch mehr Sicherheitssoftware zu schaffen.

Es geht darum, die Menge an Maschinerie zu verringern, von der die Sicherheit abhängen muss.

Und diese Maschinerie immer besser für Inspektion, Verifikation und unabhängige Prüfung zugänglich zu machen.

---

## Slide 24 — Sicherheit durch architektonische Transparenz

### On-screen text

**Sicherheit sollte nachweisbar sein, nicht nur beworben.**

### Narration

Eine Sicherheitsarchitektur muss letztlich in der Lage sein, schwierige Fragen zu beantworten.

Welche Komponenten können auf Informationen zugreifen?

Welche Komponenten können eine Kommunikation einleiten?

Welche Schnittstellen können Daten übertragen?

Wo werden kryptografische Identitäten hergestellt?

Was passiert, wenn die Authentifizierung fehlschlägt?

Die architektonischen Grenzen von Elara sollen diese Fragen immer deutlicher sichtbar machen.

Das Ziel ist, wegzukommen von Sicherheit, die auf pauschalen Zusicherungen beruht, hin zu Sicherheit, die sich durch konkrete, unabhängig prüfbare Eigenschaften beschreiben lässt.

Vertrauen sollte einen Ort haben.

Befugnis sollte eine Grenze haben.

Und beides sollte eine Begründung haben.

---

## Slide 25 — Von der virtuellen Architektur zum eigenen Silizium

### On-screen text

**Zuerst kommt die Architektur. Das Silizium folgt.**

### Narration

Die virtuelle Architektur von Elara ist der Anfang einer umfassenderen technologischen Entwicklung.

Heute kann Elara sein Ausführungs- und Kommunikationsmodell auf bestehender Recheninfrastruktur entwickeln und vorführen.

Mit eigenen Hardwareschnittstellen und FPGA-Implementierungen können nach und nach weitere Aufgaben in unabhängig kontrollierte Schaltkreise wandern.

Das langfristige Ziel ist, diese architektonischen Prinzipien direkt in eigenem Elara-Silizium umzusetzen.

Die Abhängigkeit von herkömmlichen Prozessoren verringern.

Die Notwendigkeit verringern, undurchsichtige Ausführungsmechanismen zu übernehmen.

Und Sicherheitsgrenzen zu einem Teil der physischen Architektur des Rechnens selbst machen.

Elara entwickelt nicht einfach eine weitere Schicht auf herkömmlicher Datenverarbeitung.

Es entwickelt ein alternatives Fundament für das Rechnen.

---

## Slide 26 — Mehr als der herkömmliche Computer

### On-screen text

**Eine Architektur. Viele physische Umsetzungen.**

### Narration

Sicherheit sollte nicht für jede Computerumgebung eine völlig andere Philosophie erfordern.

Von der virtuellen Workstation bis zum eigenen Hardwaregerät.

Vom privaten Rechner bis zum Unternehmensserver.

Von isolierten Edge-Geräten bis zu großen Recheninfrastrukturen.

Elara hat das Ziel, dieselben grundlegenden Ausführungs- und Kommunikationsprinzipien auf unterschiedliche physische Umsetzungen zu übertragen.

Die Hardware kann sich weiterentwickeln.

Die Leistung kann wachsen.

Doch die architektonischen Prinzipien für Befugnis, Kommunikation und Isolation sollten gleich bleiben.

---

## Slide 27 — Digitale Souveränität

### On-screen text

**Deine Berechnung. Deine Kommunikation. Deine Befugnis.**

### Narration

Digitale Souveränität bedeutet mehr, als einen Computer zu besitzen.

Sie bedeutet, echte Befugnis darüber zu haben, was dieser Computer kommuniziert.

Sie bedeutet zu verstehen, wohin Informationen fließen.

Sie bedeutet zu bestimmen, welche Geräte an seinem Betrieb beteiligt sind.

Und sie bedeutet, die Fähigkeit zu behalten, diese Befugnis wieder zu entziehen.

Elara versucht, diese Fähigkeiten als Eigenschaften der Architektur festzuschreiben, nicht als optionale Softwarefunktionen.

Denn der Mensch sollte nicht bloß Nutzer einer Recheninfrastruktur sein.

Der Mensch sollte über sie bestimmen.

---

## Slide 28 — Ein neues Fundament des Vertrauens

### On-screen text

**Sicherheit ist nicht die Abwesenheit von Bedrohungen. Sie ist die Begrenzung ihrer Macht.**

### Narration

Die Zukunft sicherer Computer kann nicht allein auf der Hoffnung beruhen, dass jeder Hersteller, jede Firmwarekomponente und jeder Transistor vertrauenswürdig bleibt.

Wir müssen Architekturen entwickeln, die mit der Möglichkeit einer Kompromittierung rechnen.

Architekturen, die Berechnung und Kommunikation trennen.

Architekturen, die unnötige Befugnisse verringern.

Architekturen, die bewusste, unabhängig kontrollierte Grenzen setzen.

Elara versucht, Sicherheit von einer Annahme über die zugrunde liegende Maschine in eine Eigenschaft der Bauweise der Computerumgebung zu verwandeln.

Kein perfektes Vertrauen.

Kontrolliertes Vertrauen.

Keine uneingeschränkte Konnektivität.

Befugte Kommunikation.

Keine Sicherheit als nachträglicher Gedanke.

Sicherheit als Architektur.

---

## Slide 29 — ELARA

### On-screen text

# ELARA

**Vertraue nicht einfach der Architektur.  
Gestalte die Grenzen des Vertrauens.**

Isolierte Berechnung.  
Kontrollierte Kommunikation.  
Digitale Souveränität.

**elaracore.eu**

### Narration

Elara.

Ein anderes Fundament für das Rechnen.

Eine andere Beziehung zur Hardware.

Ein anderes Verständnis von Vertrauen.

Die Zukunft der digitalen Souveränität beginnt bei der Architektur.

import type { ArchPage } from "../types";

export const security: ArchPage = {
  slug: "security",
  nav: "Sicherheit",
  title: "Sicherheitsmodell",
  headline: "Isolation als Eigenschaft der Bauform der Maschine.",
  lede:
    "Die meisten Systeme ziehen Mauern um einen geteilten Speicherraum. Elara beginnt am anderen Ende: Kein Programm hat eine Anweisung, mit der es den Speicher eines anderen Programms benennen könnte, und daher gibt es standardmäßig nichts Geteiltes, das verteidigt werden müsste.",
  teaser: "Die Mechanismen, die Belege und was wir nicht behaupten.",
  blocks: [
    {
      kind: "callout",
      title: "Die ehrliche Zusammenfassung",
      body: "So entworfen, dass Programme einander nicht erreichen können. Heute durch den Schutzcode der virtuellen Maschine durchgesetzt. Vom Projekt umfangreich getestet. Nicht bewiesen, nicht unabhängig geprüft und noch nicht in Silizium.",
    },
    {
      kind: "cards",
      heading: "Sechs Mechanismen, eine Idee",
      intro: "Jeder Mechanismus ist in der virtuellen Maschine implementiert und durch Tests abgedeckt. Sie sind geschichtet, sodass kein einzelner das ganze Argument trägt.",
      cards: [
        {
          title: "1. Privater Worker-Zustand",
          status: "working",
          body: "Jeder Worker hat seine eigenen Register, lokalen Variablen, seine eigene Byte-Arena und seinen eigenen verborgenen Aufrufstapel. Es gibt keine rohen Zeiger und keine Anweisung, die den Zustand eines anderen Workers benennt.",
        },
        {
          title: "2. Handles, die ablaufen",
          status: "working",
          body: "Geteilter Speicher wird nur über Handles mit Generationsstempel in einer Tabelle pro Kernel erreicht. Veraltete, gefälschte und kernelübergreifende Handles werden abgewiesen, und Bereichsprüfungen sind überlaufsicher.",
        },
        {
          title: "3. Ein Besitzer, mit Nullen gefüllt",
          status: "working",
          body: "Ein geteiltes Objekt hat einen einzigen besitzenden Worker, Nicht-Besitzer werden abgewiesen, und die Übergabe entzieht dem Gebenden den Zugriff. Neue Allokationen kommen mit Nullen gefüllt an.",
        },
        {
          title: "4. Kopien, niemals Zeiger",
          status: "working",
          body: "Programme kommunizieren über begrenzte Kopien. Die virtuelle Maschine, nicht die Nachricht, hält fest, wer sie gesendet hat, und Zugriffslisten werden im Moment des Sendens durchgesetzt.",
        },
        {
          title: "5. Befugnis, die sich nicht beanspruchen lässt",
          status: "working",
          body: "Die Berechtigung beginnt bei null, und ein Programm kann seine eigene nicht erhöhen. Operationen auf Systemebene wie das Starten und Beenden von Prozessen und das Ändern von Zugriffslisten erfordern eine Berechtigungsstufe, die von außen gewährt wird.",
        },
        {
          title: "6. Fehler bleiben, wo sie entstehen",
          status: "working",
          body: "Unzulässige Operationen lösen klassifizierte Fehler aus, die pro Worker oder pro Prozess behandelt werden. Warteschlangen sind begrenzt, der Sender trägt die Schuld, und die Steuerdaten des Aufrufstapels sind für das Programm unsichtbar.",
        },
      ],
    },
    {
      kind: "cards",
      heading: "Vom Befehlssatz bis zum Desktop",
      cards: [
        {
          title: "Anwendungen haben keine Systemaufrufe",
          status: "working",
          body: "Jede Elara-Anwendung ist ein gepacktes Image, das als eigener Prozess geladen wird. Sie erreicht das Betriebssystem nur, indem sie Diensten Nachrichten sendet, etwa den Befugnissen für Dateisystem, Prozesse, Netzwerk, Fenster und Benutzer, die die von der Maschine gestempelte Identität jedes Aufrufers sehen.",
          points: [
            "Die Befugnisse sind vertrauenswürdiger Code und Teil der vertrauenswürdigen Basis.",
            "Browser, Terminal, Editor und Entwicklungswerkzeuge sind gewöhnliche Anwendungen, die in der Elara-Sprache geschrieben sind. Das Skript einer Webseite läuft im Browser, der innerhalb der Isolation der Maschine läuft, ohne nativen Notausgang außerhalb der virtuellen Maschine.",
          ],
        },
        {
          title: "Zulassung von Code",
          status: "partial",
          body: "Die Prozess-Befugnis kann Entwicklersignaturen vor dem Start prüfen. Standardmäßig werden signierte Images geprüft und unsignierte Images laufen trotzdem, und die Zertifizierungsstelle für Entwickler ist ein Platzhalter für die Entwicklung. Verpflichtendes Signieren wird noch nicht durchgesetzt.",
        },
      ],
    },
    {
      kind: "stats",
      heading: "Was die Tests sagen",
      items: [
        { value: "391", label: "auf Scheitern ausgelegte Fehlerproben (11.098 generierte Instanzen)" },
        { value: "146", label: "positive Kontrollprogramme" },
        { value: "228", label: "C-Unit-Tests" },
        { value: "76", label: "Proben des Security Test Centre" },
      ],
      note: "Zuletzt gemessen am 21. und 22. November 2026 durch Ausführen der vorgefertigten Test-Binärdateien des Projekts: 11.083 von 11.098 generierten Fehlerinstanzen bestanden (15 Fehlschläge, die das Projekt noch nicht diagnostiziert hat oder die veraltete Proben sind), 218 von 218 C-Unit-Tests bestanden auf dem gebauten Runner, und das Host-Harness des Security Test Centre bestand 14 von 14 Prüfungen, die 70 Verweigerungs-Untertests abdecken. Was diese Ergebnisse belegen und was nicht, findest du unter Verifikation.",
    },
    {
      kind: "list",
      heading: "Was wir nicht behaupten",
      intro: "Sicherheitsaussagen brauchen klare Grenzen. Dies sind die Aussagen, die diese Website nicht macht.",
      items: [
        "Dass Elara unhackbar, immun oder beweisbar sicher ist. Die Belege sind Tests und Design, kein formaler Beweis und kein unabhängiges Audit.",
        "Dass die Isolation heute von Hardware durchgesetzt wird. Sie wird von der virtuellen Maschine in Software durchgesetzt. Dieselben Regeln sind die Designabsicht für das Silizium, und ein Hardware-Modell stimmt in der Simulation mit der virtuellen Maschine überein, wobei ein Teil der Durchsetzung dort noch nicht gezeigt ist.",
        "Dass eine Anwendung eine andere niemals verlangsamen kann. Der Scheduler ist fair, aber es gibt noch keine CPU- oder Speicherkontingente.",
        "Dass freigegebener Speicher gelöscht wird. Allokationen kommen mit Nullen gefüllt an, aber Speicher wird beim Freigeben nicht gelöscht.",
        "Dass nur signierter Code läuft. Die Signaturprüfung existiert, ist aber standardmäßig nicht verpflichtend.",
        "Dass die virtuelle Maschine frei von Fehlern ist. Die eigene Testsuite des Projekts hat echte Fehler gefunden und behoben, darunter Rechteausweitungen – genau deshalb gibt es sie.",
      ],
    },
    {
      kind: "text",
      heading: "Wo das durchgesetzt wird",
      paragraphs: [
        "Alles oben Beschriebene wird von der virtuellen Maschine in C durchgesetzt. Ein Fehler in diesem Interpreter ist ein Fehler in der Grenze, und deshalb investiert das Projekt in Proben, die auf Scheitern ausgelegt sind: Jede versucht eine unzulässige Operation und besteht nur, wenn die Maschine genau den erwarteten Fehler auslöst. Das Ziel der Silizium-Arbeit ist, dieselben Regeln in Hardware zu verlagern, wo sie nicht durch einen Defekt in Host-Software umgangen werden können. Wie weit das gediehen ist, zeigt die Seite Silizium.",
      ],
    },
  ],
};

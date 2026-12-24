/*
 * The Elara OS download section: editions, the restricted-jurisdiction list and the page copy, in each language.
 *
 * An edition's file is offered only once it exists in the downloads folder on the server (DOWNLOADS_DIR, see
 * src/lib/download.ts); until then the page says it is not available yet. To publish a release, copy the image
 * there under the name in `file` — no deploy needed.
 */
import type { Lang } from "@/i18n/config";
import restricted from "./restricted-jurisdictions.json";

export type Edition = {
  id: string;
  file: string;
  name: Record<Lang, string>;
  body: Record<Lang, string>;
  note?: Record<Lang, string>;
};

export const EDITIONS: Edition[] = [
  {
    id: "pc",
    file: "elara-os-x86_64.iso",
    name: { en: "PC and virtual machines (x86-64)", es: "PC y máquinas virtuales (x86-64)", de: "PC und virtuelle Maschinen (x86-64)" },
    body: {
      en: "The installer ISO. Boot it in a virtual machine, or write it to a USB stick (it is a hybrid image); its setup wizard downloads the newest signed release from elaracore.eu and installs Elara OS. Tested in QEMU and VirtualBox.",
      es: "La ISO de instalación. Arráncala en una máquina virtual o grábala en una memoria USB (es una imagen híbrida); su asistente de instalación descarga la versión firmada más reciente desde elaracore.eu e instala Elara OS. Probada en QEMU y VirtualBox.",
      de: "Das Installations-ISO. Starte es in einer virtuellen Maschine oder schreib es auf einen USB-Stick (es ist ein Hybrid-Abbild); sein Einrichtungsassistent lädt die neueste signierte Version von elaracore.eu herunter und installiert Elara OS. Getestet in QEMU und VirtualBox.",
    },
    note: {
      en: "Installing needs an internet connection and replaces what is on the chosen disk: use a virtual disk, or a disk you can wipe.",
      es: "La instalación necesita conexión a internet y sustituye lo que haya en el disco elegido: usa un disco virtual o un disco que puedas borrar.",
      de: "Die Installation braucht eine Internetverbindung und ersetzt, was auf dem gewählten Datenträger ist: Nimm einen virtuellen Datenträger oder einen, den du löschen kannst.",
    },
  },
  {
    id: "rpi5",
    file: "elara-os-rpi5.img.xz",
    name: { en: "Raspberry Pi 5", es: "Raspberry Pi 5", de: "Raspberry Pi 5" },
    body: {
      en: "A compressed SD card image for the Raspberry Pi 5.",
      es: "Una imagen comprimida de tarjeta SD para la Raspberry Pi 5.",
      de: "Ein komprimiertes SD-Karten-Abbild für den Raspberry Pi 5.",
    },
    note: {
      en: "Experimental: so far tested only in QEMU, not on the board itself.",
      es: "Experimental: de momento solo se ha probado en QEMU, no en la propia placa.",
      de: "Experimentell: bisher nur in QEMU getestet, nicht auf dem Board selbst.",
    },
  },
  {
    id: "android",
    file: "elara-remote-android.apk",
    name: { en: "Elara Remote for Android", es: "Elara Remote para Android", de: "Elara Remote für Android" },
    body: {
      en: "The mobile version of the Elara remote desktop client. It connects to an Elara OS computer through an Elara TLS tunnel and shows its desktop on your phone, with the mobile desktop on small screens. Android 8.0 or newer.",
      es: "La versión móvil del cliente de escritorio remoto de Elara. Se conecta a un ordenador con Elara OS a través de un túnel TLS de Elara y muestra su escritorio en tu móvil, con el escritorio móvil en pantallas pequeñas. Android 8.0 o posterior.",
      de: "Die mobile Version des Elara-Remote-Desktop-Clients. Sie verbindet sich über einen Elara-TLS-Tunnel mit einem Rechner mit Elara OS und zeigt dessen Desktop auf deinem Smartphone, auf kleinen Bildschirmen den mobilen Desktop. Android 8.0 oder neuer.",
    },
    note: {
      en: "Version 0.1.6, a debug build of 24 December 2026, so far tested on the Android emulator. To install it, allow your browser or file manager to install apps from unknown sources.",
      es: "Versión 0.1.6, una compilación de depuración del 24 de diciembre de 2026, de momento probada en el emulador de Android. Para instalarla, permite que tu navegador o gestor de archivos instale aplicaciones de origen desconocido.",
      de: "Version 0.1.6, ein Debug-Build vom 24. Dezember 2026, bisher im Android-Emulator getestet. Zum Installieren erlaube deinem Browser oder Dateimanager, Apps aus unbekannten Quellen zu installieren.",
    },
  },
  {
    id: "linux-amd64",
    file: "elara-remote-desktop_amd64.deb",
    name: { en: "Elara Remote for Linux (x86-64)", es: "Elara Remote para Linux (x86-64)", de: "Elara Remote für Linux (x86-64)" },
    body: {
      en: "The Elara remote desktop client for Debian and Ubuntu, as a .deb package. It shows the desktop of an Elara OS computer through an Elara TLS tunnel: the computer sends drawing instructions rather than pixels, and the client draws them itself, using Vulkan when a driver is present.",
      es: "El cliente de escritorio remoto de Elara para Debian y Ubuntu, como paquete .deb. Muestra el escritorio de un ordenador con Elara OS a través de un túnel TLS de Elara: el ordenador envía instrucciones de dibujo en lugar de píxeles y el cliente las dibuja él mismo, con Vulkan cuando hay un controlador.",
      de: "Der Elara-Remote-Desktop-Client für Debian und Ubuntu als .deb-Paket. Er zeigt den Desktop eines Rechners mit Elara OS über einen Elara-TLS-Tunnel: Der Rechner schickt Zeichenanweisungen statt Pixeln, und der Client zeichnet sie selbst, mit Vulkan, wenn ein Treiber vorhanden ist.",
    },
    note: {
      en: "Version 0.1.0, build of 20 December 2026. Needs a release with OpenSSL 3, such as Debian 12 or Ubuntu 22.04 or newer. Install with: sudo apt install ./elara-remote-desktop_amd64.deb",
      es: "Versión 0.1.0, compilación del 20 de diciembre de 2026. Necesita una versión con OpenSSL 3, como Debian 12 o Ubuntu 22.04 o posterior. Instálalo con: sudo apt install ./elara-remote-desktop_amd64.deb",
      de: "Version 0.1.0, Build vom 20. Dezember 2026. Braucht eine Version mit OpenSSL 3, etwa Debian 12 oder Ubuntu 22.04 oder neuer. Installieren mit: sudo apt install ./elara-remote-desktop_amd64.deb",
    },
  },
  {
    id: "linux-arm64",
    file: "elara-remote-desktop_arm64.deb",
    name: { en: "Elara Remote for Linux (64-bit ARM)", es: "Elara Remote para Linux (ARM de 64 bits)", de: "Elara Remote für Linux (64-Bit-ARM)" },
    body: {
      en: "The Elara remote desktop client for Debian and Ubuntu, as a .deb package. It shows the desktop of an Elara OS computer through an Elara TLS tunnel: the computer sends drawing instructions rather than pixels, and the client draws them itself, using Vulkan when a driver is present.",
      es: "El cliente de escritorio remoto de Elara para Debian y Ubuntu, como paquete .deb. Muestra el escritorio de un ordenador con Elara OS a través de un túnel TLS de Elara: el ordenador envía instrucciones de dibujo en lugar de píxeles y el cliente las dibuja él mismo, con Vulkan cuando hay un controlador.",
      de: "Der Elara-Remote-Desktop-Client für Debian und Ubuntu als .deb-Paket. Er zeigt den Desktop eines Rechners mit Elara OS über einen Elara-TLS-Tunnel: Der Rechner schickt Zeichenanweisungen statt Pixeln, und der Client zeichnet sie selbst, mit Vulkan, wenn ein Treiber vorhanden ist.",
    },
    note: {
      en: "Version 0.1.0, build of 20 December 2026. Needs a release with OpenSSL 3, such as Debian 12 or Ubuntu 22.04 or newer. Install with: sudo apt install ./elara-remote-desktop_arm64.deb",
      es: "Versión 0.1.0, compilación del 20 de diciembre de 2026. Necesita una versión con OpenSSL 3, como Debian 12 o Ubuntu 22.04 o posterior. Instálalo con: sudo apt install ./elara-remote-desktop_arm64.deb",
      de: "Version 0.1.0, Build vom 20. Dezember 2026. Braucht eine Version mit OpenSSL 3, etwa Debian 12 oder Ubuntu 22.04 oder neuer. Installieren mit: sudo apt install ./elara-remote-desktop_arm64.deb",
    },
  },
];

export const editionByFile = (file: string) => EDITIONS.find((e) => e.file === file);

/**
 * The Restricted Jurisdictions under the Elara Territorial Distribution Policy (EULA section 6), from
 * restricted-jurisdictions.json (which scripts/update-geoip.mjs also reads to build the IP filter).
 */
export type Restricted = {
  code: string;
  country: string;
  region?: string;
  name: Record<Lang, string>;
  law?: string;
  effective?: Record<Lang, string>;
  /** Why the jurisdiction is restricted: why its law is incompatible with Elara's business model, or the business decision. */
  reason?: Record<Lang, string>;
};
export const RESTRICTED: Restricted[] = restricted.entries;
export const RESTRICTED_UPDATED = restricted.updated;

const en = {
  eyebrow: "ELARA OS · DOWNLOAD",
  title: "Download Elara OS",
  lede: "Disk images of Elara OS for PCs, virtual machines and the Raspberry Pi 5, and the Elara Remote client for Android and Linux. Free for private, non-commercial use; companies that wish to use Elara OS, please contact info@elaracore.eu. Before you download, read and accept the end user licence agreement.",
  editionsTitle: "Editions",
  noticeTitle: "Pre-alpha release: for demonstration only",
  noticeBody: [
    "This release of Elara OS is pre-alpha. It is meant for trying out and demonstrating Elara, not for everyday use.",
    "At this time it uses only mock code-signing keys, so the signatures on the system and its updates do not yet prove where the software came from.",
    "It is not yet ready for secure systems. Do not use it to protect sensitive data or on machines that need to be secure.",
  ],
  noticeConfirm: "I understand, download",
  noticeCancel: "Cancel",
  unavailable: "Not available yet: planned for the first public release in late December 2026.",
  download: "Download",
  locked: "Accept the licence agreement below to download",
  gateTitle: "End user licence agreement",
  gateIntro: "Elara OS is proprietary software. You may only download and use it under this agreement. Read it in full below, or open it on its own page.",
  openFull: "Open the agreement on its own page",
  readList: "See the list of Restricted Jurisdictions",
  acceptEula: "I have read and accept the Elara OS end user licence agreement (version of 13 December 2026), and I will use Elara OS only privately and non-commercially.",
  acceptTerritory: "I confirm that I am not in a Restricted Jurisdiction and that I will not install, use or pass on Elara OS in one.",
  confirm: "Accept and continue",
  sending: "Saving…",
  failed: "Something went wrong saving your acceptance. Please try again.",
  accepted: "You have accepted the licence agreement (version of 13 December 2026). The downloads below are unlocked in this browser.",
  needAgain: "The licence agreement has changed since you last accepted it. Please read and accept the current version.",
  privacyNote: "We store that this browser accepted the agreement, which version and when, but not your IP address. See the privacy policy.",
  listTitle: "Restricted Jurisdictions",
  listLede: "The list of Restricted Jurisdictions under the Elara Territorial Distribution Policy. It is part of the Elara OS end user licence agreement (section 6).",
  listWhy: "Elara OS is not distributed in the jurisdictions below. A jurisdiction is listed when it has adopted a law that is incompatible with Elara's business model, such as a law that requires operating systems to verify, collect or pass on their users' age, or a law that can require service providers to build in access for the authorities. The law and the reason are given beside each entry, and a jurisdiction is restricted from the date its law is adopted, even if the law takes effect later. Jurisdictions listed without a law are restricted by business decision, with the reason given beside them.",
  listUpdated: "List of 22 December 2026",
  listIp: "Downloads are switched off for internet addresses located in these jurisdictions. The location is estimated from the IP address using IP geolocation data by DB-IP (db-ip.com, CC BY 4.0), so it can occasionally be wrong; the licence terms apply wherever you actually are.",
  blockedTitle: "Not available in your location",
  blocked: "Your internet address appears to be in a Restricted Jurisdiction, so Elara OS cannot be downloaded from here. If you think this is a mistake, write to info@elaracore.eu.",
  geoUnavailable: "Downloads are temporarily unavailable. Please try again later.",
  listChanges: "Changes to this list are subject to applicable notice requirements, existing contractual rights and mandatory consumer protection legislation.",
  backToDownload: "Back to the download page",
};

export type DownloadCopy = typeof en;

const es: DownloadCopy = {
  eyebrow: "ELARA OS · DESCARGA",
  title: "Descargar Elara OS",
  lede: "Imágenes de disco de Elara OS para PC, máquinas virtuales y la Raspberry Pi 5, y el cliente Elara Remote para Android y Linux. Gratis para uso privado y no comercial; las empresas que quieran usar Elara OS deben escribir a info@elaracore.eu. Antes de descargar, lee y acepta el contrato de licencia de usuario final.",
  editionsTitle: "Ediciones",
  noticeTitle: "Versión prealfa: solo para demostración",
  noticeBody: [
    "Esta versión de Elara OS es prealfa. Sirve para probar y demostrar Elara, no para el uso diario.",
    "Por ahora solo usa claves de firma de código de prueba (simuladas), así que las firmas del sistema y de sus actualizaciones todavía no demuestran de dónde procede el software.",
    "Todavía no está preparada para sistemas seguros. No la uses para proteger datos sensibles ni en equipos que deban ser seguros.",
  ],
  noticeConfirm: "Entendido, descargar",
  noticeCancel: "Cancelar",
  unavailable: "Aún no disponible: prevista para la primera versión pública, a finales de diciembre de 2026.",
  download: "Descargar",
  locked: "Acepta el contrato de licencia de abajo para descargar",
  gateTitle: "Contrato de licencia de usuario final",
  gateIntro: "Elara OS es software propietario. Solo puedes descargarlo y usarlo conforme a este contrato. Léelo entero aquí abajo o ábrelo en su propia página.",
  openFull: "Abrir el contrato en su propia página",
  readList: "Ver la lista de Jurisdicciones Restringidas",
  acceptEula: "He leído y acepto el contrato de licencia de usuario final de Elara OS (versión del 13 de diciembre de 2026) y usaré Elara OS solo de forma privada y no comercial.",
  acceptTerritory: "Confirmo que no me encuentro en una Jurisdicción Restringida y que no instalaré, usaré ni cederé Elara OS en ninguna.",
  confirm: "Aceptar y continuar",
  sending: "Guardando…",
  failed: "Algo ha fallado al guardar tu aceptación. Vuelve a intentarlo.",
  accepted: "Has aceptado el contrato de licencia (versión del 13 de diciembre de 2026). Las descargas de abajo están desbloqueadas en este navegador.",
  needAgain: "El contrato de licencia ha cambiado desde la última vez que lo aceptaste. Lee y acepta la versión vigente.",
  privacyNote: "Guardamos que este navegador aceptó el contrato, qué versión y cuándo, pero no tu dirección IP. Consulta la política de privacidad.",
  listTitle: "Jurisdicciones Restringidas",
  listLede: "La lista de Jurisdicciones Restringidas según la Política de Distribución Territorial de Elara. Forma parte del contrato de licencia de usuario final de Elara OS (sección 6).",
  listWhy: "Elara OS no se distribuye en las jurisdicciones siguientes. Una jurisdicción figura en la lista cuando ha adoptado una ley incompatible con el modelo de negocio de Elara, como una ley que obliga a los sistemas operativos a verificar, recoger o transmitir la edad de sus usuarios, o una ley que puede obligar a los proveedores de servicios a incorporar acceso para las autoridades. Junto a cada entrada figuran la ley y el motivo, y la jurisdicción queda restringida desde la fecha en que se adopta la ley, aunque entre en vigor más tarde. Las jurisdicciones que figuran sin ley están restringidas por decisión empresarial, con el motivo indicado al lado.",
  listUpdated: "Lista del 22 de diciembre de 2026",
  listIp: "Las descargas están desactivadas para las direcciones de internet situadas en estas jurisdicciones. La ubicación se estima a partir de la dirección IP con datos de geolocalización de DB-IP (db-ip.com, CC BY 4.0), así que alguna vez puede fallar; las condiciones de la licencia se aplican allí donde realmente estés.",
  blockedTitle: "No disponible en tu ubicación",
  blocked: "Tu dirección de internet parece estar en una Jurisdicción Restringida, así que Elara OS no se puede descargar desde aquí. Si crees que es un error, escribe a info@elaracore.eu.",
  geoUnavailable: "Las descargas no están disponibles en este momento. Vuelve a intentarlo más tarde.",
  listChanges: "Los cambios en esta lista están sujetos a los requisitos de notificación aplicables, a los derechos contractuales existentes y a la legislación imperativa de protección de los consumidores.",
  backToDownload: "Volver a la página de descarga",
};

const de: DownloadCopy = {
  eyebrow: "ELARA OS · DOWNLOAD",
  title: "Elara OS herunterladen",
  lede: "Datenträgerabbilder von Elara OS für PCs, virtuelle Maschinen und den Raspberry Pi 5 sowie den Client Elara Remote für Android und Linux. Kostenlos für die private, nicht kommerzielle Nutzung; Unternehmen, die Elara OS nutzen möchten, wenden sich bitte an info@elaracore.eu. Lies und akzeptiere vor dem Download den Endbenutzer-Lizenzvertrag.",
  editionsTitle: "Ausgaben",
  noticeTitle: "Pre-Alpha-Version: nur zur Demonstration",
  noticeBody: [
    "Diese Version von Elara OS ist eine Pre-Alpha. Sie ist zum Ausprobieren und Vorführen von Elara gedacht, nicht für den Alltag.",
    "Derzeit verwendet sie nur Test-Schlüssel (Mock-Schlüssel) für die Code-Signatur. Die Signaturen des Systems und seiner Updates belegen also noch nicht, woher die Software stammt.",
    "Sie ist noch nicht für sichere Systeme geeignet. Nutze sie nicht zum Schutz sensibler Daten und nicht auf Rechnern, die sicher sein müssen.",
  ],
  noticeConfirm: "Verstanden, herunterladen",
  noticeCancel: "Abbrechen",
  unavailable: "Noch nicht verfügbar: geplant für die erste öffentliche Version Ende Dezember 2026.",
  download: "Herunterladen",
  locked: "Akzeptiere unten den Lizenzvertrag, um herunterzuladen",
  gateTitle: "Endbenutzer-Lizenzvertrag",
  gateIntro: "Elara OS ist proprietäre Software. Du darfst es nur nach diesem Vertrag herunterladen und nutzen. Lies ihn unten vollständig oder öffne ihn auf einer eigenen Seite.",
  openFull: "Vertrag auf eigener Seite öffnen",
  readList: "Liste der Gesperrten Gebiete ansehen",
  acceptEula: "Ich habe den Endbenutzer-Lizenzvertrag von Elara OS (Fassung vom 13. Dezember 2026) gelesen, akzeptiere ihn und nutze Elara OS nur privat und nicht kommerziell.",
  acceptTerritory: "Ich bestätige, dass ich mich nicht in einem Gesperrten Gebiet befinde und Elara OS dort weder installieren noch nutzen noch weitergeben werde.",
  confirm: "Akzeptieren und weiter",
  sending: "Wird gespeichert …",
  failed: "Beim Speichern deiner Zustimmung ist etwas schiefgegangen. Bitte versuch es noch einmal.",
  accepted: "Du hast den Lizenzvertrag akzeptiert (Fassung vom 13. Dezember 2026). Die Downloads unten sind in diesem Browser freigeschaltet.",
  needAgain: "Der Lizenzvertrag hat sich geändert, seit du ihn zuletzt akzeptiert hast. Bitte lies und akzeptiere die aktuelle Fassung.",
  privacyNote: "Wir speichern, dass dieser Browser den Vertrag akzeptiert hat, welche Fassung und wann – aber nicht deine IP-Adresse. Mehr in der Datenschutzerklärung.",
  listTitle: "Gesperrte Gebiete",
  listLede: "Die Liste der Gesperrten Gebiete nach der Territorialen Vertriebsrichtlinie von Elara. Sie ist Bestandteil des Endbenutzer-Lizenzvertrags von Elara OS (Abschnitt 6).",
  listWhy: "In den folgenden Gebieten wird Elara OS nicht vertrieben. Ein Gebiet steht auf der Liste, wenn es ein Gesetz beschlossen hat, das mit dem Geschäftsmodell von Elara nicht vereinbar ist, etwa ein Gesetz, das Betriebssysteme verpflichtet, das Alter ihrer Nutzer zu prüfen, zu erfassen oder weiterzugeben, oder ein Gesetz, das Diensteanbieter verpflichten kann, Zugriffsmöglichkeiten für Behörden einzubauen. Gesetz und Grund stehen jeweils beim Eintrag; gesperrt ist ein Gebiet ab dem Beschluss des Gesetzes, auch wenn es erst später wirksam wird. Gebiete ohne Gesetz sind aufgrund einer Geschäftsentscheidung gesperrt; der Grund steht jeweils dabei.",
  listUpdated: "Liste vom 22. Dezember 2026",
  listIp: "Für Internetadressen in diesen Gebieten sind Downloads abgeschaltet. Der Standort wird anhand der IP-Adresse mit Geolokalisierungsdaten von DB-IP (db-ip.com, CC BY 4.0) geschätzt und kann daher gelegentlich falsch sein; die Lizenzbedingungen gelten dort, wo du dich tatsächlich befindest.",
  blockedTitle: "An deinem Standort nicht verfügbar",
  blocked: "Deine Internetadresse liegt offenbar in einem Gesperrten Gebiet, deshalb kann Elara OS von hier aus nicht heruntergeladen werden. Wenn du glaubst, dass das ein Fehler ist, schreib an info@elaracore.eu.",
  geoUnavailable: "Downloads sind gerade nicht verfügbar. Bitte versuch es später noch einmal.",
  listChanges: "Änderungen dieser Liste unterliegen den geltenden Mitteilungspflichten, bestehenden vertraglichen Rechten und dem zwingenden Verbraucherschutzrecht.",
  backToDownload: "Zurück zur Download-Seite",
};

const all: Record<Lang, DownloadCopy> = { en, es, de };
export const downloadCopy = (lang: Lang): DownloadCopy => all[lang];

/*
 * The Elara OS video demos. Each video is a file in public/video/ with a poster frame beside it; chapters are the
 * start times (in seconds) of its parts and become buttons that jump the player there. Waiting is fast-forwarded in
 * the recordings and marked "N×" on screen, so the length of a video says nothing about how long the real thing takes.
 */
import type { Lang } from "@/i18n/config";

export type Chapter = { at: number; label: Record<Lang, string> };

export type DemoVideo = {
  id: string;
  src: string;
  poster: string;
  title: Record<Lang, string>;
  body: Record<Lang, string>;
  recorded: string;
  chapters: Chapter[];
};

export const VIDEOS: DemoVideo[] = [
  {
    id: "install-max-render",
    src: "/video/elara-os-install-max-render.mp4",
    poster: "/video/elara-os-install-max-render.jpg",
    recorded: "2026-12-17",
    title: {
      en: "Installing Elara OS with the max-render ISO",
      es: "Instalar Elara OS con la ISO max-render",
      de: "Elara OS mit dem Max-Render-ISO installieren",
    },
    body: {
      en: "The max-render installer ISO booted in a virtual machine (QEMU), from the first screen to the desktop: the setup wizard, the download of the newest signed release (0.1.0-alpha.13) from elaracore.eu, the first boot and the first sign-in. The steps you click through play at real speed; booting, downloading and installing are fast-forwarded, 12.8 minutes in 2.5. The virtual machine has no 3D graphics card, so the desktop is drawn in software here.",
      es: "La ISO de instalación max-render arrancada en una máquina virtual (QEMU), desde la primera pantalla hasta el escritorio: el asistente de instalación, la descarga de la versión firmada más reciente (0.1.0-alpha.13) desde elaracore.eu, el primer arranque y el primer inicio de sesión. Los pasos en los que haces clic se ven a velocidad real; el arranque, la descarga y la instalación van acelerados: 12,8 minutos en 2,5. La máquina virtual no tiene tarjeta gráfica 3D, así que aquí el escritorio se dibuja por software.",
      de: "Das Max-Render-Installations-ISO, gestartet in einer virtuellen Maschine (QEMU), vom ersten Bildschirm bis zum Desktop: der Einrichtungsassistent, der Download der neuesten signierten Version (0.1.0-alpha.13) von elaracore.eu, der erste Start und die erste Anmeldung. Die Schritte, die du anklickst, laufen in Echtzeit; Starten, Herunterladen und Installieren sind beschleunigt, 12,8 Minuten in 2,5. Die virtuelle Maschine hat keine 3D-Grafikkarte, daher wird der Desktop hier per Software gezeichnet.",
    },
    chapters: [
      { at: 0, label: { en: "Booting the installer", es: "Arranque del instalador", de: "Start des Installers" } },
      { at: 9.8, label: { en: "Welcome and the provisioning server", es: "Bienvenida y servidor de aprovisionamiento", de: "Willkommen und Bereitstellungsserver" } },
      { at: 26.9, label: { en: "Licence agreement", es: "Acuerdo de licencia", de: "Lizenzvereinbarung" } },
      { at: 47.6, label: { en: "Choosing a configuration", es: "Elegir una configuración", de: "Konfiguration wählen" } },
      { at: 58.6, label: { en: "The administrator account", es: "La cuenta de administrador", de: "Das Administratorkonto" } },
      { at: 75.6, label: { en: "Home time zone", es: "Zona horaria", de: "Heimatzeitzone" } },
      { at: 88.7, label: { en: "Download and installation", es: "Descarga e instalación", de: "Download und Installation" } },
      { at: 99.8, label: { en: "First boot", es: "Primer arranque", de: "Erster Start" } },
      { at: 111.9, label: { en: "Signing in", es: "Inicio de sesión", de: "Anmeldung" } },
      { at: 136.5, label: { en: "The desktop", es: "El escritorio", de: "Der Desktop" } },
    ],
  },
];

export const videosCopy = {
  en: {
    eyebrow: "VIDEO DEMOS",
    title: "See Elara OS in action",
    lede: "Recordings of the real system, start to finish. Where the screen only waits, the video is fast-forwarded and says so.",
    chapters: "Chapters",
    recorded: "Recorded",
  },
  es: {
    eyebrow: "DEMOS EN VÍDEO",
    title: "Elara OS en acción",
    lede: "Grabaciones del sistema real, de principio a fin. Donde la pantalla solo espera, el vídeo avanza rápido y lo indica.",
    chapters: "Capítulos",
    recorded: "Grabado",
  },
  de: {
    eyebrow: "VIDEO-DEMOS",
    title: "Elara OS in Aktion",
    lede: "Aufnahmen des echten Systems, von Anfang bis Ende. Wo der Bildschirm nur wartet, läuft das Video schneller und zeigt das an.",
    chapters: "Kapitel",
    recorded: "Aufgenommen",
  },
} satisfies Record<Lang, Record<string, string>>;

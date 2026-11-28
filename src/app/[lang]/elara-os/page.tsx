import type { Metadata } from "next";
import Link from "next/link";
import { GlassPanel } from "@/components/GlassPanel";
import { OsWindowMock } from "@/components/os/OsWindowMock";
import { osContent } from "@/content/elara-os";
import { alternates, getLang, lp, type Lang } from "@/i18n/config";

type Props = { params: Promise<{ lang: string }> };

const en = {
  eyebrow: "ELARA OS",
  heading: "The operating system is part of the architecture.",
  intro:
    "Elara OS is designed around the same worker, authority and memory model as the silicon beneath it. The security model stays visible from the hardware through to the apps on the desktop.",
  pillars: [
    { title: "Authority-first security", text: "Capabilities are explicit and constrained by design." },
    { title: "A native glass desktop", text: "Login, taskbar, Start menu and windows rendered by the OS itself." },
    { title: "Clean user-space model", text: "Modern services without decades of inherited kernel surface." },
  ],
  draftNote: "Preliminary content: this section is being expanded from the Elara OS source.",
  statApps: "Apps documented",
  statCommands: "Commands documented",
  statServices: "System services",
  statGuides: "Guides and how-tos",
  summary: (working: number, apps: number, groups: number) =>
    `${working} of ${apps} apps are marked working; ${groups} feature areas are catalogued. Every item carries an honest status: working, partial or planned.`,
  explore: "Explore Elara OS",
  sections: [
    { href: "/elara-os/features", title: "Features", text: "Everything Elara OS does today, grouped by area and marked with how far each capability has actually got.", more: "Browse features" },
    { href: "/elara-os/apps", title: "Apps", text: "The bundled desktop apps and the standalone apps you install from the Software Centre.", more: "See all apps" },
    { href: "/elara-os/user-guide", title: "User guide", text: "Step-by-step guides for getting started, the desktop and every app.", more: "Open the guide" },
    { href: "/elara-os/commands", title: "Command line", text: "The shell, the built-in commands and how to use them from the Terminal.", more: "Command reference" },
    { href: "/elara-os/platform", title: "Platform", text: "Authorities, services, packages and how the OS is built and runs today.", more: "How it works" },
    { href: "/elara-os/developer", title: "Developers", text: "An introduction to E, a Hello, world for every kind of program, the standard library and the OS types.", more: "Open the developer guide" },
  ],
};

const copy = {
  en,
  es: {
    eyebrow: "ELARA OS",
    heading: "El sistema operativo forma parte de la arquitectura.",
    intro:
      "Elara OS está diseñado en torno al mismo modelo de workers, autoridades y memoria que el silicio que tiene debajo. El modelo de seguridad se mantiene visible desde el hardware hasta las aplicaciones del escritorio.",
    pillars: [
      { title: "Seguridad centrada en las autoridades", text: "Las capacidades son explícitas y están limitadas por diseño." },
      { title: "Un escritorio de cristal nativo", text: "Inicio de sesión, barra de tareas, menú Start y ventanas renderizados por el propio sistema operativo." },
      { title: "Modelo limpio de espacio de usuario", text: "Servicios modernos sin décadas de superficie de kernel heredada." },
    ],
    draftNote: "Contenido preliminar: esta sección se está ampliando a partir del código fuente de Elara OS.",
    statApps: "Aplicaciones documentadas",
    statCommands: "Comandos documentados",
    statServices: "Servicios del sistema",
    statGuides: "Guías y tutoriales",
    summary: (working: number, apps: number, groups: number) =>
      `${working} de ${apps} aplicaciones están marcadas como «funciona»; hay ${groups} áreas de funciones catalogadas. Cada elemento lleva un estado honesto: funciona, parcial o planificado.`,
    explore: "Explora Elara OS",
    sections: [
      { href: "/elara-os/features", title: "Funciones", text: "Todo lo que Elara OS hace hoy, agrupado por área y marcado según hasta dónde ha llegado realmente cada capacidad.", more: "Ver las funciones" },
      { href: "/elara-os/apps", title: "Aplicaciones", text: "Las aplicaciones de escritorio incluidas y las aplicaciones independientes que instalas desde el Software Centre.", more: "Ver todas las aplicaciones" },
      { href: "/elara-os/user-guide", title: "Guía de usuario", text: "Guías paso a paso para empezar, usar el escritorio y cada aplicación.", more: "Abrir la guía" },
      { href: "/elara-os/commands", title: "Línea de comandos", text: "La shell, los comandos integrados y cómo usarlos desde el Terminal.", more: "Referencia de comandos" },
      { href: "/elara-os/platform", title: "Plataforma", text: "Autoridades, servicios, paquetes y cómo se construye y funciona hoy el sistema operativo.", more: "Cómo funciona" },
      { href: "/elara-os/developer", title: "Desarrolladores", text: "Una introducción a E, un «Hola, mundo» para cada tipo de programa, la biblioteca estándar y los tipos del sistema.", more: "Abrir la guía para desarrolladores" },
    ],
  },
  de: {
    eyebrow: "ELARA OS",
    heading: "Das Betriebssystem ist Teil der Architektur.",
    intro:
      "Elara OS ist um dasselbe Modell aus Workern, Befugnissen und Speicher herum entworfen wie das Silizium darunter. Das Sicherheitsmodell bleibt von der Hardware bis zu den Apps auf dem Desktop sichtbar.",
    pillars: [
      { title: "Sicherheit über Befugnisse", text: "Fähigkeiten sind explizit und von vornherein eingeschränkt." },
      { title: "Ein nativer Glas-Desktop", text: "Login screen, Taskleiste, Start-Menü und Fenster werden vom Betriebssystem selbst gezeichnet." },
      { title: "Sauberes User-Space-Modell", text: "Moderne Dienste ohne jahrzehntealte, geerbte Kernel-Angriffsfläche." },
    ],
    draftNote: "Vorläufiger Inhalt: Dieser Bereich wird anhand des Quellcodes von Elara OS erweitert.",
    statApps: "Dokumentierte Apps",
    statCommands: "Dokumentierte Befehle",
    statServices: "Systemdienste",
    statGuides: "Anleitungen",
    summary: (working: number, apps: number, groups: number) =>
      `${working} von ${apps} Apps sind als „funktioniert“ markiert; ${groups} Funktionsbereiche sind erfasst. Jeder Eintrag trägt einen ehrlichen Status: funktioniert, teilweise oder geplant.`,
    explore: "Elara OS erkunden",
    sections: [
      { href: "/elara-os/features", title: "Funktionen", text: "Alles, was Elara OS heute kann – nach Bereichen gruppiert und danach markiert, wie weit jede Fähigkeit tatsächlich gekommen ist.", more: "Funktionen ansehen" },
      { href: "/elara-os/apps", title: "Apps", text: "Die mitgelieferten Desktop-Apps und die eigenständigen Apps, die du über das Software Centre installierst.", more: "Alle Apps ansehen" },
      { href: "/elara-os/user-guide", title: "Benutzerhandbuch", text: "Schritt-für-Schritt-Anleitungen für den Einstieg, den Desktop und jede App.", more: "Handbuch öffnen" },
      { href: "/elara-os/commands", title: "Kommandozeile", text: "Die Shell, die eingebauten Befehle und wie du sie im Terminal nutzt.", more: "Befehlsreferenz" },
      { href: "/elara-os/platform", title: "Plattform", text: "Befugnisse, Dienste, Pakete – und wie das Betriebssystem heute gebaut wird und läuft.", more: "So funktioniert’s" },
      { href: "/elara-os/developer", title: "Entwickler", text: "Eine Einführung in E, ein „Hallo, Welt“ für jede Art von Programm, die Standardbibliothek und die Typen des Systems.", more: "Zum Entwicklerhandbuch" },
    ],
  },
} satisfies Record<Lang, typeof en>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await getLang(params);
  return { alternates: alternates(lang, "/elara-os") };
}

export default async function ElaraOsOverview({ params }: Props) {
  const lang = await getLang(params);
  const c = copy[lang];
  const { apps, commands, guides, services, featureGroups } = osContent(lang);
  const working = apps.filter((a) => a.status === "working").length;

  return (
    <>
      <GlassPanel className="os-stage" variant="strong">
        <div className="os-copy">
          <p className="eyebrow">{c.eyebrow}</p>
          <h1 className="page-title" style={{ fontSize: "clamp(2.4rem, 4.2vw, 4.2rem)" }}>
            {c.heading}
          </h1>
          <p>{c.intro}</p>
          <div className="os-list">
            {c.pillars.map((p) => (
              <div key={p.title}>
                <strong>{p.title}</strong>
                <span>{p.text}</span>
              </div>
            ))}
          </div>
        </div>
        <OsWindowMock lang={lang} />
      </GlassPanel>

      <p className="draft-note">
        <span className="status-dot" /> {c.draftNote}
      </p>

      <section className="section-block">
        <div className="stat-row">
          <GlassPanel className="stat-card" variant="subtle"><strong>{apps.length}</strong><span>{c.statApps}</span></GlassPanel>
          <GlassPanel className="stat-card" variant="subtle"><strong>{commands.length}</strong><span>{c.statCommands}</span></GlassPanel>
          <GlassPanel className="stat-card" variant="subtle"><strong>{services.length}</strong><span>{c.statServices}</span></GlassPanel>
          <GlassPanel className="stat-card" variant="subtle"><strong>{guides.length + apps.length}</strong><span>{c.statGuides}</span></GlassPanel>
        </div>
        <p className="section-sub" style={{ marginTop: 16 }}>
          {c.summary(working, apps.length, featureGroups.length)}
        </p>
      </section>

      <section className="section-block">
        <h2>{c.explore}</h2>
        <div className="link-grid" style={{ marginTop: 26 }}>
          {c.sections.map((s) => (
            <Link key={s.href} href={lp(lang, s.href)}>
              <GlassPanel className="link-card" variant="subtle">
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
                <span className="more">{s.more} →</span>
              </GlassPanel>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}

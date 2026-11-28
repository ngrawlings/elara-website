import type { Metadata } from "next";
import { GlassPanel } from "@/components/GlassPanel";
import { PageHeader } from "@/components/os/PageHeader";
import { StatusBadge } from "@/components/os/StatusBadge";
import { osContent } from "@/content/elara-os";
import { alternates, getLang, type Lang } from "@/i18n/config";

type Props = { params: Promise<{ lang: string }> };

const en = {
  title: "Command line",
  eyebrow: "ELARA OS · COMMAND LINE",
  heading: "The Elara OS command line.",
  lede: "Run commands from the Terminal app. This reference lists the built-in commands and the usage forms that exist in the source.",
  colCommand: "Command",
  colWhat: "What it does",
  colUsage: "Usage",
  colStatus: "Status",
};

const copy = {
  en,
  es: {
    title: "Línea de comandos",
    eyebrow: "ELARA OS · LÍNEA DE COMANDOS",
    heading: "La línea de comandos de Elara OS.",
    lede: "Ejecuta comandos desde la aplicación Terminal. Esta referencia enumera los comandos integrados y las formas de uso que existen en el código fuente.",
    colCommand: "Comando",
    colWhat: "Qué hace",
    colUsage: "Uso",
    colStatus: "Estado",
  },
  de: {
    title: "Kommandozeile",
    eyebrow: "ELARA OS · KOMMANDOZEILE",
    heading: "Die Kommandozeile von Elara OS.",
    lede: "Führe Befehle in der App Terminal aus. Diese Referenz listet die eingebauten Befehle und die Aufrufformen, die es im Quellcode gibt.",
    colCommand: "Befehl",
    colWhat: "Was er tut",
    colUsage: "Aufruf",
    colStatus: "Status",
  },
} satisfies Record<Lang, typeof en>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await getLang(params);
  return { title: copy[lang].title, alternates: alternates(lang, "/elara-os/commands") };
}

export default async function CommandsPage({ params }: Props) {
  const lang = await getLang(params);
  const c = copy[lang];
  const { commands } = osContent(lang);
  return (
    <>
      <PageHeader eyebrow={c.eyebrow} title={c.heading} lede={c.lede} />
      <GlassPanel className="cmd-table-wrap" variant="subtle">
        <table className="cmd-table">
          <thead>
            <tr><th>{c.colCommand}</th><th>{c.colWhat}</th><th>{c.colUsage}</th><th>{c.colStatus}</th></tr>
          </thead>
          <tbody>
            {commands.map((cmd) => (
              <tr key={cmd.name} id={cmd.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}>
                <td><code className="inline-code">{cmd.name}</code></td>
                <td>{cmd.summary}{cmd.notes ? <><br /><span style={{ opacity: .7 }}>{cmd.notes}</span></> : null}</td>
                <td>{cmd.usage?.map((u) => <div key={u}><code className="inline-code">{u}</code></div>)}</td>
                <td><StatusBadge status={cmd.status} lang={lang} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </GlassPanel>
    </>
  );
}

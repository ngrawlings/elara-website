import type { Metadata } from "next";
import { GlassPanel } from "@/components/GlassPanel";
import { PageHeader } from "@/components/os/PageHeader";
import { StatusBadge } from "@/components/os/StatusBadge";
import { commands } from "@/content/elara-os";

export const metadata: Metadata = { title: "Command line" };

export default function CommandsPage() {
  return (
    <>
      <PageHeader
        eyebrow="ELARA OS · COMMAND LINE"
        title="The Elara OS command line."
        lede="Run commands from the Terminal app. This reference lists the built-in commands and the usage forms that exist in the source."
      />
      <GlassPanel className="cmd-table-wrap" variant="subtle">
        <table className="cmd-table">
          <thead>
            <tr><th>Command</th><th>What it does</th><th>Usage</th><th>Status</th></tr>
          </thead>
          <tbody>
            {commands.map((c) => (
              <tr key={c.name} id={c.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}>
                <td><code className="inline-code">{c.name}</code></td>
                <td>{c.summary}{c.notes ? <><br /><span style={{ opacity: .7 }}>{c.notes}</span></> : null}</td>
                <td>{c.usage?.map((u) => <div key={u}><code className="inline-code">{u}</code></div>)}</td>
                <td><StatusBadge status={c.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </GlassPanel>
    </>
  );
}

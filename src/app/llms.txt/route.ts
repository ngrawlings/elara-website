/* https://llmstxt.org: where an AI should start reading this site. */
import { mdUrl, site } from "@/lib/system/site";

export const dynamic = "force-static";

export function GET() {
  const s = site();
  const text = `# Elara

> Elara is a computing platform built on isolated workers and typed messages: the EPA virtual machine, the E language and Elara OS, an operating system made of small kernels called authorities.

## Elara OS system map

- [Index and model](${mdUrl("index.md")}): start here; every part of the OS and every app, one line each
- [Everything in one file](${mdUrl("all.md")}): all explanations and flows
- [The graph as JSON](${mdUrl("system-map.json")}): parts, connections, message types, flows

## What happens when…

${s.flows.map((f) => `- [${f.title.en}](${mdUrl(`flow-${f.id}.md`)}): ${f.summary.en}`).join("\n")}

## Guides

- [Developer guide](https://elaracore.eu/elara-os/developer): the E language, complete programs, packaging, OS types
- [Architecture](https://elaracore.eu/architecture): execution, memory, messaging and security model
- [User guide](https://elaracore.eu/elara-os/user-guide): using Elara OS
`;
  return new Response(text, { headers: { "content-type": "text/plain; charset=utf-8" } });
}

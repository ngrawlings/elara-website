/* The system map as plain files for AI readers: index.md, all.md, system-map.json, <node>.md and flow-<flow>.md. */
import { allMarkdown, flowMarkdown, indexMarkdown, mapJson, nodeMarkdown, site } from "@/lib/system/site";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  const s = site();
  const files = ["index.md", "all.md", "system-map.json", ...s.nodes.map((n) => `${n.id}.md`), ...s.flows.map((f) => `flow-${f.id}.md`)];
  return files.map((file) => ({ lang: "en", file }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const s = site();
  if (file === "system-map.json") return new Response(mapJson(s), { headers: { "content-type": "application/json; charset=utf-8" } });
  const id = file.replace(/\.md$/, "");
  const node = s.node(id);
  const flow = s.flows.find((f) => `flow-${f.id}` === id);
  const text = id === "index" ? indexMarkdown(s) : id === "all" ? allMarkdown(s) : flow ? flowMarkdown(s, flow) : node ? nodeMarkdown(s, node) : null;
  return text === null ? new Response("Not found", { status: 404 }) : new Response(text, { headers: { "content-type": "text/markdown; charset=utf-8" } });
}

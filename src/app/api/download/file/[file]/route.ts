import fs from "node:fs";
import { Readable } from "node:stream";
import { redirect } from "next/navigation";
import { downloadGeo, editionPath, recordDownload, validAcceptanceHash } from "@/lib/download";

export const dynamic = "force-dynamic";

/**
 * GET /api/download/file/:file — streams an Elara OS image, but only to a browser that has accepted the current
 * end user licence agreement. Anyone else is sent back to the download page to accept it first.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const geo = await downloadGeo();
  if (geo === "blocked") return text("Elara OS is not available in your location (Restricted Jurisdiction under the Elara OS licence agreement).", 451);
  if (geo === "unavailable") return text("Downloads are temporarily unavailable.", 503);
  const hash = await validAcceptanceHash();
  if (!hash) redirect("/elara-os/download#licence");
  const p = editionPath(file);
  if (!p) return text("Not available yet.", 404);
  recordDownload(hash, file);
  const size = fs.statSync(p).size;
  const stream = Readable.toWeb(fs.createReadStream(p)) as ReadableStream;
  return new Response(stream, {
    headers: {
      "content-type": file.endsWith(".apk")
        ? "application/vnd.android.package-archive"
        : file.endsWith(".deb")
          ? "application/vnd.debian.binary-package"
          : "application/octet-stream",
      "content-length": String(size),
      "content-disposition": `attachment; filename="${file}"`,
      "cache-control": "private, no-store",
    },
  });
}

function text(body: string, status: number) {
  return new Response(body, { status, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
}

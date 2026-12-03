import { promises as fs } from "node:fs";
import path from "node:path";
import { DATA_DIR } from "@/lib/data/local-store";

const TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
};

/** Serves demo-mode uploads from .data/uploads (files added at runtime aren't served from /public). */
export async function GET(_req: Request, ctx: RouteContext<"/api/media/[file]">) {
  const { file } = await ctx.params;
  const safe = path.basename(file);
  const ext = path.extname(safe).toLowerCase();
  if (safe !== file || !TYPES[ext]) return new Response("Not found", { status: 404 });
  try {
    const data = await fs.readFile(path.join(DATA_DIR, "uploads", safe));
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": TYPES[ext],
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}

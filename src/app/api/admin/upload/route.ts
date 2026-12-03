import { NextResponse } from "next/server";
import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { getAdmin } from "@/lib/auth";
import { db } from "@/lib/data";
import { env, isSupabaseConfigured } from "@/lib/env";
import { DATA_DIR } from "@/lib/data/local-store";
import { getSessionClient } from "@/lib/supabase/server";

const MAX_BYTES = 8 * 1024 * 1024;
const EXT: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
};

/** Detect real image type from magic bytes — never trust the declared MIME type alone. */
function sniff(buf: Uint8Array): string | null {
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return "image/png";
  const ascii = (s: number, e: number) => String.fromCharCode(...buf.slice(s, e));
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "image/webp";
  if (ascii(4, 8) === "ftyp" && ["avif", "avis"].includes(ascii(8, 12))) return "image/avif";
  return null;
}

export async function POST(request: Request) {
  if (!(await getAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const form = await request.formData();
  const files = form.getAll("files").filter((f): f is File => f instanceof File);
  if (!files.length) return NextResponse.json({ error: "No files received." }, { status: 400 });

  const uploaded = [];
  const errors: string[] = [];
  for (const file of files.slice(0, 20)) {
    if (file.size > MAX_BYTES) {
      errors.push(`${file.name}: larger than 8 MB`);
      continue;
    }
    const bytes = new Uint8Array(await file.arrayBuffer());
    const type = sniff(bytes);
    if (!type) {
      errors.push(`${file.name}: unsupported image type`);
      continue;
    }
    const name = `${Date.now()}-${randomUUID().slice(0, 8)}${EXT[type]}`;
    let url: string;
    if (isSupabaseConfigured) {
      const supabase = await getSessionClient();
      const storagePath = `uploads/${name}`;
      const { error } = await supabase.storage
        .from(env.storageBucket)
        .upload(storagePath, bytes, { contentType: type, upsert: false });
      if (error) {
        errors.push(`${file.name}: ${error.message}`);
        continue;
      }
      url = supabase.storage.from(env.storageBucket).getPublicUrl(storagePath).data.publicUrl;
    } else {
      const dir = path.join(DATA_DIR, "uploads");
      await fs.mkdir(dir, { recursive: true });
      await fs.writeFile(path.join(dir, name), bytes);
      url = `/api/media/${name}`;
    }
    uploaded.push(
      await db.addMedia({ url, name: file.name.slice(0, 200), size: file.size, contentType: type }),
    );
  }
  return NextResponse.json({ uploaded, errors }, { status: uploaded.length ? 201 : 400 });
}

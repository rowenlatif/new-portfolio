import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { slugify } from "@/app/blog/slug";

/* Dev-only: images dropped or pasted into the blog editor are saved to public/images/blog. Does nothing on the live site. */

const TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};

export async function POST(request: Request) {
  if (process.env.NODE_ENV !== "development") return new Response(null, { status: 404 });
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File) || !TYPES[file.type]) {
    return Response.json({ error: "Expected a jpg, png, webp, gif or avif image." }, { status: 400 });
  }
  // Pasted screenshots come in as "image.png", so a short stamp keeps names from colliding.
  const base = slugify(file.name.replace(/\.[^.]+$/, "")) || "image";
  const name = `${base}-${Date.now().toString(36)}.${TYPES[file.type]}`;
  const dir = path.join(process.cwd(), "public/images/blog");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
  return Response.json({ ok: true, src: `/images/blog/${name}` });
}

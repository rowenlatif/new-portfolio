import { writeFile } from "node:fs/promises";
import path from "node:path";

const isKeys = (v: unknown): v is string[] => Array.isArray(v) && v.every((k) => typeof k === "string");

/* Dev-only: saves the creative gallery's tile order and hidden tiles from its arrange mode. Does nothing on the live site. */
export async function POST(request: Request) {
  if (process.env.NODE_ENV !== "development") return new Response(null, { status: 404 });
  const body = (await request.json()) as { order?: unknown; hidden?: unknown } | null;
  if (!body || !isKeys(body.order) || !isKeys(body.hidden)) {
    return Response.json({ error: "Expected { order: string[], hidden: string[] }" }, { status: 400 });
  }
  const file = path.join(process.cwd(), "src/app/creative/gallery-layout.json");
  await writeFile(file, JSON.stringify({ order: body.order, hidden: body.hidden }, null, 2) + "\n");
  return Response.json({ ok: true });
}

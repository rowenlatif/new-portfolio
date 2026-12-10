import { existsSync } from "node:fs";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { POSTS_DIR } from "@/app/blog/posts";
import { RESERVED_SLUGS, slugify } from "@/app/blog/slug";

/* Dev-only: the blog editor (/blog/write) saves and deletes posts in content/blog through here. Does nothing on the live site. */

const isDev = process.env.NODE_ENV === "development";
const fileFor = (slug: string) => path.join(POSTS_DIR, `${slug}.md`);
// One line per header value: a stray newline would end the header early.
const oneLine = (v: unknown) => (typeof v === "string" ? v.replace(/\s*\r?\n\s*/g, " ").trim() : "");
const isSlug = (v: unknown): v is string => typeof v === "string" && v !== "" && slugify(v) === v && !RESERVED_SLUGS.includes(v);

type SaveBody = {
  slug?: unknown;
  originalSlug?: unknown;
  title?: unknown;
  subtitle?: unknown;
  tags?: unknown;
  date?: unknown;
  thumbnail?: unknown;
  header?: unknown;
  draft?: unknown;
  body?: unknown;
};

export async function POST(request: Request) {
  if (!isDev) return new Response(null, { status: 404 });
  const data = (await request.json().catch(() => null)) as SaveBody | null;
  if (!data || !isSlug(data.slug) || !oneLine(data.title)) {
    return Response.json({ error: "A post needs a title and a valid URL slug." }, { status: 400 });
  }
  const date = oneLine(data.date);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return Response.json({ error: "Date must be YYYY-MM-DD." }, { status: 400 });

  const slug = data.slug;
  const original = isSlug(data.originalSlug) ? data.originalSlug : null;
  if (slug !== original && existsSync(fileFor(slug))) {
    return Response.json({ error: `There's already a post at /blog/${slug}.` }, { status: 409 });
  }

  const header: [string, string][] = [
    ["title", oneLine(data.title)],
    ["subtitle", oneLine(data.subtitle)],
    ["tags", oneLine(data.tags)],
    ["date", date],
    ["thumbnail", oneLine(data.thumbnail)],
    ["header", oneLine(data.header)],
    ["draft", data.draft === true ? "true" : ""],
  ];
  const body = typeof data.body === "string" ? data.body.replace(/\r\n/g, "\n").trim() : "";
  const file = `---\n${header.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\n")}\n---\n${body ? `\n${body}\n` : ""}`;

  await mkdir(POSTS_DIR, { recursive: true });
  await writeFile(fileFor(slug), file);
  // Renamed: the old file goes, so the post doesn't show up twice.
  if (original && original !== slug && existsSync(fileFor(original))) await unlink(fileFor(original));
  return Response.json({ ok: true, slug });
}

export async function DELETE(request: Request) {
  if (!isDev) return new Response(null, { status: 404 });
  const slug = new URL(request.url).searchParams.get("slug");
  if (!isSlug(slug) || !existsSync(fileFor(slug))) return Response.json({ error: "No such post." }, { status: 404 });
  await unlink(fileFor(slug));
  return Response.json({ ok: true });
}

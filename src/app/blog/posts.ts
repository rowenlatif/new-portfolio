import fs from "node:fs";
import path from "node:path";

// Each post is a Markdown file in content/blog/. The file name is the URL: content/blog/my-post.md → /blog/my-post.
// A post starts with a short header between --- lines:
//
//   ---
//   title: On reading slowly
//   subtitle: Optional line under the title
//   tags: books, life                    (optional: comma separated topics)
//   date: 2026-12-04
//   thumbnail: /images/blog/reading.jpg   (optional: the small image in the list)
//   header: /images/blog/reading-wide.jpg (optional: the wide image at the top of the post)
//   draft: true                           (optional: hides it from the live site; still shows under npm run dev)
//   ---
//
// Everything after it is the post itself. See Markdown.tsx for what you can write there.

export type Post = {
  slug: string;
  title: string;
  subtitle?: string;
  tags: string[];
  date: string;
  thumbnail?: string;
  header?: string;
  draft: boolean;
  body: string;
};

export const POSTS_DIR = path.join(process.cwd(), "content/blog");

// Locally (npm run dev) drafts show up too, so the editor can open them; the live site never sees them.
const SHOW_DRAFTS = process.env.NODE_ENV === "development";

function parse(slug: string, source: string): Post {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  const meta: Record<string, string> = {};
  if (match) {
    for (const line of match[1].split(/\r?\n/)) {
      const i = line.indexOf(":");
      if (i === -1) continue;
      const value = line.slice(i + 1).trim().replace(/^["']|["']$/g, "");
      if (value) meta[line.slice(0, i).trim()] = value;
    }
  }
  return {
    slug,
    title: meta.title ?? slug,
    subtitle: meta.subtitle,
    tags: (meta.tags ?? "").split(",").map((t) => t.trim().toLowerCase()).filter(Boolean),
    date: meta.date ?? "1970-01-01",
    thumbnail: meta.thumbnail,
    header: meta.header,
    draft: meta.draft === "true",
    body: (match ? match[2] : source).trim(),
  };
}

/** Every published post, newest first (plus drafts under npm run dev). */
export function getPosts(): Post[] {
  if (!fs.existsSync(POSTS_DIR)) return [];
  return fs
    .readdirSync(POSTS_DIR)
    .filter((f) => f.endsWith(".md"))
    .map((f) => parse(f.replace(/\.md$/, ""), fs.readFileSync(path.join(POSTS_DIR, f), "utf8")))
    .filter((p) => SHOW_DRAFTS || !p.draft)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.title.localeCompare(b.title)));
}

export function getPost(slug: string): Post | undefined {
  return getPosts().find((p) => p.slug === slug);
}

export { formatDate, formatMonth, readingTime } from "./format";

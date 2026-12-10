// No Node imports here: the editor uses this in the browser too.

// "write" is the editor's own URL, so no post can take it.
export const RESERVED_SLUGS = ["write"];

/** A URL-safe slug from a title: "On Reading, Slowly!" → "on-reading-slowly". */
export function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

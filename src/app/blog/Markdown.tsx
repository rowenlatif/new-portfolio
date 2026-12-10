import type { ReactNode } from "react";

// A small Markdown renderer for blog posts. Blocks are separated by a blank line.
//
//   ## A heading             ### A smaller heading
//   > A quote                (every line of the block starts with >; end with "> — Who said it" to credit it)
//   ---                      a divider
//   ![Caption](/images/blog/photo.jpg)   an image, centered at its own size (up to the column width); caption underneath
//   - item / 1. item         lists
//   Anything else is a paragraph.
//
// Inside any text: *italic*, **bold**, [a link](https://…) and `code`.
//
// Footnotes: put [^1] where the reference goes, and the note itself on its own line anywhere:
//   [^1]: Camus, *The Myth of Sisyphus* (1942). [Read it here](https://…)
// They're numbered in the order they're first referenced and listed under "Footnote" at the end.
// Every link to another site ([text](https://…)) is footnoted automatically too, with its full URL,
// and a bare https://… anywhere becomes a link on its own.

// A bare URL; trailing punctuation (the full stop after a link at the end of a sentence) stays out.
const URL_PATTERN = "https?:\\/\\/[^\\s<>()\\[\\]*]*[^\\s<>()\\[\\]*.,;:!?'\"]";
const INLINE = new RegExp(
  `(\\*\\*[^*]+\\*\\*|\\*[^*]+\\*|\`[^\`]+\`|\\[\\^[^\\]\\s]+\\]|\\[[^\\]]+\\]\\([^)\\s]+\\)|${URL_PATTERN})`,
  "g",
);
const BARE_URL = new RegExp(`^${URL_PATTERN}$`);
// Footnote references and outside links, in reading order (images, "![…](…)", are skipped).
const CITATIONS = /(?<!!)\[\^([^\]\s]+)\]|(?<!!)\[([^\]]+)\]\((https?:[^)\s]+)\)/g;
const FOOTNOTE_DEF = /^\[\^([^\]\s]+)\]:\s*(.*)$/;

type Note = { n: number; text: string };
// Footnotes for one post: label → its number and text. `cited` makes only the first reference the target of the note's back link.
type Ctx = { notes: Map<string, Note>; cited: Set<string> };

const plain = (text: string) => text.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[*`]/g, "");

// The little [n] after a footnoted bit of text, linking down to its note.
function noteRef(label: string, key: number | string, ctx: Ctx) {
  const note = ctx.notes.get(label);
  if (!note) return null;
  const first = !ctx.cited.has(label);
  ctx.cited.add(label);
  return (
    <sup key={key} className="ml-0.5 text-[0.7em] leading-none">
      <a
        href={`#fn-${note.n}`}
        id={first ? `fnref-${note.n}` : undefined}
        title={plain(note.text)}
        className="scroll-mt-28 text-olive no-underline hover:underline underline-offset-2"
      >
        [{note.n}]
      </a>
    </sup>
  );
}

function inline(text: string, ctx: Ctx): ReactNode[] {
  return text.split(INLINE).map((part, i) => {
    if (!part) return null;
    if (part.startsWith("**")) return <strong key={i} className="font-medium text-neutral-900">{inline(part.slice(2, -2), ctx)}</strong>;
    if (part.startsWith("*")) return <em key={i}>{inline(part.slice(1, -1), ctx)}</em>;
    if (part.startsWith("[^")) return noteRef(part.slice(2, -1), i, ctx) ?? part;
    if (part.startsWith("`")) return <code key={i} className="text-[0.9em] bg-neutral-100 rounded px-1 py-0.5">{part.slice(1, -1)}</code>;
    const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (link) {
      const external = /^https?:/.test(link[2]);
      return [
        <a
          key={i}
          href={link[2]}
          target={external ? "_blank" : undefined}
          rel={external ? "noopener noreferrer" : undefined}
          className="text-olive underline underline-offset-[3px] decoration-olive/40 hover:decoration-olive transition-colors"
        >
          {inline(link[1], ctx)}
        </a>,
        noteRef(`link:${link[2]}`, `${i}-ref`, ctx),
      ];
    }
    if (BARE_URL.test(part))
      return (
        <a
          key={i}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="break-all text-olive underline underline-offset-[3px] decoration-olive/40 hover:decoration-olive transition-colors"
        >
          {part}
        </a>
      );
    return part;
  });
}

function block(raw: string, key: number, ctx: Ctx): ReactNode {
  const lines = raw.split("\n");
  const first = lines[0];

  if (/^-{3,}$/.test(raw)) return <hr key={key} className="my-12 border-neutral-200" />;

  if (first.startsWith("### "))
    return <h3 key={key} className="font-serif text-2xl text-neutral-900 mt-12 mb-4">{inline(first.slice(4), ctx)}</h3>;
  if (first.startsWith("## "))
    return <h2 key={key} className="font-serif text-3xl text-neutral-900 mt-14 mb-5">{inline(first.slice(3), ctx)}</h2>;

  const image = raw.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/);
  if (image)
    return (
      <figure key={key} className="my-12">
        {/* Natural size, centered, never wider than the text: a small sticker stays small, a big photo fills the column.
            No background, so transparent images (cut-outs, stickers) sit straight on the page. */}
        {/* eslint-disable-next-line @next/next/no-img-element -- post images can be any size, so no fixed dimensions */}
        <img src={image[2]} alt={image[1]} className="block mx-auto max-w-full h-auto rounded-sm" />
        {image[1] && <figcaption className="mt-3 text-sm text-neutral-600 text-center">{image[1]}</figcaption>}
      </figure>
    );

  if (lines.every((l) => l.startsWith(">"))) {
    const quoteLines = lines.map((l) => l.replace(/^>\s?/, ""));
    const credit = quoteLines.at(-1)?.match(/^[—–-]{1,2}\s*(.+)$/);
    const text = (credit ? quoteLines.slice(0, -1) : quoteLines).join(" ");
    return (
      <blockquote key={key} className="my-8 border-l-2 border-olive pl-6">
        <p>{inline(text, ctx)}</p>
        {credit && <footer className="mt-3 text-sm text-neutral-600">— {inline(credit[1], ctx)}</footer>}
      </blockquote>
    );
  }

  if (lines.every((l) => /^[-*]\s/.test(l)))
    return (
      <ul key={key} className="my-6 pl-5 list-disc marker:text-neutral-500 space-y-2">
        {lines.map((l, i) => <li key={i}>{inline(l.replace(/^[-*]\s/, ""), ctx)}</li>)}
      </ul>
    );
  if (lines.every((l) => /^\d+\.\s/.test(l)))
    return (
      <ol key={key} className="my-6 pl-5 list-decimal marker:text-neutral-500 space-y-2">
        {lines.map((l, i) => <li key={i}>{inline(l.replace(/^\d+\.\s/, ""), ctx)}</li>)}
      </ol>
    );

  return <p key={key} className="my-6">{inline(lines.join(" "), ctx)}</p>;
}

// What kind of block a line belongs to. Headings stand alone; neighbouring lines of the same kind stay together.
function kind(line: string) {
  if (/^#{2,3}\s/.test(line)) return "heading";
  if (/^[-*]\s/.test(line)) return "ul";
  if (/^\d+\.\s/.test(line)) return "ol";
  if (line.startsWith(">")) return "quote";
  return "text";
}

// Blank lines separate blocks, and so does a change of kind: a list followed straight by a
// sentence (no blank line between) is still a list and then a paragraph.
function splitBlocks(source: string) {
  const blocks: string[] = [];
  for (const chunk of source.replace(/\r\n/g, "\n").split(/\n\s*\n/)) {
    let run: string[] = [];
    let runKind = "";
    for (const line of chunk.split("\n").map((l) => l.trimEnd())) {
      if (!line.trim()) continue;
      const k = kind(line.trimStart());
      if (run.length && (k !== runKind || k === "heading")) {
        blocks.push(run.join("\n"));
        run = [];
      }
      run.push(line.trimStart());
      runKind = k;
    }
    if (run.length) blocks.push(run.join("\n"));
  }
  return blocks;
}

// Pull footnote definitions out of the text; number them, and outside links, by first appearance.
function footnotes(source: string) {
  const defs = new Map<string, string>();
  const body = source
    .replace(/\r\n/g, "\n")
    .split("\n")
    .filter((line) => {
      const def = line.trim().match(FOOTNOTE_DEF);
      if (def) defs.set(def[1], def[2]);
      return !def;
    })
    .join("\n");
  const notes = new Map<string, Note>();
  const add = (label: string, text = defs.get(label)) => {
    if (!notes.has(label) && text !== undefined) notes.set(label, { n: notes.size + 1, text });
  };
  for (const [, label, linkText, url] of body.matchAll(CITATIONS)) {
    if (label) add(label);
    else add(`link:${url}`, `${linkText}: ${url}`); // the same URL twice shares one note
  }
  defs.forEach((_, label) => add(label)); // notes never referenced still get listed, last
  return { body, notes };
}

export default function Markdown({ source }: { source: string }) {
  const { body, notes } = footnotes(source);
  const ctx: Ctx = { notes, cited: new Set() };
  const blocks = splitBlocks(body).map((b, i) => block(b, i, ctx));
  return (
    <>
      {blocks}
      {notes.size > 0 && (
        <section aria-label="Footnotes" className="mt-16 pt-8 border-t border-neutral-200 text-[15px] leading-relaxed text-neutral-700">
          <h2 className="text-xs tracking-wide uppercase text-neutral-500 mb-2">Footnote</h2>
          <ol className="space-y-2">
            {[...notes].map(([label, note]) => (
              <li key={label} id={`fn-${note.n}`} className="scroll-mt-28 flex gap-2">
                {/* Like a paper: the note starts with its number, and the number takes you back to the text */}
                {ctx.cited.has(label) ? (
                  <a
                    href={`#fnref-${note.n}`}
                    aria-label={`Back to reference ${note.n} in the text`}
                    className="shrink-0 text-neutral-500 hover:text-olive transition-colors"
                  >
                    [{note.n}]
                  </a>
                ) : (
                  <span className="shrink-0 text-neutral-500">[{note.n}]</span>
                )}
                <span className="min-w-0 break-words">{inline(note.text, { notes: new Map(), cited: new Set() })}</span>
              </li>
            ))}
          </ol>
        </section>
      )}
    </>
  );
}

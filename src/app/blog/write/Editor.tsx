"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import Markdown from "../Markdown";
import Tags from "../Tags";
import { RESERVED_SLUGS, slugify } from "../slug";
import { formatDate, readingTime } from "../format";

export type Draft = {
  slug: string;
  title: string;
  subtitle: string;
  tags: string;
  date: string;
  thumbnail: string;
  header: string;
  draft: boolean;
  body: string;
};

type Status = { kind: "idle" | "dirty" | "saving" | "saved" | "error"; message?: string };

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function emptyDraft(): Draft {
  return { slug: "", title: "", subtitle: "", tags: "", date: today(), thumbnail: "", header: "", draft: true, body: "" };
}

async function upload(file: File): Promise<string | null> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch("/api/blog/upload", { method: "POST", body: form }).catch(() => null);
  if (!res?.ok) return null;
  return ((await res.json()) as { src: string }).src;
}

const TOOLBAR: [string, string][] = [
  ["H2", "Heading"],
  ["H3", "Smaller heading"],
  ["B", "Bold (⌘B)"],
  ["I", "Italic (⌘I)"],
  ["Link", "Link (⌘K)"],
  ["Quote", "Quote"],
  ["List", "Bulleted list"],
  ["—", "Divider"],
  ["Footnote", "Footnote: marks the spot, then takes you to the end to write the note"],
];

const firstImage = (files: FileList | null | undefined) => [...(files ?? [])].find((f) => f.type.startsWith("image/"));

const fieldClass =
  "w-full bg-transparent border-b border-neutral-200 py-1.5 text-sm text-neutral-800 placeholder:text-neutral-300 focus:outline-none focus:border-olive transition-colors";
const labelClass = "block text-[11px] tracking-wide uppercase text-neutral-500";
const pillClass =
  "rounded-full border border-neutral-300 bg-white px-3.5 py-1.5 text-neutral-800 hover:border-neutral-500 hover:text-neutral-900 transition-colors";
// Shared by the textarea and its invisible sizing copy; they must match exactly.
const BODY_TEXT = "text-[17px] leading-[1.8] font-sans";

// Dev-only post editor: write on the left, see the post as it'll look on the right.
// Saving writes content/blog/<slug>.md; images go to public/images/blog.
export default function Editor({ initial, isNew }: { initial: Draft | null; isNew: boolean }) {
  const router = useRouter();
  const [post, setPost] = useState(() => initial ?? emptyDraft());
  const [savedSlug, setSavedSlug] = useState(initial?.slug ?? null);
  // New posts take their URL from the title until you type one yourself.
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [dragging, setDragging] = useState(false);
  // Off by default so you can just write; flip it on to check how the post looks.
  const [showPreview, setShowPreview] = useState(false);
  const bodyRef = useRef<HTMLTextAreaElement>(null);

  const update = (patch: Partial<Draft>) => {
    setPost((p) => {
      const next = { ...p, ...patch };
      if (!slugTouched && patch.title !== undefined) next.slug = slugify(patch.title);
      return next;
    });
    setStatus({ kind: "dirty" });
  };

  // Replace the selection in the body, then put the cursor (or selection) where `select` says.
  const replaceSelection = useCallback((make: (selected: string) => { text: string; select?: [number, number] }) => {
    const el = bodyRef.current;
    if (!el) return;
    const { selectionStart: start, selectionEnd: end, value } = el;
    const { text, select } = make(value.slice(start, end));
    const body = value.slice(0, start) + text + value.slice(end);
    setPost((p) => ({ ...p, body }));
    setStatus({ kind: "dirty" });
    requestAnimationFrame(() => {
      el.focus();
      const [a, b] = select ?? [text.length, text.length];
      el.setSelectionRange(start + a, start + b);
    });
  }, []);

  const wrap = useCallback(
    (mark: string, placeholder: string) =>
      replaceSelection((sel) => {
        const inner = sel || placeholder;
        return { text: `${mark}${inner}${mark}`, select: [mark.length, mark.length + inner.length] };
      }),
    [replaceSelection],
  );

  // Block-level things (headings, quotes, images) need a blank line on either side.
  const insertBlock = useCallback(
    (prefix: string, placeholder: string) => {
      const el = bodyRef.current;
      if (!el) return;
      const before = el.value.slice(0, el.selectionStart);
      const lead = before === "" || before.endsWith("\n\n") ? "" : before.endsWith("\n") ? "\n" : "\n\n";
      replaceSelection((sel) => {
        const inner = sel || placeholder;
        return { text: `${lead}${prefix}${inner}\n\n`, select: [lead.length + prefix.length, lead.length + prefix.length + inner.length] };
      });
    },
    [replaceSelection],
  );

  const addLink = () =>
    replaceSelection((sel) => {
      const label = sel || "link text";
      return { text: `[${label}](https://)`, select: [label.length + 3, label.length + 11] };
    });

  const insertImage = async (file: File) => {
    setStatus({ kind: "saving", message: "Uploading image…" });
    const src = await upload(file);
    if (!src) return setStatus({ kind: "error", message: "Image upload failed" });
    // On its own line, with "Caption" selected so you can type over it.
    const el = bodyRef.current;
    const before = el ? el.value.slice(0, el.selectionStart) : "";
    const lead = before === "" || before.endsWith("\n\n") ? "" : before.endsWith("\n") ? "\n" : "\n\n";
    replaceSelection(() => ({ text: `${lead}![Caption](${src})\n\n`, select: [lead.length + 2, lead.length + 9] }));
  };

  const setImageField = async (field: "thumbnail" | "header", file: File | undefined) => {
    if (!file) return;
    setStatus({ kind: "saving", message: "Uploading image…" });
    const src = await upload(file);
    if (!src) return setStatus({ kind: "error", message: "Image upload failed" });
    update({ [field]: src });
  };

  const save = useCallback(async () => {
    const slug = post.slug;
    if (!post.title.trim()) return setStatus({ kind: "error", message: "Give it a title first" });
    if (!slug || RESERVED_SLUGS.includes(slug)) return setStatus({ kind: "error", message: "That URL won't work" });
    setStatus({ kind: "saving", message: "Saving…" });
    const res = await fetch("/api/blog", {
      method: "POST",
      body: JSON.stringify({ ...post, originalSlug: savedSlug }),
    }).catch(() => null);
    const data = (await res?.json().catch(() => null)) as { error?: string } | null;
    if (!res?.ok) return setStatus({ kind: "error", message: data?.error ?? "Save failed" });
    setStatus({ kind: "saved", message: post.draft ? "Saved as draft" : "Saved and published" });
    if (savedSlug !== slug) {
      setSavedSlug(slug);
      setSlugTouched(true);
      router.replace(`/blog/write?slug=${slug}`, { scroll: false });
    }
    router.refresh();
  }, [post, savedSlug, router]);

  const remove = async () => {
    if (!savedSlug || !confirm(`Delete “${post.title || savedSlug}”? This removes content/blog/${savedSlug}.md.`)) return;
    const res = await fetch(`/api/blog?slug=${savedSlug}`, { method: "DELETE" }).catch(() => null);
    if (!res?.ok) return setStatus({ kind: "error", message: "Delete failed" });
    router.push("/blog");
    router.refresh();
  };

  // ⌘S saves anywhere on the page; ⌘B / ⌘I / ⌘K format inside the body.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey)) return;
      const key = e.key.toLowerCase();
      if (key === "s") {
        e.preventDefault();
        save();
      } else if (document.activeElement === bodyRef.current && (key === "b" || key === "i" || key === "k")) {
        e.preventDefault();
        if (key === "b") wrap("**", "bold");
        else if (key === "i") wrap("*", "italic");
        else addLink();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // Leaving with unsaved changes asks first.
  useEffect(() => {
    if (status.kind !== "dirty") return;
    const onLeave = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onLeave);
    return () => window.removeEventListener("beforeunload", onLeave);
  }, [status.kind]);

  const tags = post.tags.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean);
  const statusText =
    status.message ?? (status.kind === "dirty" ? "Unsaved changes" : isNew && !savedSlug ? "New post" : "Up to date");
  const statusColor =
    status.kind === "error" ? "text-red-500" : status.kind === "saved" ? "text-olive" : status.kind === "dirty" ? "text-amber-600" : "text-neutral-500";

  // Enter inside a list (or quote) starts the next item; Enter on an empty item ends the list.
  // Shift+Enter is always a plain line break.
  const onBodyKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== "Enter" || e.shiftKey || e.metaKey || e.ctrlKey || e.altKey || e.nativeEvent.isComposing) return;
    const el = e.currentTarget;
    const { selectionStart: start, selectionEnd: end, value } = el;
    if (start !== end) return;
    const lineStart = value.lastIndexOf("\n", start - 1) + 1;
    const line = value.slice(lineStart, start);
    const m = line.match(/^(\s*)([-*]|\d+\.|>)(\s+)(.*)$/);
    if (!m) return;
    const [, indent, marker, gap, text] = m;
    e.preventDefault();
    let body: string;
    let cursor: number;
    if (!text.trim() && value.slice(start, value.indexOf("\n", start) === -1 ? undefined : value.indexOf("\n", start)).trim() === "") {
      // Empty item: drop its marker and leave a blank line, so what you type next is a new paragraph.
      body = value.slice(0, lineStart) + value.slice(start);
      cursor = lineStart;
      if (!body.slice(0, cursor).endsWith("\n\n") && cursor > 0) {
        body = body.slice(0, cursor) + "\n" + body.slice(cursor);
        cursor += 1;
      }
    } else {
      const next = /^\d+\.$/.test(marker) ? `${parseInt(marker, 10) + 1}.` : marker;
      const insert = `\n${indent}${next}${gap}`;
      body = value.slice(0, start) + insert + value.slice(end);
      cursor = start + insert.length;
    }
    setPost((p) => ({ ...p, body }));
    setStatus({ kind: "dirty" });
    requestAnimationFrame(() => el.setSelectionRange(cursor, cursor));
  };

  // Headings, quotes and bullets turn the line(s) you're on into that block, in place. Clicking the
  // same one again turns them back into plain text; a different one swaps the marker.
  const setLinePrefix = (prefix: string) => {
    const el = bodyRef.current;
    if (!el) return;
    const { selectionStart: start, selectionEnd: end, value } = el;
    const from = value.lastIndexOf("\n", start - 1) + 1;
    const nextBreak = value.indexOf("\n", end);
    const to = nextBreak === -1 ? value.length : nextBreak;
    const lines = value.slice(from, to).split("\n");
    const marker = /^(#{2,3}\s|>\s?|[-*]\s|\d+\.\s)/;
    const allHave = lines.every((l) => !l.trim() || l.startsWith(prefix));
    const next = lines.map((l) => {
      if (!l.trim() && lines.length > 1) return l;
      const bare = l.replace(marker, "");
      return allHave ? bare : prefix + bare;
    });
    const text = next.join("\n");
    const body = value.slice(0, from) + text + value.slice(to);
    // One line: keep the cursor on the same words, past the new marker. Several: select them all.
    const oldMark = lines[0].length - lines[0].replace(marker, "").length;
    const newMark = next[0].length - lines[0].replace(marker, "").length;
    const caret = from + Math.max(newMark, start - from - oldMark + newMark);
    setPost((p) => ({ ...p, body }));
    setStatus({ kind: "dirty" });
    requestAnimationFrame(() => {
      el.focus();
      if (lines.length === 1) el.setSelectionRange(caret, caret + (end - start));
      else el.setSelectionRange(from, from + text.length);
    });
  };

  // Footnote: [^n] at the cursor, a matching "[^n]: " line at the very end, and the cursor there to write it.
  const addFootnote = () => {
    const el = bodyRef.current;
    if (!el) return;
    const { selectionEnd: end, value } = el;
    const used = [...value.matchAll(/\[\^(\d+)\]/g)].map((m) => Number(m[1]));
    const n = Math.max(0, ...used) + 1;
    const withRef = value.slice(0, end) + `[^${n}]` + value.slice(end);
    const trimmed = withRef.replace(/\s+$/, "");
    // Notes sit together at the bottom: one line apart from each other, a blank line after the text.
    const sep = /^\[\^[^\]\s]+\]:/.test(trimmed.split("\n").at(-1) ?? "") ? "\n" : "\n\n";
    const body = `${trimmed}${trimmed ? sep : ""}[^${n}]: `;
    setPost((p) => ({ ...p, body }));
    setStatus({ kind: "dirty" });
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(body.length, body.length);
    });
  };

  const runTool = (tool: string) => {
    if (tool === "H2") setLinePrefix("## ");
    else if (tool === "H3") setLinePrefix("### ");
    else if (tool === "B") wrap("**", "bold");
    else if (tool === "I") wrap("*", "italic");
    else if (tool === "Link") addLink();
    else if (tool === "Quote") setLinePrefix("> ");
    else if (tool === "List") setLinePrefix("- ");
    else if (tool === "—") insertBlock("---", "");
    else if (tool === "Footnote") addFootnote();
  };

  return (
    // -mt-20 undoes the layout's room for the site nav, which this page doesn't show.
    <main data-cursor-plain className="flex-1 w-full -mt-20 px-6 sm:px-10 lg:px-16 pb-40 selection:bg-olive selection:text-white">
      {/* Stays in reach while you scroll a long post: where you are and how it's saved, then the actions */}
      <header className="sticky top-0 z-40 -mx-6 sm:-mx-10 lg:-mx-16 px-6 sm:px-10 lg:px-16 pt-6 pb-4 mb-10 bg-white/85 backdrop-blur-[6px] border-b border-neutral-200/80">
        <div className={`${showPreview ? "max-w-[1400px]" : "max-w-[720px]"} mx-auto`}>
          <p className="flex items-center gap-3 text-sm">
            <Link href="/blog" className="text-neutral-600 hover:text-olive transition-colors">
              ← blog
            </Link>
            <span aria-hidden className="text-neutral-300">·</span>
            <span role="status" className={statusColor}>{statusText}</span>
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
            <label className={`${pillClass} flex items-center gap-2 select-none`}>
              <input
                type="checkbox"
                checked={post.draft}
                onChange={(e) => update({ draft: e.target.checked })}
                className="accent-olive"
              />
              Draft
            </label>
            <button
              type="button"
              onClick={() => setShowPreview((v) => !v)}
              aria-pressed={showPreview}
              className={`${pillClass} ${showPreview ? "border-olive text-olive" : ""}`}
            >
              {showPreview ? "Hide preview" : "Preview"}
            </button>
            {savedSlug && (
              <>
                <Link href={`/blog/${savedSlug}`} target="_blank" className={pillClass}>
                  View ↗
                </Link>
                <button type="button" onClick={remove} className={`${pillClass} text-red-500 hover:border-red-500 hover:text-red-600`}>
                  Delete
                </button>
              </>
            )}
            <button type="button" onClick={save} className="ml-auto rounded-full bg-olive px-4 py-1.5 text-white hover:bg-olive/85 transition-colors">
              {status.kind === "saving" ? "Saving…" : post.draft ? "Save draft" : "Publish"}
            </button>
          </div>
        </div>
      </header>

      <div className={showPreview ? "grid lg:grid-cols-2 gap-12 xl:gap-20 max-w-[1400px] mx-auto" : "max-w-[720px] mx-auto"}>
        {/* Compose */}
        <section aria-label="Compose" className="min-w-0">
          <WrappingInput
            value={post.title}
            onChange={(title) => update({ title })}
            placeholder="Title"
            autoFocus={isNew}
            className="font-serif text-4xl leading-[1.15] text-neutral-900"
          />
          <WrappingInput
            value={post.subtitle}
            onChange={(subtitle) => update({ subtitle })}
            placeholder="Subtitle (optional)"
            className="mt-3 text-lg leading-relaxed text-neutral-700"
          />

          <div className="mt-8 grid grid-cols-2 sm:grid-cols-[9rem_1fr_1fr] gap-x-6 gap-y-5">
            <label>
              <span className={labelClass}>Date</span>
              <input type="date" value={post.date} onChange={(e) => update({ date: e.target.value })} className={fieldClass} />
            </label>
            <label>
              <span className={labelClass}>Tags</span>
              <input
                value={post.tags}
                onChange={(e) => update({ tags: e.target.value })}
                placeholder="books, life"
                className={fieldClass}
              />
            </label>
            <label className="col-span-2 sm:col-span-1">
              <span className={labelClass}>URL</span>
              <span className="flex items-baseline">
                <span className="text-sm text-neutral-500">/blog/</span>
                <input
                  value={post.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    update({ slug: slugify(e.target.value) || e.target.value.toLowerCase() });
                  }}
                  onBlur={() => update({ slug: slugify(post.slug) })}
                  placeholder="from-the-title"
                  className={fieldClass}
                />
              </span>
            </label>
          </div>

          <div className="mt-6 grid grid-cols-[5rem_1fr] gap-4">
            <ImageField label="Thumbnail" value={post.thumbnail} square onPick={(f) => setImageField("thumbnail", f)} onClear={() => update({ thumbnail: "" })} />
            <ImageField label="Header image" value={post.header} onPick={(f) => setImageField("header", f)} onClear={() => update({ header: "" })} />
          </div>

          {/* The textarea and an invisible copy of its text share one grid cell, so the copy sets the height.
              No measuring in JS, which is what made the page jump on every keystroke. */}
          <div className="mt-10 border-t border-neutral-200 pt-8 grid min-h-[480px]">
            <div aria-hidden className={`${BODY_TEXT} invisible col-start-1 row-start-1 whitespace-pre-wrap break-words`}>
              {post.body + " "}
            </div>
            <textarea
              ref={bodyRef}
              value={post.body}
              onChange={(e) => update({ body: e.target.value })}
              onKeyDown={onBodyKeyDown}
              onPaste={(e) => {
                const f = firstImage(e.clipboardData.files);
                if (f) {
                  e.preventDefault();
                  insertImage(f);
                }
              }}
              onDragOver={(e) => {
                if (e.dataTransfer.types.includes("Files")) {
                  e.preventDefault();
                  setDragging(true);
                }
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                setDragging(false);
                const f = firstImage(e.dataTransfer.files);
                if (f) {
                  e.preventDefault();
                  insertImage(f);
                }
              }}
              placeholder={"Start writing…\n\nLeave a blank line between paragraphs. Drop or paste an image anywhere."}
              className={`${BODY_TEXT} col-start-1 row-start-1 w-full resize-none overflow-hidden bg-transparent text-neutral-800 placeholder:text-neutral-300 focus:outline-none rounded-sm transition-shadow ${dragging ? "ring-2 ring-olive/40 ring-offset-8" : ""}`}
            />
          </div>
        </section>

        {/* Preview: the same pieces the real post page uses. A side panel that scrolls on its own. */}
        {showPreview && (
        <section
          aria-label="Preview"
          className="min-w-0 lg:sticky lg:top-36 lg:self-start lg:max-h-[calc(100vh-11rem)] lg:overflow-y-auto lg:border-l lg:border-neutral-200 lg:pl-12 xl:pl-20 lg:pb-12"
        >
          <p className={`${labelClass} mb-6`}>Preview</p>
          <div className="relative w-full aspect-[5/2] rounded-sm overflow-hidden bg-neutral-100">
            {post.header && (
              // eslint-disable-next-line @next/next/no-img-element -- any size, straight from the post
              <img src={post.header} alt="" className="absolute inset-0 w-full h-full object-cover" />
            )}
          </div>
          <h1 className="mt-10 font-serif text-4xl leading-[1.1] text-neutral-900">{post.title || <span className="text-neutral-300">Title</span>}</h1>
          {post.subtitle && <p className="mt-4 text-lg text-neutral-600 leading-relaxed">{post.subtitle}</p>}
          <p className="mt-5 text-xs tracking-wide uppercase text-neutral-500">
            {/^\d{4}-\d{2}-\d{2}$/.test(post.date) && formatDate(post.date)}
          </p>
          <Tags tags={tags} readTime={readingTime(post.body)} className="mt-4" />
          <hr className="my-10 border-neutral-200" />
          <div className="text-[17px] leading-[1.8] text-neutral-800">
            {post.body.trim() ? <Markdown source={post.body} /> : <p className="text-neutral-300">Your words show up here.</p>}
          </div>
        </section>
        )}
      </div>

      {/* Formatting, always in reach at the bottom of the screen */}
      <div
        role="toolbar"
        aria-label="Formatting"
        className="fixed bottom-6 left-1/2 z-[70] -translate-x-1/2 flex items-center gap-0.5 rounded-full bg-olive p-1.5 text-sm text-white shadow-xl"
      >
        {TOOLBAR.map(([label, title]) => (
          <button
            key={label}
            type="button"
            title={title}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => runTool(label)}
            className={`rounded-full px-3 py-1.5 text-white/80 hover:bg-white/15 hover:text-white transition-colors ${label === "B" ? "font-bold" : label === "I" ? "italic" : ""}`}
          >
            {label}
          </button>
        ))}
        <label
          title="Image (or drop / paste one into the text)"
          className="rounded-full px-3 py-1.5 text-white/80 hover:bg-white/15 hover:text-white transition-colors"
        >
          Image
          <input type="file" accept="image/*" className="sr-only" onChange={(e) => { const f = firstImage(e.target.files); if (f) insertImage(f); e.target.value = ""; }} />
        </label>
      </div>
    </main>
  );
}

function ImageField({
  label,
  value,
  square = false,
  onPick,
  onClear,
}: {
  label: string;
  value: string;
  square?: boolean;
  onPick: (file: File | undefined) => void;
  onClear: () => void;
}) {
  const [over, setOver] = useState(false);
  return (
    <div>
      <span className={labelClass}>{label}</span>
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          onPick(firstImage(e.dataTransfer.files));
        }}
        className={`group relative mt-2 flex items-center justify-center overflow-hidden rounded-sm bg-neutral-100 text-xs text-neutral-500 hover:text-neutral-600 transition-colors ${square ? "aspect-square" : "h-20"} ${over ? "ring-2 ring-olive/50" : ""}`}
      >
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element -- preview of an uploaded file
          <img src={value} alt="" className="absolute inset-0 w-full h-full object-cover" />
        ) : (
          <span>{square ? "Add" : "Drop or click to add"}</span>
        )}
        <input type="file" accept="image/*" className="sr-only" onChange={(e) => { onPick(firstImage(e.target.files)); e.target.value = ""; }} />
        {value && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              onClear();
            }}
            className="absolute top-1 right-1 rounded-full bg-black/60 px-1.5 text-[11px] text-white opacity-0 group-hover:opacity-100 transition-opacity"
          >
            remove
          </button>
        )}
      </label>
    </div>
  );
}

// A one-line field that wraps onto more lines instead of scrolling sideways (for long titles and
// subtitles). Same trick as the body: an invisible copy of the text sets the height. Enter does nothing,
// since the header can only hold one line.
function WrappingInput({
  value,
  onChange,
  placeholder,
  autoFocus,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  autoFocus?: boolean;
  className: string;
}) {
  return (
    <div className={`grid ${className}`}>
      <div aria-hidden className="invisible col-start-1 row-start-1 whitespace-pre-wrap break-words">
        {(value || placeholder) + " "}
      </div>
      <textarea
        rows={1}
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\s*\n\s*/g, " "))}
        onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
        placeholder={placeholder}
        autoFocus={autoFocus}
        className="col-start-1 row-start-1 w-full resize-none overflow-hidden bg-transparent placeholder:text-neutral-300 focus:outline-none"
      />
    </div>
  );
}

"use client";

import TopLink from "./TopLink";
import { useEffect, useMemo, useRef, useState } from "react";
import { formatMonth } from "./format";
import Tags from "./Tags";

export type ListedPost = {
  slug: string;
  title: string;
  subtitle?: string;
  date: string;
  tags: string[];
  thumbnail?: string;
  draft: boolean;
  readTime: string;
};

type Order = "newest" | "oldest";

// How long the list takes to fade out (and back in) when the filter or order changes.
const FADE_MS = 160;

// Posts grouped under the month they went up, in whatever order they arrive.
function byMonth(posts: ListedPost[]) {
  const groups: { month: string; posts: ListedPost[] }[] = [];
  for (const post of posts) {
    const month = formatMonth(post.date);
    const last = groups.at(-1);
    if (last?.month === month) last.posts.push(post);
    else groups.push({ month, posts: [post] });
  }
  return groups;
}

type View = { tags: string[]; order: Order };

// A small icon button that opens a menu under it. Closes on an outside click or Escape.
function MenuButton({
  label,
  active,
  icon,
  children,
}: {
  label: string;
  active: boolean;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label={label}
        title={label}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`relative grid h-9 w-9 place-items-center rounded-full border transition-colors ${
          open || active
            ? "border-olive text-olive"
            : "border-neutral-300 bg-white text-neutral-600 hover:border-neutral-500 hover:text-neutral-900"
        }`}
      >
        {icon}
        {active && <span aria-hidden className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-olive" />}
      </button>
      {open && (
        <div className="modal-pop-in absolute right-0 top-full z-50 mt-2 origin-top-right rounded-2xl border border-neutral-200 bg-white p-4 shadow-[0_18px_40px_-20px_rgba(0,0,0,0.25)]">
          {children}
        </div>
      )}
    </div>
  );
}

// The list, with a tag filter (pick any number of tags) and newest/oldest order.
// Posts arrive newest first.
export default function BlogList({ posts }: { posts: ListedPost[] }) {
  const [view, setView] = useState<View>({ tags: [], order: "newest" });
  // What the list is showing. It trails the controls by a moment so the old posts can fade out
  // before the new ones fade in, instead of swapping instantly.
  const [shown, setShown] = useState<View>(view);
  const [fading, setFading] = useState(false);
  const swapTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const change = (next: View) => {
    setView(next);
    clearTimeout(swapTimer.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setShown(next);
    setFading(true);
    swapTimer.current = setTimeout(() => {
      setShown(next);
      setFading(false);
    }, FADE_MS);
  };
  useEffect(() => () => clearTimeout(swapTimer.current), []);

  const toggleTag = (t: string) =>
    change({ ...view, tags: view.tags.includes(t) ? view.tags.filter((x) => x !== t) : [...view.tags, t] });

  // Most-used tags first, so the filter leads with what you write about most.
  const allTags = useMemo(() => {
    const counts = new Map<string, number>();
    posts.forEach((p) => p.tags.forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1)));
    return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([t]) => t);
  }, [posts]);

  // A post shows if it has any of the picked tags.
  const groups = useMemo(() => {
    const list = shown.tags.length ? posts.filter((p) => p.tags.some((t) => shown.tags.includes(t))) : posts;
    return byMonth(shown.order === "newest" ? list : [...list].reverse());
  }, [posts, shown]);

  if (posts.length === 0) return <p className="text-neutral-600">Nothing here yet. Soon!</p>;

  // Picked tags in the same order the menu lists them
  const picked = allTags.filter((t) => view.tags.includes(t));

  const pill = (selected: boolean) =>
    `rounded-full border px-3.5 py-1 text-sm whitespace-nowrap transition-colors ${
      selected
        ? "border-olive bg-olive text-white"
        : "border-neutral-300 bg-white text-neutral-700 hover:border-neutral-500 hover:text-neutral-900"
    }`;

  return (
    <>
      {/* z-20 keeps the open menus above the list, which sits in its own animated layer */}
      <div
        className="intro-fade-up relative z-20 flex items-center justify-between gap-4 pb-6 mb-12 border-b border-neutral-200"
        style={{ animationDelay: "0.3s" }}
      >
        <p className="text-sm text-neutral-500">
          {picked.length ? <span className="text-olive">{picked.join(", ")}</span> : "All posts"}
        </p>

        <div className="flex shrink-0 items-center gap-2">
          <MenuButton
            label="Filter by tag"
            active={picked.length > 0}
            icon={
              <svg aria-hidden width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                <path d="M2 4h12M4.5 8h7M7 12h2" />
              </svg>
            }
          >
            <div aria-label="Filter by tag" role="group" className="flex w-64 flex-wrap gap-2">
              <button type="button" aria-pressed={picked.length === 0} onClick={() => change({ ...view, tags: [] })} className={pill(picked.length === 0)}>
                all
              </button>
              {allTags.map((t) => (
                <button key={t} type="button" aria-pressed={view.tags.includes(t)} onClick={() => toggleTag(t)} className={pill(view.tags.includes(t))}>
                  {t}
                </button>
              ))}
            </div>
          </MenuButton>

          <MenuButton
            label="Sort"
            active={view.order !== "newest"}
            icon={
              <svg aria-hidden width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 13V3M2.5 5.5 5 3l2.5 2.5M11 3v10M8.5 10.5 11 13l2.5-2.5" />
              </svg>
            }
          >
            <div role="radiogroup" aria-label="Sort" className="flex flex-col gap-1 w-32">
              {(["newest", "oldest"] as const).map((o) => (
                <button
                  key={o}
                  type="button"
                  role="radio"
                  aria-checked={view.order === o}
                  onClick={() => change({ ...view, order: o })}
                  className={`rounded-lg px-3 py-1.5 text-left text-sm transition-colors ${
                    view.order === o ? "bg-olive text-white" : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"
                  }`}
                >
                  {o}
                </button>
              ))}
            </div>
          </MenuButton>
        </div>
      </div>

      {/* Slides in once with the page; after that it only fades between filters. */}
      <div className="intro-slide-up" style={{ animationDelay: "0.35s" }}>
      <div
        className={`transition-[opacity,translate] ease-out motion-reduce:transition-none ${fading ? "opacity-0 translate-y-1.5" : "opacity-100 translate-y-0"}`}
        style={{ transitionDuration: `${FADE_MS}ms` }}
      >
      {groups.length === 0 && <p className="text-neutral-600">Nothing tagged {shown.tags.join(" or ")} yet.</p>}

      {groups.map((group) => (
        <section key={group.month} className="mb-14">
          <h2 className="text-xs tracking-wide uppercase text-neutral-500 mb-3">{group.month}</h2>
          <ul className="space-y-3">
            {group.posts.map((post) => (
              <li key={post.slug}>
                <TopLink
                  href={`/blog/${post.slug}`}
                  className="group flex items-center gap-5 rounded-xl bg-neutral-50 px-6 py-5 transition-colors duration-200 hover:bg-neutral-100 hover:text-olive"
                >
                  {/* Rows without a thumbnail just start with the title, rather than an empty gray square */}
                  {post.thumbnail && (
                    <span className="relative shrink-0 w-14 h-14 rounded-sm overflow-hidden bg-neutral-100">
                      {/* eslint-disable-next-line @next/next/no-img-element -- thumbnails come from post files, any size */}
                      <img src={post.thumbnail} alt="" className="absolute inset-0 w-full h-full object-cover" />
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block font-serif text-xl leading-snug">
                      {post.title}
                      {post.draft && <span className="ml-2 align-middle font-sans text-[11px] tracking-wide uppercase text-amber-600">draft</span>}
                    </span>
                    {post.subtitle && <span className="block mt-1 text-sm leading-relaxed text-neutral-600">{post.subtitle}</span>}
                    <Tags tags={post.tags} readTime={post.readTime} className="mt-3" />
                  </span>
                  <span
                    aria-hidden
                    className="w-6 shrink-0 text-center text-neutral-500 transition-[color,translate] duration-200 group-hover:text-olive group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  >
                    ↗
                  </span>
                </TopLink>
              </li>
            ))}
          </ul>
        </section>
      ))}
      </div>
      </div>
    </>
  );
}

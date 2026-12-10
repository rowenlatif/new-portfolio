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

// The list, with a tag filter and newest/oldest order. Posts arrive newest first.
export default function BlogList({ posts }: { posts: ListedPost[] }) {
  const [tag, setTag] = useState<string | null>(null);
  const [order, setOrder] = useState<Order>("newest");
  // What the list is showing. It trails the buttons by a moment so the old posts can fade out
  // before the new ones fade in, instead of swapping instantly.
  const [shown, setShown] = useState<{ tag: string | null; order: Order }>({ tag: null, order: "newest" });
  const [fading, setFading] = useState(false);
  const swapTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const change = (next: { tag: string | null; order: Order }) => {
    setTag(next.tag);
    setOrder(next.order);
    clearTimeout(swapTimer.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setShown(next);
    setFading(true);
    swapTimer.current = setTimeout(() => {
      setShown(next);
      setFading(false);
    }, FADE_MS);
  };
  useEffect(() => () => clearTimeout(swapTimer.current), []);

  // Most-used tags first, so the filter leads with what you write about most.
  const allTags = useMemo(() => {
    const counts = new Map<string, number>();
    posts.forEach((p) => p.tags.forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1)));
    return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([t]) => t);
  }, [posts]);

  const groups = useMemo(() => {
    const list = shown.tag ? posts.filter((p) => p.tags.includes(shown.tag!)) : posts;
    return byMonth(shown.order === "newest" ? list : [...list].reverse());
  }, [posts, shown]);

  if (posts.length === 0) return <p className="text-neutral-600">Nothing here yet. Soon!</p>;

  return (
    <>
      <div
        className="intro-fade-up flex flex-col-reverse sm:flex-row sm:items-start justify-between gap-4 pb-6 mb-12 border-b border-neutral-200"
        style={{ animationDelay: "0.3s" }}
      >
        <div role="radiogroup" aria-label="Filter by tag" className="flex flex-wrap gap-2">
          {[null, ...allTags].map((t) => {
            const selected = tag === t;
            return (
              <button
                key={t ?? "all"}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => change({ tag: t, order })}
                className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${
                  selected
                    ? "border-olive bg-olive text-white"
                    : "border-neutral-300 bg-white text-neutral-700 hover:border-neutral-500 hover:text-neutral-900"
                }`}
              >
                {t ?? "all"}
              </button>
            );
          })}
        </div>
        <div role="radiogroup" aria-label="Order" className="shrink-0 self-end sm:self-auto inline-flex rounded-full border border-neutral-300 bg-white p-1 text-sm">
          {(["newest", "oldest"] as const).map((o) => (
            <button
              key={o}
              type="button"
              role="radio"
              aria-checked={order === o}
              onClick={() => change({ tag, order: o })}
              className={`rounded-full px-4 py-1 transition-colors ${order === o ? "bg-olive text-white" : "text-neutral-600 hover:text-neutral-900"}`}
            >
              {o}
            </button>
          ))}
        </div>
      </div>

      {/* Slides in once with the page; after that it only fades between filters. */}
      <div className="intro-slide-up" style={{ animationDelay: "0.35s" }}>
      <div
        className={`transition-[opacity,translate] ease-out motion-reduce:transition-none ${fading ? "opacity-0 translate-y-1.5" : "opacity-100 translate-y-0"}`}
        style={{ transitionDuration: `${FADE_MS}ms` }}
      >
      {groups.length === 0 && <p className="text-neutral-600">Nothing tagged {shown.tag} yet.</p>}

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

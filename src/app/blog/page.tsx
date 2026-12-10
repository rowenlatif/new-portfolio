import type { Metadata } from "next";
import BlogList from "./BlogList";
import DevBar from "./DevBar";
import { getPosts, readingTime } from "./posts";

export const metadata: Metadata = {
  title: "Blog · Rowen Latif",
  description: "Notes on life, books, art, philosophy and work.",
};

export default function BlogPage() {
  // Only what the list shows goes to the browser, not every post's full text.
  const posts = getPosts().map((p) => ({
    slug: p.slug,
    title: p.title,
    subtitle: p.subtitle,
    date: p.date,
    tags: p.tags,
    thumbnail: p.thumbnail,
    draft: p.draft,
    readTime: readingTime(p.body),
  }));

  return (
    <main className="flex-1 w-full max-w-[720px] mx-auto px-8 sm:px-10 pt-16 sm:pt-24 pb-24 selection:bg-olive selection:text-white">
      <h1 className="intro-slide-up font-serif text-4xl mb-3" style={{ animationDelay: "0.1s" }}>
        Blog
      </h1>
      <p className="intro-slide-up text-neutral-600 leading-relaxed mb-12" style={{ animationDelay: "0.2s" }}>
        Welcome to my little corner of the Internet ˚ʚ♡ɞ˚
      </p>

      <BlogList posts={posts} />

      <DevBar links={[{ href: "/blog/write", label: "New post", primary: true }]} />
    </main>
  );
}

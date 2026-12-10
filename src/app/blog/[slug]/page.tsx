import type { Metadata } from "next";
import TopLink from "../TopLink";
import { notFound } from "next/navigation";
import Markdown from "../Markdown";
import { formatDate, getPost, getPosts, readingTime } from "../posts";
import Tags from "../Tags";
import DevBar from "../DevBar";

// Every post is built ahead of time; any other slug hits notFound() below. (No `dynamicParams = false`:
// under npm run dev it caches this list, so a post you just wrote in the editor would 404.)
export function generateStaticParams() {
  return getPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata(props: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const post = getPost(slug);
  if (!post) return {};
  return { title: `${post.title} · Rowen Latif`, description: post.subtitle };
}

export default async function BlogPostPage(props: PageProps<"/blog/[slug]">) {
  const { slug } = await props.params;
  const post = getPost(slug);
  if (!post) notFound();

  return (
    <main className="flex-1 w-full max-w-[880px] mx-auto px-8 sm:px-10 pt-10 sm:pt-14 pb-24 selection:bg-olive selection:text-white">
      <TopLink
        href="/blog"
        className="intro-fade group inline-flex items-center gap-2 text-sm text-neutral-600 hover:text-olive transition-colors mb-8"
        style={{ animationDelay: "0.1s" }}
      >
        <span aria-hidden className="transition-transform duration-200 group-hover:-translate-x-1">
          ←
        </span>
        back to blog
      </TopLink>

      <article>
        {post.header && (
          <div
            className="intro-slide-up relative w-full aspect-[2/1] sm:aspect-[5/2] rounded-sm overflow-hidden bg-neutral-100"
            style={{ animationDelay: "0.15s" }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- header images come from post files, any size */}
            <img src={post.header} alt="" className="absolute inset-0 w-full h-full object-cover" />
          </div>
        )}

        <div className="max-w-[640px] mx-auto">
          <header className={`intro-slide-up ${post.header ? "pt-12" : "pt-6"}`} style={{ animationDelay: "0.3s" }}>
            <h1 className="font-serif text-4xl sm:text-5xl leading-[1.1] text-neutral-900">{post.title}</h1>
            {post.subtitle && <p className="mt-4 text-lg text-neutral-600 leading-relaxed">{post.subtitle}</p>}
            <p className="mt-5 text-xs tracking-wide uppercase text-neutral-500">
              <time dateTime={post.date}>{formatDate(post.date)}</time>
            </p>
            <Tags tags={post.tags} readTime={readingTime(post.body)} className="mt-4" />
          </header>

          <hr className="my-10 border-neutral-200" />

          <div className="intro-fade text-[17px] leading-[1.8] text-neutral-800" style={{ animationDelay: "0.45s" }}>
            {post.body ? <Markdown source={post.body} /> : <p className="text-neutral-500">Still writing this one…</p>}
          </div>
        </div>
      </article>

      <DevBar
        links={[
          { href: "/blog/write", label: "New post" },
          { href: `/blog/write?slug=${post.slug}`, label: "Edit post", primary: true },
        ]}
      />
    </main>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPost } from "../posts";
import Editor from "./Editor";

export const metadata: Metadata = { title: "Write · Rowen Latif", robots: { index: false } };

// The post editor only exists under `npm run dev`; on the live site this page is a 404.
// /blog/write starts a new post, /blog/write?slug=on-reading-slowly opens one.
export default async function WritePage(props: PageProps<"/blog/write">) {
  if (process.env.NODE_ENV !== "development") notFound();
  const { slug } = await props.searchParams;
  const post = typeof slug === "string" ? getPost(slug) : undefined;
  if (typeof slug === "string" && !post) notFound();

  const initial = post
    ? {
        slug: post.slug,
        title: post.title,
        subtitle: post.subtitle ?? "",
        tags: post.tags.join(", "),
        date: post.date,
        thumbnail: post.thumbnail ?? "",
        header: post.header ?? "",
        draft: post.draft,
        body: post.body,
      }
    : null;

  // key: switching between posts starts the editor fresh instead of carrying the old one over.
  return <Editor key={post?.slug ?? "new"} initial={initial} isNew={!post} />;
}

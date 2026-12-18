import { notFound } from "next/navigation";

// The blog is hidden for now: every /blog page 404s on the live site, but still
// works under `npm run dev` so posts can keep being written locally. To launch
// it, delete this file and restore the blog link in src/components/Nav.tsx.
export default function BlogLayout({ children }: { children: React.ReactNode }) {
  if (process.env.NODE_ENV === "production") notFound();
  return children;
}

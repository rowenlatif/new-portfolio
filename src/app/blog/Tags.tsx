// The topics a post is tagged with, as small quiet pills. The read time, when given, comes first as a filled pill.
export default function Tags({ tags, readTime, className = "" }: { tags: string[]; readTime?: string; className?: string }) {
  if (!tags.length && !readTime) return null;
  return (
    <span className={`flex flex-wrap gap-2 ${className}`}>
      {readTime && (
        <span className="rounded-full border border-transparent bg-neutral-200/70 px-4 py-1.5 text-xs text-neutral-600">{readTime}</span>
      )}
      {tags.map((tag) => (
        <span key={tag} className="rounded-full border border-neutral-300 px-4 py-1.5 text-xs text-neutral-600">
          {tag}
        </span>
      ))}
    </span>
  );
}

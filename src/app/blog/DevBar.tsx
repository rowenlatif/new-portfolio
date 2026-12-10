import Link from "next/link";

// The same dark "dev only" pill as the creative page's arrange mode. Only rendered under `npm run dev`.
export default function DevBar({ links }: { links: { href: string; label: string; primary?: boolean }[] }) {
  if (process.env.NODE_ENV !== "development") return null;
  return (
    <div data-cursor-plain className="fixed bottom-6 left-1/2 z-[70] -translate-x-1/2 flex items-center gap-2 rounded-full bg-neutral-900 p-1.5 text-sm text-white shadow-xl">
      <span className="px-3 text-neutral-400">dev only</span>
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={link.primary ? "rounded-full bg-white px-4 py-1.5 text-neutral-900" : "rounded-full px-3 py-1.5 hover:bg-white/10"}
        >
          {link.label}
        </Link>
      ))}
    </div>
  );
}

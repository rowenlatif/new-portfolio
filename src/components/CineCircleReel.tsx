"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { setCursorLabel } from "@/components/CustomCursor";

/* Competitive analysis as a slowly turning reel. The ring rotates and each
   bubble counter-rotates at the same rate so the marks stay upright.
   Logos are redrawn as SVG in the brand colours sampled from the mockup. */

const SIZE = 500; // reel diameter
const RING = 152; // distance from centre to each bubble centre
const BUBBLE = 112;

function Reddit() {
  return (
    <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden>
      <circle cx="24" cy="24" r="24" fill="#FF4500" />
      <circle cx="24" cy="27" r="13" fill="#fff" />
      <circle cx="19.5" cy="26" r="2.3" fill="#FF4500" />
      <circle cx="28.5" cy="26" r="2.3" fill="#FF4500" />
      <path
        d="M19 31.5c1.4 1.4 3.1 2 5 2s3.6-.6 5-2"
        stroke="#FF4500"
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="37" cy="14" r="3.4" fill="#fff" />
      <path d="M24 14.5 25.8 8l5.6 1.4" stroke="#fff" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <circle cx="24" cy="14.5" r="2.4" fill="#fff" />
    </svg>
  );
}

function Substack() {
  return (
    <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden>
      <rect width="48" height="48" rx="24" fill="#FF6718" />
      <rect x="15" y="14" width="18" height="2.8" fill="#fff" />
      <rect x="15" y="19.4" width="18" height="2.8" fill="#fff" />
      <path d="M15 24.8h18V35l-9-5-9 5V24.8Z" fill="#fff" />
    </svg>
  );
}

function RottenTomatoes() {
  return (
    <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden>
      <circle cx="24" cy="24" r="24" fill="#fff" />
      <circle cx="24" cy="25" r="16" fill="none" stroke="#FA330C" strokeWidth="3.2" />
      <path
        d="M20 7.5c2.6-1.6 6-1.4 8 .9-2.4 1.9-5.8 1.8-8-.9Z"
        fill="#FA330C"
      />
      <text
        x="24"
        y="31"
        textAnchor="middle"
        fontFamily="Helvetica, Arial, sans-serif"
        fontWeight="700"
        fontSize="14"
        fill="#FA330C"
      >
        RT
      </text>
    </svg>
  );
}

function Letterboxd() {
  return (
    <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden>
      <circle cx="24" cy="24" r="24" fill="#2B3339" />
      <circle cx="14" cy="24" r="6.4" fill="#FF8000" />
      <circle cx="24" cy="24" r="6.4" fill="#00E054" />
      <circle cx="34" cy="24" r="6.4" fill="#40BBF4" />
    </svg>
  );
}

function Joyraft() {
  return (
    <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden>
      <defs>
        <linearGradient id="joyraft" x1="4" y1="42" x2="44" y2="6" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#4E1CEC" />
          <stop offset="0.45" stopColor="#E0219B" />
          <stop offset="0.75" stopColor="#FF6A1F" />
          <stop offset="1" stopColor="#FFC83D" />
        </linearGradient>
      </defs>
      <circle cx="24" cy="24" r="24" fill="url(#joyraft)" />
      <path
        d="M30 13v16.5a7.5 7.5 0 1 1-7.5-7.5H26"
        stroke="#fff"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

function Beli() {
  return (
    <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden>
      <circle cx="24" cy="24" r="24" fill="#fff" />
      <text
        x="24"
        y="30"
        textAnchor="middle"
        fontFamily="Georgia, 'Times New Roman', serif"
        fontWeight="700"
        fontSize="16"
        fill="#134F5C"
      >
        beli
      </text>
    </svg>
  );
}

/* Placeholder copy for the side panel; swap in the real analysis per app.
   `images` takes paths under /public once screenshots are ready. */
const competitors = [
  {
    name: "Reddit",
    Logo: Reddit,
    category: "Community forum",
    blurb: "Topic-based communities where film fans gather in subreddits to discuss releases, theories, and reviews.",
    findings: ["Placeholder: what Reddit does well for film talk.", "Placeholder: where the conversation falls through."],
    images: [] as string[],
  },
  {
    name: "Substack",
    Logo: Substack,
    category: "Newsletters",
    blurb: "Long-form writing platform where critics and fans publish essays and build subscriber audiences.",
    findings: ["Placeholder: what Substack does well for film talk.", "Placeholder: where the conversation falls through."],
    images: [] as string[],
  },
  {
    name: "Rotten Tomatoes",
    Logo: RottenTomatoes,
    category: "Review aggregator",
    blurb: "Aggregates critic and audience scores into a single rating that shapes what people decide to watch.",
    findings: ["Placeholder: what Rotten Tomatoes does well for film talk.", "Placeholder: where the conversation falls through."],
    images: [] as string[],
  },
  {
    name: "Letterboxd",
    Logo: Letterboxd,
    category: "Film diary",
    blurb: "A social film diary for logging, rating, and reviewing what you watch, and following friends' taste.",
    findings: ["Placeholder: what Letterboxd does well for film talk.", "Placeholder: where the conversation falls through."],
    images: [] as string[],
  },
  {
    name: "Joyraft",
    Logo: Joyraft,
    category: "Social discovery",
    blurb: "A social app for sharing and discovering entertainment recommendations with friends.",
    findings: ["Placeholder: what Joyraft does well for film talk.", "Placeholder: where the conversation falls through."],
    images: [] as string[],
  },
  {
    name: "Beli",
    Logo: Beli,
    category: "Ranking app",
    blurb: "A restaurant-ranking app whose head-to-head comparisons and friend lists make taste social.",
    findings: ["Placeholder: what Beli does well that film talk could borrow.", "Placeholder: where it doesn't translate."],
    images: [] as string[],
  },
];

type Competitor = (typeof competitors)[number];

/* Notion-style side peek: slides in from the right over a light scrim.
   Esc, the close button, or a click on the scrim closes it. */
function SidePanel({ item, open, onClose }: { item: Competitor | null; open: boolean; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      opener?.focus({ preventScroll: true });
    };
  }, [open, onClose]);

  return createPortal(
    <div className={`fixed inset-0 z-[90] ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-black/15 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={item ? `${item.name} analysis` : "Competitor analysis"}
        className={[
          "absolute top-0 right-0 h-full w-full sm:w-[min(560px,92vw)] bg-white shadow-[-8px_0_32px_rgba(0,0,0,0.12)]",
          "flex flex-col transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
          open ? "translate-x-0" : "translate-x-full",
        ].join(" ")}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-100 text-sm text-neutral-500">
          <span>Competitive Analysis</span>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-neutral-100 hover:text-neutral-900 transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M13 6l6 6-6 6M5 6l6 6-6 6" />
            </svg>
          </button>
        </div>

        {item && (
          <div className="flex-1 overflow-y-auto px-8 sm:px-12 pt-12 pb-16">
            <div className="w-16 h-16 mb-5">
              <item.Logo />
            </div>
            <h3 className="font-serif text-3xl sm:text-4xl text-neutral-900 mb-6">{item.name}</h3>

            {/* Properties, the way a Notion page lists them */}
            <dl className="grid grid-cols-[120px_1fr] gap-y-2 text-sm mb-8">
              <dt className="text-neutral-400">Category</dt>
              <dd className="text-neutral-800">{item.category}</dd>
            </dl>

            <p className="text-sm text-neutral-600 leading-relaxed mb-10">{item.blurb}</p>

            <p className="text-rose-600 text-xs font-medium tracking-wide mb-3">SUMMARY OF FINDINGS</p>
            <ul className="list-disc pl-5 space-y-2 text-sm text-neutral-700 leading-relaxed mb-10">
              {item.findings.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>

            <p className="text-rose-600 text-xs font-medium tracking-wide mb-3">IMAGES</p>
            <div className="grid grid-cols-2 gap-3">
              {item.images.length
                ? item.images.map((src) => (
                    <div key={src} className="relative aspect-[4/3] rounded-md overflow-hidden border border-neutral-200">
                      <Image src={src} alt={`${item.name} screenshot`} fill sizes="280px" className="object-cover" />
                    </div>
                  ))
                : [0, 1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="aspect-[4/3] rounded-md bg-neutral-100 flex items-center justify-center text-xs text-neutral-400"
                    >
                      Image coming soon
                    </div>
                  ))}
            </div>
          </div>
        )}
      </aside>
    </div>,
    document.body,
  );
}

export default function CineCircleReel() {
  const [selected, setSelected] = useState<Competitor | null>(null);
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  return (
    <div className="max-w-full overflow-hidden flex justify-center">
      <div
        className="relative rounded-full bg-[#FCEEEB]"
        style={{ width: SIZE, height: SIZE }}
      >
        {/* Turning ring; it pauses while hovered so the logos are easy to click */}
        <div className="reel-ring absolute inset-0">
          {competitors.map((c, i) => {
            const { name, Logo } = c;
            const angle = (-90 + i * 60) * (Math.PI / 180);
            const x = SIZE / 2 + RING * Math.cos(angle);
            const y = SIZE / 2 + RING * Math.sin(angle);
            return (
              <div
                key={name}
                className="absolute"
                style={{
                  left: x,
                  top: y,
                  width: 0,
                  height: 0,
                }}
              >
                <div className="reel-upright absolute left-0 top-0">
                  <button
                    type="button"
                    onClick={() => {
                      setCursorLabel(null);
                      setSelected(c);
                      // A frame after mounting, so the first open slides in too
                      requestAnimationFrame(() => setOpen(true));
                    }}
                    onMouseEnter={() => setCursorLabel("See analysis ↗")}
                    onMouseLeave={() => setCursorLabel(null)}
                    aria-label={`Open the ${name} analysis`}
                    className="absolute rounded-full bg-white flex flex-col items-center justify-center px-3 transition-transform duration-300 ease-out hover:scale-110 focus-visible:outline-2 focus-visible:outline-rose-600"
                    style={{
                      width: BUBBLE,
                      height: BUBBLE,
                      left: -BUBBLE / 2,
                      top: -BUBBLE / 2,
                    }}
                  >
                    <div className="w-11 h-11 drop-shadow-[0_2px_5px_rgba(0,0,0,0.3)]">
                      <Logo />
                    </div>
                    <span className="mt-1.5 text-xs leading-tight text-center text-neutral-700 [text-shadow:0_1px_2px_rgba(0,0,0,0.22)]">
                      {name}
                    </span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* CineCircle sits still in the middle; it spans the whole reel, so it must let clicks through to the logos */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <Image
            src="/images/cinecircle/logo.png"
            alt="CineCircle"
            width={122}
            height={95}
            className="w-[96px] h-auto drop-shadow-[0_4px_10px_rgba(0,0,0,0.3)]"
          />
          <span className="mt-1.5 text-xs text-neutral-700 [text-shadow:0_1px_2px_rgba(0,0,0,0.22)]">
            CineCircle
          </span>
        </div>
      </div>
      {selected && <SidePanel item={selected} open={open} onClose={close} />}
    </div>
  );
}

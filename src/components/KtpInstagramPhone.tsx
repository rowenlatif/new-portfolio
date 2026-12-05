"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { setCursorEmoji, setCursorLabel, setCursorStyled } from "@/components/CustomCursor";
import InstagramEmbed from "@/components/InstagramEmbed";

/* A mock phone showing KTP's Instagram profile with only the posts I designed.
   Grid tiles are the real posts' embeds, cropped to their image; tapping one
   slides in a feed of the full embeds, scrolled to that post. Chrome that
   doesn't do anything is greyed out and shows a stop cursor. */

const D = "/images/creative/ktp-ig";
const HANDLE = "ktpneu";

/* Instagram embeds render at 326px wide at the least, with the image square
   under a 54px header. Tiles scale that image up to fill their 3:4 height. */
const EMBED_W = 326;
const EMBED_HEADER = 54;
const EMBED_MEDIA_H = EMBED_W;

/* ---------- icons (24px, stroke) ---------- */

function Svg({ children, className = "w-6 h-6 shrink-0", fill = "none" }: { children: ReactNode; className?: string; fill?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill={fill} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {children}
    </svg>
  );
}
const Back = () => <Svg><path d="M15 5l-7 7 7 7" /></Svg>;
const Grid = () => <Svg fill="currentColor"><g stroke="none">{[3.5, 10, 16.5].flatMap((y) => [3.5, 10, 16.5].map((x) => <rect key={`${x}${y}`} x={x} y={y} width="4.5" height="4.5" rx="0.8" />))}</g></Svg>;
const Tagged = () => <Svg><rect x="3.5" y="3.5" width="17" height="17" rx="4" /><circle cx="12" cy="10.5" r="3" /><path d="M7 20.5c.8-2.8 2.7-4.3 5-4.3s4.2 1.5 5 4.3" /></Svg>;
const Home = () => <Svg><path d="M3.5 10.5L12 3.5l8.5 7v10h-5.5v-6h-6v6H3.5z" /></Svg>;
const Search = () => <Svg><circle cx="10.5" cy="10.5" r="6.5" /><path d="M20.5 20.5l-5.2-5.2" /></Svg>;
const Plus = () => <Svg><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><path d="M12 8v8M8 12h8" /></Svg>;
const Reels = () => <Svg><rect x="3.5" y="3.5" width="17" height="17" rx="4" /><path d="M3.5 8.5h17M9 3.5l3 5M14.5 3.5l3 5" /><path d="M10.5 11.5v5l4-2.5z" /></Svg>;
const Carousel = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 drop-shadow" fill="white" aria-hidden>
    <path d="M8 3h11a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" />
    <path d="M4 7v12a2 2 0 0 0 2 2h12" fill="none" stroke="white" strokeWidth="2" />
  </svg>
);

/* ---------- pieces ---------- */

/* Anything in the mock that doesn't work: greyed out, with a stop cursor */
function Inert({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span
      aria-hidden
      onMouseEnter={() => setCursorEmoji("🚫")}
      onMouseLeave={() => setCursorEmoji(null)}
      className={`text-neutral-300 ${className}`}
    >
      {children}
    </span>
  );
}

function Avatar({ size }: { size: number }) {
  return (
    <span className="relative block shrink-0 rounded-full overflow-hidden" style={{ width: size, height: size }}>
      <Image src={`${D}/avatar.png`} alt="" fill sizes={`${size}px`} className="object-cover scale-[1.04]" />
    </span>
  );
}

const embedSrc = (url: string) => `${url.replace(/\/$/, "")}/embed/`;

/* A grid tile: the post's own embed, scaled so its image fills the tile */
function Tile({ url, scale, onOpen, focusable }: { url: string; scale: number; onOpen: () => void; focusable: boolean }) {
  return (
    <button
      type="button"
      tabIndex={focusable ? 0 : -1}
      aria-label="Open post"
      onClick={onOpen}
      onMouseEnter={() => setCursorStyled("View Post", "INSTAGRAM")}
      onMouseLeave={() => setCursorLabel(null)}
      className="group/tile relative aspect-[3/4] overflow-hidden bg-neutral-100"
    >
      {scale > 0 && (
        <iframe
          src={embedSrc(url)}
          title="Kappa Theta Pi Instagram post"
          loading="lazy"
          tabIndex={-1}
          scrolling="no"
          className="absolute left-1/2 top-0 origin-top pointer-events-none border-0"
          style={{
            width: EMBED_W,
            height: EMBED_HEADER + EMBED_MEDIA_H,
            transform: `translateX(-50%) scale(${scale}) translateY(${-EMBED_HEADER}px)`,
          }}
        />
      )}
      <span className="absolute top-1.5 right-1.5">
        <Carousel />
      </span>
      <span className="absolute inset-0 bg-black/0 group-hover/tile:bg-black/15 transition-colors" />
    </button>
  );
}

/* ---------- phone ---------- */

export default function KtpInstagramPhone({ posts }: { posts: string[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const [feedMounted, setFeedMounted] = useState(false);
  const [tileScale, setTileScale] = useState(0);
  const grid = useRef<HTMLDivElement>(null);
  const feed = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLElement | null)[]>([]);
  const pinned = useRef(false);

  // Size the tile embeds to the tiles: the image's height fills the tile's 3:4
  useEffect(() => {
    const el = grid.current;
    if (!el) return;
    const fit = () => {
      const tile = el.firstElementChild as HTMLElement | null;
      if (tile) setTileScale(tile.clientHeight / EMBED_MEDIA_H);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* Jump the feed to the tapped post, and keep it there while the embeds above
     it load and grow, until the reader scrolls for themselves */
  const pin = () => {
    if (open === null || !feed.current || !pinned.current) return;
    feed.current.scrollTop = items.current[open]?.offsetTop ?? 0;
  };
  useLayoutEffect(() => {
    pinned.current = open !== null;
    pin();
  });
  useEffect(() => {
    const content = feed.current?.firstElementChild;
    if (!content) return;
    const ro = new ResizeObserver(pin);
    ro.observe(content);
    return () => ro.disconnect();
  });

  const openPost = (i: number) => {
    setCursorLabel(null);
    setFeedMounted(true);
    setOpen(i);
  };

  return (
    <div className="w-full max-w-[400px] aspect-[400/840] rounded-[60px] bg-neutral-900 p-[11px] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.45)] ring-1 ring-neutral-700">
      <div className="relative h-full rounded-[49px] bg-white overflow-hidden flex flex-col text-neutral-900 font-sans">
        {/* Dynamic Island */}
        <span aria-hidden className="absolute top-3 left-1/2 -translate-x-1/2 w-[104px] h-[30px] rounded-full bg-black z-30" />

        {/* Status bar */}
        <div aria-hidden className="relative z-20 h-12 shrink-0 flex items-center justify-between px-8 pt-1 text-[14px] font-semibold bg-white">
          <span>9:41</span>
          <span className="flex items-center gap-1">
            <svg viewBox="0 0 18 12" className="w-[17px] h-3" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1" /><rect x="5" y="5.5" width="3" height="6.5" rx="1" /><rect x="10" y="3" width="3" height="9" rx="1" /><rect x="15" y="0" width="3" height="12" rx="1" /></svg>
            <svg viewBox="0 0 26 12" className="w-6 h-3" fill="none" stroke="currentColor"><rect x="0.5" y="0.5" width="22" height="11" rx="3" opacity="0.4" /><rect x="2" y="2" width="17" height="8" rx="1.8" fill="currentColor" stroke="none" /><path d="M24.5 4v4" opacity="0.4" strokeLinecap="round" /></svg>
          </span>
        </div>

        <div className="relative flex-1 min-h-0">
          {/* Profile */}
          <div aria-hidden={open !== null} inert={open !== null} className="absolute inset-0 flex flex-col">
            <div className="h-11 shrink-0 flex items-center gap-4 px-3">
              <Inert><Back /></Inert>
              <span className="flex-1 text-[17px] font-bold">{HANDLE}</span>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <div className="flex items-center gap-5 px-4 pt-1">
                <Avatar size={86} />
                <div className="flex-1 min-w-0">
                  <p className="text-[14px] font-semibold mb-1.5">KAPPA THETA PI</p>
                  <div className="flex justify-between pr-2 text-left">
                    {[
                      [posts.length, "posts"],
                      [613, "followers"],
                      [127, "following"],
                    ].map(([n, l]) => (
                      <div key={l}>
                        <p className="text-[15px] font-semibold leading-tight">{n}</p>
                        <p className="text-[12.5px] leading-tight">{l}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="px-4 pt-3 text-[13px] leading-snug">
                <p>The Nation&apos;s First Co-ed Professional Technology Fraternity</p>
              </div>

              <div className="mt-3 grid grid-cols-2">
                <span className="flex justify-center py-2.5 text-neutral-900 border-b border-neutral-900"><Grid /></span>
                <Inert className="flex justify-center py-2.5 border-b border-neutral-200"><Tagged /></Inert>
              </div>

              <div ref={grid} className="grid grid-cols-3 gap-[2px]">
                {posts.map((url, i) => (
                  <Tile key={url} url={url} scale={tileScale} focusable={open === null} onOpen={() => openPost(i)} />
                ))}
              </div>
            </div>
          </div>

          {/* Feed of the real embeds, scrolled to the tapped post */}
          <div
            aria-hidden={open === null}
            inert={open === null}
            className={`absolute inset-0 z-10 flex flex-col bg-white transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${open === null ? "translate-x-full" : "translate-x-0"}`}
          >
            <div className="relative z-10 h-11 shrink-0 flex items-center px-1 bg-white border-b border-neutral-100">
              <button
                type="button"
                aria-label="Back to profile"
                onClick={() => setOpen(null)}
                onMouseEnter={() => setCursorStyled("Back", undefined, [{ spaceAfter: "-0.14em" }])}
                onMouseLeave={() => setCursorLabel(null)}
                className="p-2 rounded-full hover:bg-neutral-100 transition-colors"
              >
                <Back />
              </button>
              <span className="flex-1 text-center pr-10">
                <span className="block text-[11px] text-neutral-500 leading-tight">{HANDLE.toUpperCase()}</span>
                <span className="block text-[15px] font-bold leading-tight">Posts</span>
              </span>
            </div>
            <div
              ref={feed}
              onWheel={() => (pinned.current = false)}
              onTouchStart={() => (pinned.current = false)}
              className="relative flex-1 min-h-0 overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              <div className="flex flex-col gap-3 py-2">
                {feedMounted &&
                  posts.map((url, i) => (
                    <div key={url} ref={(el) => { items.current[i] = el; }}>
                      <InstagramEmbed url={url} />
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>

        {/* Tab bar */}
        <div className="relative z-20 shrink-0 bg-white border-t border-neutral-100">
          <div className="flex items-center justify-around h-12">
            <Inert><Home /></Inert>
            <Inert><Search /></Inert>
            <Inert><Plus /></Inert>
            <Inert><Reels /></Inert>
            <Inert className="opacity-40"><Avatar size={26} /></Inert>
          </div>
          <div aria-hidden className="flex justify-center pb-2 pt-1">
            <span className="w-32 h-1 rounded-full bg-neutral-900" />
          </div>
        </div>
      </div>
    </div>
  );
}

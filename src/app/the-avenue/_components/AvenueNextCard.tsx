"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { setCursorLabel, setCursorStyled } from "@/components/CustomCursor";

/* The case studies' NextProjectCard (src/components/NextProjectCard.tsx), with
   the same look: rounded white card, lift and tilt, accent border, shadow and
   wash on hover, and the "Take me there" cursor. A click squishes it and sends
   out a ripple and sparks. The difference: it selects the next project in
   place (onChoose) rather than navigating. With href instead it's a plain
   link, used to leave for the main portfolio after the last project. */

type Props = {
  eyebrow: string;
  title: string;
  cursorLabel: string;
  image: { src: string; alt: string; w: number; h: number };
  accent: string;
  onChoose?: () => void;
  href?: string;
};

const SPARKS = [0, 45, 90, 135, 180, 225, 270, 315];

type Burst = { key: number; x: number; y: number; size: number };

export default function AvenueNextCard({ eyebrow, title, cursorLabel, image, accent, onChoose, href }: Props) {
  const [bursts, setBursts] = useState<Burst[]>([]);
  const boxRef = useRef<HTMLAnchorElement & HTMLButtonElement>(null);
  const arrowRef = useRef<HTMLSpanElement>(null);

  function press(e: MouseEvent<HTMLElement>) {
    if (href && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0)) return;
    const box = boxRef.current;
    if (!box) return;
    if (!href) e.preventDefault();
    const rect = box.getBoundingClientRect();
    const fromPointer = e.clientX !== 0 || e.clientY !== 0;
    const x = fromPointer ? e.clientX - rect.left : rect.width / 2;
    const y = fromPointer ? e.clientY - rect.top : rect.height / 2;
    const size = Math.hypot(Math.max(x, rect.width - x), Math.max(y, rect.height - y)) * 2;
    const key = Date.now();
    setBursts((b) => [...b, { key, x, y, size }]);
    for (const [el, cls] of [
      [box, "picker-press"],
      [arrowRef.current, "picker-arrow-next"],
    ] as const) {
      if (!el) continue;
      el.classList.remove(cls);
      void el.offsetWidth;
      el.classList.add(cls);
    }
    window.setTimeout(() => setBursts((b) => b.filter((p) => p.key !== key)), 800);
    if (href) {
      setCursorLabel(null);
      return;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(
      () => {
        setCursorLabel(null);
        onChoose?.();
      },
      reduce ? 0 : 380,
    );
  }

  const inner = (
    <>
      {/* Soft accent wash that fills in from the bottom on hover */}
      <span
        aria-hidden
        className="absolute inset-0 -z-10 bg-gradient-to-t from-[color-mix(in_srgb,var(--accent)_9%,white)] to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
      />
      {bursts.map((b) => (
        <span key={b.key} aria-hidden className="pointer-events-none">
          <span
            className="picker-ripple absolute -z-10 rounded-full bg-[var(--accent)]"
            style={{ left: b.x, top: b.y, width: b.size, height: b.size }}
          />
          {SPARKS.map((a) => (
            <span
              key={a}
              className="picker-spark absolute h-1.5 w-1.5 rounded-full bg-[var(--accent)]"
              style={{ left: b.x, top: b.y, ["--a" as string]: `${a}deg` }}
            />
          ))}
        </span>
      ))}
      <span className="flex flex-1 flex-col justify-between gap-8 min-w-0">
        <span className="text-xs tracking-wide text-[var(--accent)]">{eyebrow}</span>
        <span className="block">
          <span className="block font-serif text-2xl sm:text-[26px] leading-snug text-balance mb-3 text-neutral-900 transition-colors duration-300 group-hover:text-[var(--accent)]">
            {title}
          </span>
          <span className="mt-6 inline-flex items-center gap-2 text-xs text-neutral-900">
            {href ? "Back to the main portfolio" : "Next project"}
            <span ref={arrowRef} aria-hidden className="inline-block transition-transform duration-300 group-hover:translate-x-0.5">
              {href ? "↗" : "→"}
            </span>
          </span>
        </span>
      </span>
      <span className="relative block h-[150px] sm:h-auto sm:w-[160px] shrink-0 transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-[1.04] group-hover:-rotate-2">
        <Image src={image.src} alt={image.alt} fill sizes="160px" className="object-contain" />
      </span>
    </>
  );

  const common = {
    onClick: press,
    onMouseEnter: () =>
      setCursorStyled("Take me there", cursorLabel, [
        { spaceAfter: "-0.14em" },
        { spaceBefore: "0.28em", spaceAfter: "-0.12em" },
        { spaceBefore: "0.45em", spaceAfter: "-0.1em" },
      ]),
    onMouseLeave: () => setCursorLabel(null),
    className:
      "av-next group relative isolate flex w-full flex-col-reverse sm:flex-row items-stretch gap-6 rounded-2xl border border-neutral-200 bg-white p-7 sm:p-8 text-left overflow-hidden transition-[border-color,box-shadow,translate,rotate] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-2 hover:rotate-1 hover:border-[color-mix(in_srgb,var(--accent)_60%,transparent)] hover:shadow-[0_18px_40px_-24px_var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]",
    style: { "--accent": accent } as CSSProperties,
  };

  return href ? (
    <Link ref={boxRef} href={href} {...common}>
      {inner}
    </Link>
  ) : (
    <button ref={boxRef} type="button" {...common}>
      {inner}
    </button>
  );
}

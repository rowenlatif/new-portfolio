"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { setCursorLabel, setCursorStyled } from "@/components/CustomCursor";

// The "next in the collection" card at the end of each case study. It borrows
// the IBM project picker's feel: the card lifts and tints on hover, the custom
// cursor reads "Take me there", and a click squishes it, sends out a ripple and
// sparks in the page's accent colour, then moves on to the next project.

type Props = {
  href: string;
  /** Small caps line above the title, e.g. "SELFSERVE, 2026" */
  eyebrow: string;
  /** Short project name shown in the cursor, e.g. "SELFSERVE" */
  cursorLabel: string;
  title: string;
  meta?: string;
  image: { src: string; alt: string };
  /** Accent of the page the card sits on, as a hex colour */
  accent: string;
};

const SPARKS = [0, 45, 90, 135, 180, 225, 270, 315];

type Burst = { key: number; x: number; y: number; size: number };

export default function NextProjectCard({ href, eyebrow, cursorLabel, title, meta = "Case Study / UX", image, accent }: Props) {
  const router = useRouter();
  const [bursts, setBursts] = useState<Burst[]>([]);
  const boxRef = useRef<HTMLAnchorElement>(null);
  const arrowRef = useRef<HTMLSpanElement>(null);

  function choose(e: MouseEvent<HTMLAnchorElement>) {
    // Let cmd/ctrl/shift/middle clicks open a new tab as usual
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();

    const box = boxRef.current;
    if (!box) return;
    const rect = box.getBoundingClientRect();
    // Keyboard clicks report 0,0; burst from the centre then
    const fromPointer = e.clientX !== 0 || e.clientY !== 0;
    const x = fromPointer ? e.clientX - rect.left : rect.width / 2;
    const y = fromPointer ? e.clientY - rect.top : rect.height / 2;
    const size = Math.hypot(Math.max(x, rect.width - x), Math.max(y, rect.height - y)) * 2;
    const key = Date.now();
    setBursts((b) => [...b, { key, x, y, size }]);
    for (const el of [box, arrowRef.current]) {
      if (!el) continue;
      const cls = el === box ? "picker-press" : "picker-arrow-next";
      el.classList.remove(cls);
      void el.offsetWidth;
      el.classList.add(cls);
    }
    window.setTimeout(() => setBursts((b) => b.filter((p) => p.key !== key)), 800);

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(
      () => {
        // The card unmounts on navigation, so mouseleave never fires
        setCursorLabel(null);
        router.push(href);
      },
      reduce ? 0 : 420,
    );
  }

  return (
    <section className="mb-10 py-10 flex justify-center">
      <Link
        ref={boxRef}
        href={href}
        onClick={choose}
        onMouseEnter={() =>
          setCursorStyled("Take me there", cursorLabel, [
            { spaceAfter: "-0.14em" },
            { spaceBefore: "0.28em", spaceAfter: "-0.12em" },
            { spaceBefore: "0.45em", spaceAfter: "-0.1em" },
          ])
        }
        onMouseLeave={() => setCursorLabel(null)}
        style={{ "--accent": accent } as CSSProperties}
        className="group relative isolate flex w-full max-w-2xl flex-col-reverse sm:flex-row items-stretch gap-6 rounded-2xl border border-neutral-200 bg-white p-7 sm:p-9 overflow-hidden transition-[border-color,box-shadow,translate,rotate] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-2 hover:rotate-1 hover:border-[color-mix(in_srgb,var(--accent)_60%,transparent)] hover:shadow-[0_18px_40px_-24px_var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
      >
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

        <div className="flex flex-1 flex-col justify-between gap-8">
          <p className="text-xs tracking-wide text-[var(--accent)]">
            <span className="text-neutral-400 mr-2">NEXT</span>
            {eyebrow}
          </p>
          <div>
            <h3 className="font-serif text-2xl sm:text-[26px] leading-snug text-balance mb-3 text-neutral-900 transition-colors duration-300 group-hover:text-[var(--accent)]">
              {title}
            </h3>
            <p className="text-xs text-neutral-500">{meta}</p>
            <span className="mt-6 inline-flex items-center gap-2 text-xs text-neutral-900">
              Next project
              <span
                ref={arrowRef}
                aria-hidden
                className="inline-block transition-transform duration-300 group-hover:translate-x-0.5"
              >
                →
              </span>
            </span>
          </div>
        </div>

        <div className="relative h-[180px] sm:h-auto sm:w-[200px] shrink-0 transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-[1.04] group-hover:-rotate-2">
          <Image src={image.src} alt={image.alt} fill sizes="200px" className="object-contain" />
        </div>
      </Link>
    </section>
  );
}

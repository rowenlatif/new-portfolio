"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";

/* The team's reaction to the Playback, with a Bob stamped on either side like
   a seal of approval. Plays once. */

const STAMP_EASE = "cubic-bezier(0.34, 1.56, 0.64, 1)"; // overshoots, so it lands with a thud

/* Flips to true the first time the element is 30% on screen */
function useSeenOnce<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        timer = setTimeout(() => setShown(true), 0);
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(timer);
    };
  }, []);

  return [ref, shown] as const;
}

const STAMP_AT = 300; // ms after the reaction scrolls into view

/* The team's reaction, flanked by a Bob stamp on each side: same size, mirrored
   tilt, landing together */
export function TeamReaction({ children }: { children: ReactNode }) {
  const [ref, shown] = useSeenOnce<HTMLDivElement>();
  return (
    <div ref={ref} className="flex items-center justify-center gap-3 sm:gap-6">
      <Stamp shown={shown} delay={STAMP_AT} from={8} to={-12} />
      <div className="min-w-0 w-full max-w-[460px]">{children}</div>
      <Stamp shown={shown} delay={STAMP_AT} from={-8} to={12} />
    </div>
  );
}

/* Bob drops in from above, and a ring of ink spreads out from where he lands */
function Stamp({ shown, delay, from, to }: { shown: boolean; delay: number; from: number; to: number }) {
  return (
    <div aria-hidden className="relative shrink-0 w-14 sm:w-20 pointer-events-none">
      {shown && (
        <span
          className="stamp-ring absolute inset-[12%] rounded-full border-2 border-[#0f62fe]"
          style={{ animationDelay: `${delay + 200}ms` }}
        />
      )}
      <Image
        src="/images/ibm/bob-sticker.png"
        alt=""
        width={320}
        height={320}
        className="relative w-full h-auto drop-shadow-[0_6px_10px_rgba(0,0,0,0.12)] motion-reduce:!transform-none motion-reduce:!opacity-100 motion-reduce:!transition-none"
        style={{
          opacity: shown ? 1 : 0,
          transform: shown ? `scale(1) rotate(${to}deg)` : `scale(2.4) rotate(${from}deg)`,
          transition: `transform 450ms ${STAMP_EASE} ${delay}ms, opacity 200ms ease-out ${delay}ms`,
        }}
      />
    </div>
  );
}

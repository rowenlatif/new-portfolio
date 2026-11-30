"use client";

import { useEffect, useRef, type CSSProperties } from "react";

/* A looping, muted clip that holds still until hovered, plays from the start
   while the pointer is over it, and returns to its cover frame when it leaves.
   The cover is the first frame by default, or the last with cover="last".
   On touch screens (no hover) it simply autoplays. */
export default function HoverVideo({
  src,
  cover = "first",
  className,
  style,
}: {
  src: string;
  cover?: "first" | "last";
  className?: string;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLVideoElement>(null);

  const showCover = (v: HTMLVideoElement) => {
    // Just shy of the end, so the browser has a frame to paint
    v.currentTime = cover === "last" && Number.isFinite(v.duration) ? Math.max(0, v.duration - 0.05) : 0;
  };

  /* The clip often has its metadata before hydration, so a loadedmetadata
     handler alone would miss it; check now and listen in case it's still coming. */
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const ready = () => {
      if (!window.matchMedia("(hover: hover)").matches) v.play().catch(() => {});
      else if (v.paused) showCover(v);
    };
    if (v.readyState >= 1) ready();
    else v.addEventListener("loadedmetadata", ready, { once: true });
    return () => v.removeEventListener("loadedmetadata", ready);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cover]);

  const play = () => {
    const v = ref.current;
    if (!v) return;
    v.currentTime = 0;
    v.play().catch(() => {});
  };
  const stop = () => {
    const v = ref.current;
    if (!v) return;
    v.pause();
    showCover(v);
  };

  return (
    <video
      ref={ref}
      // #t=0.001 makes Safari paint a frame instead of a blank box
      src={`${src}#t=0.001`}
      loop
      muted
      playsInline
      preload="auto"
      onMouseEnter={play}
      onMouseLeave={stop}
      className={className}
      style={style}
    />
  );
}

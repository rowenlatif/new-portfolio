"use client";

import Image from "next/image";
import { useState } from "react";

/* A GIF that sits still until hovered. The still frame shows by default; on
   hover the GIF mounts over it (so it plays from its first frame each time)
   and unmounts again when the pointer leaves. Fills its positioned parent. */
export default function HoverGif({
  still,
  gif,
  alt,
  className = "",
  priority = false,
}: {
  still: string;
  gif: string;
  alt: string;
  className?: string;
  priority?: boolean;
}) {
  const [playing, setPlaying] = useState(false);

  return (
    <div
      className={`absolute inset-0 ${className}`}
      onMouseEnter={() => setPlaying(true)}
      onMouseLeave={() => setPlaying(false)}
    >
      <Image src={still} alt={alt} fill priority={priority} sizes="100vw" className="object-cover" />
      {playing && <Image src={gif} alt="" aria-hidden fill unoptimized className="object-cover" />}
      {/* Fetch the GIF up front so it starts the moment it's hovered */}
      <link rel="preload" as="image" href={gif} />
    </div>
  );
}

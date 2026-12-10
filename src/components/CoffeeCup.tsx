"use client";

import Image from "next/image";
import { useState } from "react";

// Rowen's coffee, seen from above, after the name. Hover and the cup turns a little on its
// saucer; each click is a sip: the coffee sinks into the cup, so its surface shrinks and more
// porcelain shows, leaving a faint ring at the old line. Once it's finished, a click refills it.

// How much of the coffee's surface is left after each sip (as % of the full disc's radius).
// A full cup starts just past the rim so the overlay is invisible until the first sip.
const LEVELS = [112, 80, 60, 38, 0];

// Where the coffee sits in coffee-cup.png (485 × 454): centre (226, 226), radius ~126px.
const DISC = { left: `${(100 / 485) * 100}%`, top: `${(100 / 454) * 100}%`, width: `${(252 / 485) * 100}%`, height: `${(252 / 454) * 100}%` };

export default function CoffeeCup() {
  const [sips, setSips] = useState(0);
  const empty = sips === LEVELS.length - 1;

  return (
    <button
      type="button"
      onClick={() => setSips((s) => (s === LEVELS.length - 1 ? 0 : s + 1))}
      aria-label={empty ? "Refill the coffee" : "Take a sip of coffee"}
      className="coffee group relative inline-block align-middle ml-[0.1em] -mt-[0.25em] top-[0.14em] h-[1.3em] aspect-[485/454] outline-none focus-visible:ring-2 focus-visible:ring-olive/40 rounded-full"
    >
      <span className="coffee-cup absolute inset-0" style={{ filter: "drop-shadow(0 6px 8px rgba(0,0,0,0.14))" }}>
        <Image src="/images/home/coffee-cup.png" alt="" fill sizes="80px" className="object-contain" priority />
        {/* Porcelain closing in over the coffee as it's drunk: clear inside the remaining surface,
            a thin foam edge, then the cup's inner wall, with a faint ring left at the full line. */}
        <span
          aria-hidden
          className="coffee-level absolute rounded-full"
          style={{
            ...DISC,
            ["--level" as string]: `${LEVELS[sips]}%`,
            ["--ring" as string]: sips ? 0.22 : 0,
          }}
        />
      </span>
    </button>
  );
}

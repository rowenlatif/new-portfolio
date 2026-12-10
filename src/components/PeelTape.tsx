"use client";

import { useEffect, useRef, useState } from "react";

// A strip of sheer tape that appears over a word while you hover it (or tab to it). It loads already lifted at the left end, so the
// start of the word underneath is readable, with the lifted piece folded back over itself as
// a slanted flap. Drag it right to peel it off, drag it left to press it back down; it stays
// wherever you let go. A click (or Enter) peels it all the way off, or sticks it back down.

const REST = 0.34; // how far it's lifted on load: enough to read "Bost"
const FLAP_MAX = 30; // widest the folded-back flap gets, in px
const SLANT = 6; // half the horizontal lean of the fold line, in px
const HOVER_LIFT = 0.03;

// Torn ends: a zigzag down both short edges.
function tornEdges(teeth = 7, depth = 2.5) {
  const left: string[] = [];
  const right: string[] = [];
  for (let i = 0; i <= teeth * 2; i++) {
    const y = (i / (teeth * 2)) * 100;
    const d = i % 2 ? depth : 0;
    left.push(`${d}px ${y}%`);
    right.unshift(`calc(100% - ${d}px) ${y}%`);
  }
  return `polygon(${[...left, ...right].join(", ")})`;
}
const TORN = tornEdges();

// Fine, low-contrast paper fibre: a faint weave rather than stripes.
const TEXTURE =
  "repeating-linear-gradient(90deg, rgba(255,255,255,0.10) 0 1px, transparent 1px 4px), repeating-linear-gradient(0deg, rgba(120,110,90,0.035) 0 1px, transparent 1px 3px)";

export default function PeelTape({ children, label }: { children: React.ReactNode; label: string }) {
  const tapeRef = useRef<HTMLSpanElement>(null);
  const drag = useRef<{ startX: number; startT: number; moved: boolean } | null>(null);
  const [width, setWidth] = useState(0);
  const [t, setT] = useState(REST); // 0 = stuck all the way down, 1 = peeled off
  const [dragging, setDragging] = useState(false);
  const [hover, setHover] = useState(false);

  useEffect(() => {
    const el = tapeRef.current;
    if (!el) return;
    const measure = () => setWidth(el.offsetWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const mostlyOff = t > 0.6;
  // Hovering lifts it a hair further, as a hint that it comes off.
  const shownT = Math.min(1, !dragging && hover && t < 1 ? t + HOVER_LIFT : t);
  // Positions are percentages of the tape, so it renders folded from the first paint;
  // the measured width only tapers the flap when the tape is nearly stuck down.
  const pct = shownT * 100;
  const p = width ? shownT * width : FLAP_MAX * 4;
  // The flap is the lifted length folded back on itself, capped so it reads as a fold.
  const flap = Math.min(FLAP_MAX, p * 0.55);
  const slant = Math.min(SLANT, p / 2);
  // Near the right end the flap tucks in rather than hanging past the tape.
  const flapLeft = `calc(min(${pct}%, 100% - ${flap}px) - ${slant}px)`;

  const settle = (next: number) => setT(next);

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { startX: e.clientX, startT: t, moved: false };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || !width) return;
    const dx = e.clientX - d.startX;
    if (!d.moved && Math.abs(dx) < 4) return;
    d.moved = true;
    setDragging(true);
    setT(Math.min(1, Math.max(0, d.startT + dx / width)));
  };
  const onPointerUp = () => {
    const d = drag.current;
    drag.current = null;
    setDragging(false);
    if (!d) return;
    if (!d.moved) settle(d.startT > 0.6 ? 0 : 1);
    else settle(t);
  };

  const curve = "550ms cubic-bezier(0.22,1,0.36,1)";
  // No easing while dragging: it follows the pointer.
  const ease = dragging ? "none" : `clip-path ${curve}, left ${curve}, width ${curve}, opacity 300ms ease`;

  return (
    <span className="group/tape relative inline-block">
      {children}
      <span
        ref={tapeRef}
        role="button"
        tabIndex={0}
        aria-pressed={mostlyOff}
        aria-label={mostlyOff ? `Stick the "${label}" tape back down` : `Peel off the "${label}" tape`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            settle(mostlyOff ? 0 : 1);
          }
        }}
        className="absolute -left-[0.2em] -right-[0.2em] top-[0.16em] bottom-[0.02em] select-none touch-none outline-none rounded-sm opacity-0 scale-[0.97] transition-[opacity,scale] duration-300 ease-out group-hover/tape:opacity-100 group-hover/tape:scale-100 focus-visible:opacity-100 focus-visible:scale-100"
        style={{ transform: "rotate(-2deg)" }}
      >
        {/* The tape still stuck down: everything right of the slanted fold line */}
        <span
          aria-hidden
          className="absolute inset-0"
          style={{
            filter: "drop-shadow(0 1px 1.5px rgba(0,0,0,0.08)) drop-shadow(0 4px 8px rgba(0,0,0,0.05))",
          }}
        >
          <span
            className="absolute inset-0"
            style={{
              clipPath: `polygon(calc(${pct}% + ${slant}px) -4px, calc(100% + 4px) -4px, calc(100% + 4px) calc(100% + 4px), calc(${pct}% - ${slant}px) calc(100% + 4px))`,
              transition: ease,
            }}
          >
            <span
              className="absolute inset-0 flex items-center justify-end pr-[0.3em] backdrop-blur-[2px]"
              style={{
                clipPath: TORN,
                background: `${TEXTURE}, linear-gradient(180deg, rgba(250,248,243,0.88), rgba(245,242,235,0.84))`,
                boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.5)",
              }}
            >
              <span className="font-sans text-[0.34em] leading-none tracking-wide text-neutral-600 whitespace-nowrap">
                {label}
              </span>
            </span>
          </span>
        </span>
        {/* The lifted end, folded back over the tape: a parallelogram leaning with the fold line */}
        <span
          aria-hidden
          className="absolute inset-y-0"
          style={{
            left: flapLeft,
            width: `${flap + slant * 2}px`,
            opacity: pct > 1 ? 1 : 0,
            transition: ease,
            filter: "drop-shadow(1px 1px 1px rgba(0,0,0,0.12)) drop-shadow(3px 3px 4px rgba(0,0,0,0.14))",
          }}
        >
          <span
            className="absolute inset-0"
            style={{
              // Leans with the fold line; the free edge kicks out a little further at the top.
              clipPath: `polygon(${slant * 2}px 0, 100% 0, ${flap * 0.78}px 100%, 0 100%)`,
              background: `${TEXTURE}, linear-gradient(90deg, rgba(212,207,194,0.98) 0%, rgba(240,237,229,0.98) 30%, rgba(252,251,247,0.99) 70%, #ffffff 100%)`,
            }}
          />
        </span>
      </span>
    </span>
  );
}

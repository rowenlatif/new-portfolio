"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { setCursorLabel, setCursorStyled } from "@/components/CustomCursor";
import ScrollStory, { type StoryStep } from "@/components/ScrollStory";
import { BandMark } from "@/components/IbmAgentIdentity";

// How the agent identity came together, told on one canvas: a loose moodboard
// sorts itself onto a scale from anthropomorphic to fluid, both ends get
// explored, the bands assemble, and the mark settles into the product.

type Kind = "face" | "robot" | "blob" | "orb" | "dots" | "waves" | "particles";

// scatter: loose moodboard spot (percent of the stage, plus a tilt).
// spec: where it sits from anthropomorphic (0) to fluid (1).
const TILES: { kind: Kind; scatter: { x: number; y: number; r: number }; spec: number }[] = [
  { kind: "face", scatter: { x: 6, y: 10, r: -7 }, spec: 0 },
  { kind: "robot", scatter: { x: 58, y: 4, r: 5 }, spec: 1 },
  { kind: "blob", scatter: { x: 32, y: 40, r: -3 }, spec: 2 },
  { kind: "orb", scatter: { x: 76, y: 36, r: 8 }, spec: 3 },
  { kind: "dots", scatter: { x: 4, y: 60, r: 4 }, spec: 4 },
  { kind: "waves", scatter: { x: 34, y: 6, r: -9 }, spec: 5 },
  { kind: "particles", scatter: { x: 56, y: 64, r: -4 }, spec: 6 },
];

const steps: StoryStep[] = [
  {
    title: "Researching how AI shows up",
    body: "I started by studying how products like Muse and Dots give AI a presence, and collected everything into a moodboard. Try moving the pieces around.",
  },
  {
    title: "Finding the scale",
    body: "Sorting the moodboard, I noticed a pattern emerge: every reference sat somewhere on a scale from anthropomorphic to fluid, so I rebuilt the board around it.",
  },
  {
    title: "Iterating on both ends",
    body: "I explored both directions. A face is friendly, but it promises more understanding than the AI has, and one character can't show several agents at once. A fluid form can.",
  },
  {
    title: "Building blocks of intelligence",
    body: "The concept: eight bands of IBM Blue, borrowed from the logo's rhythm, that split apart as agents take on work and rejoin when their findings come together.",
  },
  {
    title: "Giving the agents a home",
    body: "Then the interactions. The agents' task home lives where the logo sits, so you can glance up to see what they're working on, and open it to follow each one.",
  },
];

function TileArt({ kind }: { kind: Kind }) {
  switch (kind) {
    case "face":
      return (
        <svg viewBox="0 0 40 40" className="h-full w-full">
          <circle cx="20" cy="20" r="15" fill="#d0e2ff" />
          <circle cx="15" cy="17" r="2" fill="#161616" />
          <circle cx="25" cy="17" r="2" fill="#161616" />
          <path d="M14 24q6 5 12 0" stroke="#161616" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        </svg>
      );
    case "robot":
      return (
        <svg viewBox="0 0 40 40" className="h-full w-full">
          <line x1="20" y1="6" x2="20" y2="11" stroke="#4589ff" strokeWidth="2" />
          <circle cx="20" cy="5" r="2" fill="#4589ff" />
          <rect x="8" y="11" width="24" height="20" rx="5" fill="#a6c8ff" />
          <rect x="13" y="17" width="4" height="4" rx="1" fill="#161616" />
          <rect x="23" y="17" width="4" height="4" rx="1" fill="#161616" />
        </svg>
      );
    case "blob":
      return (
        <svg viewBox="0 0 40 40" className="h-full w-full">
          <path d="M8 22c0-9 6-14 13-14s12 6 11 14-6 11-13 11S8 30 8 22z" fill="#78a9ff" />
          <circle cx="17" cy="20" r="1.6" fill="white" />
          <circle cx="24" cy="20" r="1.6" fill="white" />
        </svg>
      );
    case "orb":
      return (
        <div className="h-full w-full rounded-full bg-[radial-gradient(circle_at_35%_30%,#d0e2ff,#4589ff_45%,#0043ce)]" />
      );
    case "dots":
      return (
        <div className="grid h-full w-full grid-cols-3 place-items-center p-1">
          {[3, 6, 4, 7, 9, 6, 4, 6, 3].map((s, i) => (
            <span key={i} style={{ width: s, height: s }} className="rounded-full bg-[#0f62fe]" />
          ))}
        </div>
      );
    case "waves":
      return (
        <svg viewBox="0 0 40 40" className="h-full w-full" fill="none" strokeLinecap="round">
          {[13, 20, 27].map((y, i) => (
            <path key={y} d={`M5 ${y}q7.5-${5 - i} 15 0t15 0`} stroke={["#a6c8ff", "#4589ff", "#0f62fe"][i]} strokeWidth="2.2" />
          ))}
        </svg>
      );
    case "particles":
      return (
        <svg viewBox="0 0 40 40" className="h-full w-full">
          {[
            [10, 12, 1.5], [18, 8, 1], [27, 13, 2], [33, 21, 1.2], [14, 22, 2.2], [22, 19, 1.4],
            [8, 29, 1], [20, 30, 1.8], [29, 31, 1.2], [25, 24, 1], [16, 15, 0.9],
          ].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} fill="#0f62fe" opacity={0.4 + (i % 3) * 0.2} />
          ))}
        </svg>
      );
  }
}

// Where each band flies in from when the form assembles
const ASSEMBLE = [
  { dx: -60, dy: -40, r: -20 },
  { dx: 70, dy: -30, r: 15 },
  { dx: -80, dy: 10, r: 25 },
  { dx: 50, dy: 0, r: -12 },
  { dx: -40, dy: 30, r: 10 },
  { dx: 80, dy: 20, r: -25 },
  { dx: -60, dy: 50, r: -8 },
  { dx: 40, dy: 60, r: 18 },
];
const WIDTHS = [0.52, 0.8, 0.94, 1, 1, 0.94, 0.8, 0.52];

const AGENT_TASKS = [
  { label: "Checking the pump's sensor readings", status: "working" },
  { label: "Pulling its work order history", status: "working" },
  { label: "Drafting a summary", status: "done" },
] as const;

type Spot = { x: number; y: number };

// Tiles are 20% of the board's width while loose; the board is 5:4, so that's
// 25% of its height. These keep a dragged tile, tilt included, on the board.
const MAX_X = 78;
const MAX_Y = 72;

function Stage({
  active,
  moved,
  onMove,
}: {
  active: number;
  /** Where visitors have dragged tiles on the loose moodboard */
  moved: Record<string, Spot>;
  onMove: (kind: Kind, spot: Spot) => void;
}) {
  const sorted = active >= 1 && active <= 2;
  const tilesVisible = active <= 2;
  // Only the loose moodboard (step 01) can be rearranged
  const draggable = active === 0;

  // The "Drag me" cursor label is only ours while it shows over a tile. Scrolling on
  // to the next step moves the tiles out from under the pointer without a mouseleave,
  // so clear it whenever dragging is switched off, and when the stage goes away.
  const labelShown = useRef(false);
  const showLabel = () => {
    labelShown.current = true;
    setCursorStyled("Drag me", "MOODBOARD");
  };
  const hideLabel = () => {
    if (!labelShown.current) return;
    labelShown.current = false;
    setCursorLabel(null);
  };
  useEffect(() => {
    if (!draggable) hideLabel();
  }, [draggable]);
  useEffect(() => hideLabel, []);
  const drag = useRef<{ kind: Kind; from: Spot; startX: number; startY: number; w: number; h: number } | null>(null);
  const [dragging, setDragging] = useState<Kind | null>(null);
  const [top, setTop] = useState<Kind | null>(null);

  function startDrag(e: PointerEvent<HTMLDivElement>, kind: Kind, from: Spot) {
    const board = e.currentTarget.parentElement?.getBoundingClientRect();
    if (!board) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { kind, from, startX: e.clientX, startY: e.clientY, w: board.width, h: board.height };
    setDragging(kind);
    setTop(kind);
  }

  function moveDrag(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d) return;
    const x = d.from.x + ((e.clientX - d.startX) / d.w) * 100;
    const y = d.from.y + ((e.clientY - d.startY) / d.h) * 100;
    onMove(d.kind, { x: Math.min(MAX_X, Math.max(0, x)), y: Math.min(MAX_Y, Math.max(0, y)) });
  }

  function endDrag() {
    drag.current = null;
    setDragging(null);
  }

  return (
    <div className="relative aspect-[5/4] w-full overflow-hidden rounded-xl border border-neutral-200 bg-[#f7f8fa]">
      {/* Moodboard tiles: loose at first, then sorted onto the scale */}
      {TILES.map((t, i) => {
        const end = t.spec === 0 || t.spec === 6;
        const loose = moved[t.kind] ?? { x: t.scatter.x, y: t.scatter.y };
        const x = sorted ? 3 + t.spec * 13.4 : loose.x;
        const y = sorted ? (active === 2 ? (end ? 28 : 40) : 34) : loose.y;
        const style: CSSProperties = {
          left: `${x}%`,
          top: `${y}%`,
          transform: `rotate(${sorted ? 0 : t.scatter.r}deg) scale(${active === 2 && end ? 1.25 : 1})`,
          transitionDelay: `${i * 40}ms`,
          zIndex: top === t.kind ? 10 : undefined,
        };
        return (
          <div
            key={t.kind}
            style={style}
            onPointerDown={draggable ? (e) => startDrag(e, t.kind, loose) : undefined}
            onPointerMove={draggable ? moveDrag : undefined}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onMouseEnter={draggable ? showLabel : undefined}
            onMouseLeave={hideLabel}
            className={`absolute rounded-xl bg-white p-2 select-none ${
              draggable ? "touch-none" : ""
            } ${
              dragging === t.kind
                ? "shadow-[0_16px_30px_-10px_rgba(15,98,254,0.45)] transition-none"
                : "shadow-[0_6px_16px_-8px_rgba(0,0,0,0.25)] transition-all duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
            } ${
              sorted ? "w-[12%]" : "w-[20%]"
            } aspect-square ${tilesVisible ? "" : "opacity-0 scale-75"} ${
              active === 2 ? (end ? "ring-2 ring-[#0f62fe]" : "opacity-30") : ""
            }`}
          >
            <TileArt kind={t.kind} />
          </div>
        );
      })}

      {/* The scale */}
      <div
        className={`absolute inset-x-[4%] top-[58%] transition-opacity duration-500 ${sorted ? "opacity-100 delay-300" : "opacity-0"}`}
      >
        <div className="h-px bg-gradient-to-r from-[#a6c8ff] via-[#4589ff] to-[#0f62fe]" />
        <div className="mt-2 flex justify-between text-xs tracking-wide text-neutral-500">
          <span>ANTHROPOMORPHIC</span>
          <span>FLUID</span>
        </div>
        <div className={`mt-6 flex justify-between text-xs transition-opacity duration-500 ${active === 2 ? "opacity-100" : "opacity-0"}`}>
          <span className="rounded-full bg-white px-2.5 py-1 text-neutral-500 shadow-sm">Iterations A</span>
          <span className="rounded-full bg-[#0f62fe] px-2.5 py-1 text-white shadow-sm">Iterations B · chosen</span>
        </div>
      </div>

      {/* Building blocks: the bands fly in and stack into the form, then keep
          drifting gently with a highlight sweeping across. The box keeps the
          mark's real proportions (band 7.5% of its width, gap 5%). */}
      {active === 3 && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="flex aspect-[1/0.95] w-[38%] max-w-[220px] flex-col items-center justify-between">
            {WIDTHS.map((w, i) => (
              <span
                key={i}
                style={
                  {
                    width: `${w * 100}%`,
                    height: "7.9%",
                    "--dx": `${ASSEMBLE[i].dx}px`,
                    "--dy": `${ASSEMBLE[i].dy}px`,
                    "--r": `${ASSEMBLE[i].r}deg`,
                    animationDelay: `${i * 70}ms`,
                  } as CSSProperties
                }
                className="band-assemble block"
              >
                <span
                  className="band-anim relative block h-full w-full overflow-hidden rounded-full"
                  style={
                    {
                      backgroundImage: "linear-gradient(90deg, #a6c8ff 0%, #4589ff 40%, #0f62fe 75%, #0043ce 100%)",
                      "--drift": "6px",
                      animation: `band-drift ${2.4 + (i % 3) * 0.5}s ease-in-out ${1 + i * 0.08}s infinite alternate`,
                    } as CSSProperties
                  }
                >
                  <span className="band-shine" style={{ animationDelay: `${1.2 + i * 0.09}s` }} />
                </span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* In the product: the mark takes the logo's place and holds the agents' tasks */}
      <div
        className={`absolute inset-0 transition-opacity duration-500 ${active === 4 ? "opacity-100" : "pointer-events-none opacity-0"}`}
      >
        <div className="flex h-10 items-center gap-3 bg-[#161616] px-4">
          <span className="grid h-7 w-7 place-items-center rounded-md bg-white/10 ring-1 ring-[#4589ff]">
            {active === 4 && <BandMark size={18} state="processing" />}
          </span>
          <span aria-hidden className="block h-1.5 w-16 rounded-full bg-white/35" />
          <span className="ml-auto flex gap-2">
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-2 w-2 rounded-full bg-white/25" />
            ))}
          </span>
        </div>
        {/* Little pointer from the mark down to its task tray */}
        <div className="ml-[22px] h-3 w-px bg-[#4589ff]" />
        <div className="ml-3 w-[78%] rounded-lg border border-neutral-200 bg-white p-3 shadow-[0_18px_40px_-24px_rgba(15,98,254,0.45)]">
          <p className="mb-2 text-xs tracking-wide text-neutral-500">AGENTS AT WORK</p>
          <ul className="space-y-2">
            {AGENT_TASKS.map((t) => (
              <li key={t.label} className="flex items-center gap-2 text-xs text-neutral-700">
                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${t.status === "done" ? "bg-[#24a148]" : "bg-[#0f62fe] animate-pulse"}`}
                />
                {t.label}
              </li>
            ))}
          </ul>
        </div>
        <div className="absolute bottom-[8%] right-[6%] w-[44%] space-y-2 opacity-60">
          <span className="block h-2 rounded-full bg-neutral-200" />
          <span className="block h-2 w-4/5 rounded-full bg-neutral-200" />
          <span className="block h-2 w-3/5 rounded-full bg-neutral-200" />
        </div>
      </div>

    </div>
  );
}

/** One step of the process canvas on its own, e.g. as a still figure elsewhere. */
export function IbmAgentStage({ step }: { step: number }) {
  const [moved, setMoved] = useState<Record<string, Spot>>({});
  return <Stage active={step} moved={moved} onMove={(kind, spot) => setMoved((m) => ({ ...m, [kind]: spot }))} />;
}

export default function IbmAgentProcess() {
  const [moved, setMoved] = useState<Record<string, Spot>>({});
  return (
    <ScrollStory
      steps={steps}
      stage={(i) => <Stage active={i} moved={moved} onMove={(kind, spot) => setMoved((m) => ({ ...m, [kind]: spot }))} />}
    />
  );
}

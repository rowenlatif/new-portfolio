"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type Ref } from "react";

/* The full-screen welcome: "WELCOME, THE AVENUE TEAM, TO MY PORTFOLIO."

   Three beats, each held long enough to read:
     1. WELCOME, fills the page, then folds up to the top.
     2. THE AVENUE TEAM, opens underneath in one move, and holds.
     3. TO MY PORTFOLIO. arrives the same way and the whole poster holds.
   Then the rows lift off the top of the screen, one after another, onto the
   portfolio underneath.

   The screen is a grid of rows split into blocks, divided by hairline rules. A
   keyframe gives each row's share of the height and each block's share of its
   row, so the blocks always tile the page: as one grows, its neighbours give
   way. Capitals are SVG words stretched to fill their block (the letters squash
   and stretch with it) with the font's width axis following the block's shape;
   the small connecting words are set in the site's serif at their natural
   proportions, like a magazine cover line.

   Plays once per browser session; click or press any key to skip to the end;
   add ?intro to the URL to see it again. */

const SESSION_KEY = "avenue-intro";
const PORTRAIT_QUERY = "(max-aspect-ratio: 4/5)";
const EXIT_START = 3.45; // seconds: the finished poster holds from 2.65 until here
const LIFT = 0.7; // how long each row takes to leave
const LIFT_STAGGER = 0.22; // spread of departures, first row to last

/* ---------- easing ---------- */

function bezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sy = (t: number) => ((ay * t + by) * t + cy) * t;
  const dx = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const err = sx(t) - x;
      const d = dx(t);
      if (Math.abs(err) < 1e-5 || Math.abs(d) < 1e-6) break;
      t -= err / d;
    }
    return sy(Math.min(1, Math.max(0, t)));
  };
}

// Every move uses the same curve: quick to start, long even settle
const MOVE = bezier(0.65, 0, 0.15, 1);
const HOLD = () => 0;
const LIFT_EASE = bezier(0.7, 0, 0.2, 1);

/* ---------- type fitting ---------- */

type Face = "display" | "serif";
const FONT: Record<Face, { css: string; weight: number }> = {
  display: { css: "var(--font-avenue)", weight: 800 },
  serif: { css: "var(--font-serif)", weight: 400 },
};

let ctx: CanvasRenderingContext2D | null = null;

/** Measures a word's ink box and fits the SVG's viewBox to it; returns the word's aspect. */
function fitSvgWord(svg: SVGSVGElement, text: string, weight: number) {
  const textEl = svg.querySelector("text");
  ctx ??= document.createElement("canvas").getContext("2d");
  if (!textEl || !ctx) return null;
  ctx.font = `${weight} 100px ${getComputedStyle(textEl).fontFamily}`;
  const m = ctx.measureText(text);
  const left = m.actualBoundingBoxLeft;
  const width = left + m.actualBoundingBoxRight;
  const height = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  if (!(width > 0 && height > 0)) return null;
  svg.setAttribute("viewBox", `${-left} ${-m.actualBoundingBoxAscent} ${width} ${height}`);
  textEl.setAttribute("textLength", String(m.width));
  return width / height;
}

/** Width-axis value (50–150) that brings a word's shape closest to its block. */
function wdthFor(boxAspect: number, naturalAspect: number) {
  // Roughly: glyphs keep ~30% of their width at any wdth, the rest scales with it
  const w = ((boxAspect / naturalAspect - 0.3) / 0.7) * 100;
  return Math.round(Math.min(150, Math.max(50, w)) / 2) * 2;
}

/* ---------- choreography ---------- */

type BlockDef = { text: string; face: Face; inverse?: boolean };

const BLOCKS: Record<string, BlockDef> = {
  welcome: { text: "WELCOME,", face: "display" },
  wel: { text: "WEL", face: "display" },
  come: { text: "COME,", face: "display" },
  the: { text: "the", face: "serif" },
  avenue: { text: "AVENUE", face: "display", inverse: true },
  team: { text: "TEAM,", face: "display" },
  tomy: { text: "to my", face: "serif" },
  portfolio: { text: "PORTFOLIO.", face: "display" },
};

type Key = { t: number; rows: number[]; cols?: Record<number, number[]>; ease?: (x: number) => number };
type ResolvedKey = Key & { cols: Record<number, number[]> };
type Choreo = { rows: string[][]; keys: ResolvedKey[] };

/** Fills in each keyframe's columns from the one before, so keys only list what changes. */
function choreo(rows: string[][], keys: Key[]): Choreo {
  let cols: Record<number, number[]> = {};
  return {
    rows,
    keys: keys.map((k) => {
      cols = { ...cols, ...k.cols };
      return { ...k, cols };
    }),
  };
}

const LANDSCAPE = choreo(
  [["welcome"], ["the", "avenue", "team"], ["tomy", "portfolio"]],
  [
    { t: 0, rows: [1, 0, 0], cols: { 0: [1], 1: [0.13, 0.56, 0.31], 2: [0.4, 0.6] } },
    { t: 0.7, rows: [1, 0, 0], ease: HOLD },
    { t: 1.4, rows: [0.44, 0.56, 0] },
    { t: 1.95, rows: [0.44, 0.56, 0], ease: HOLD },
    // PORTFOLIO opens out across the full width as its row rises
    { t: 2.65, rows: [0.3, 0.33, 0.37], cols: { 2: [0.15, 0.85] } },
    { t: EXIT_START, rows: [0.3, 0.33, 0.37], ease: HOLD },
  ],
);

const PORTRAIT = choreo(
  [["wel"], ["come"], ["the", "avenue"], ["team"], ["tomy"], ["portfolio"]],
  [
    { t: 0, rows: [0.5, 0.5, 0, 0, 0, 0], cols: { 0: [1], 1: [1], 2: [0.24, 0.76], 3: [1], 4: [1], 5: [1] } },
    { t: 0.7, rows: [0.5, 0.5, 0, 0, 0, 0], ease: HOLD },
    { t: 1.4, rows: [0.22, 0.22, 0.29, 0.27, 0, 0] },
    { t: 1.95, rows: [0.22, 0.22, 0.29, 0.27, 0, 0], ease: HOLD },
    { t: 2.65, rows: [0.13, 0.13, 0.18, 0.16, 0.08, 0.32] },
    { t: EXIT_START, rows: [0.13, 0.13, 0.18, 0.16, 0.08, 0.32], ease: HOLD },
  ],
);

type Rect = { x: number; y: number; w: number; h: number; row: number };

const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const normalize = (xs: number[]) => {
  const sum = xs.reduce((s, x) => s + x, 0) || 1;
  return xs.map((x) => x / sum);
};

/** Every block's rectangle at time t, as fractions of the screen. */
function frameAt(ch: Choreo, t: number): Map<string, Rect> {
  const { keys } = ch;
  let i = 0;
  while (i < keys.length - 2 && t >= keys[i + 1].t) i++;
  const a = keys[i];
  const b = keys[i + 1];
  const span = b.t - a.t;
  const raw = span > 0 ? Math.min(1, Math.max(0, (t - a.t) / span)) : 1;
  const p = b.ease === HOLD ? 0 : (b.ease ?? MOVE)(raw);
  const rows = normalize(a.rows.map((r, k) => lerp(r, b.rows[k], p)));
  const out = new Map<string, Rect>();
  let y = 0;
  ch.rows.forEach((ids, r) => {
    const cols = normalize(ids.map((_, j) => lerp(a.cols[r][j], b.cols[r][j], p)));
    let x = 0;
    ids.forEach((id, j) => {
      out.set(id, { x, y, w: cols[j], h: rows[r], row: r });
      x += cols[j];
    });
    y += rows[r];
  });
  return out;
}

/* ---------- rendering ---------- */

const RULE = 1; // px between blocks

function blockStyle(r: Rect): CSSProperties {
  const hidden = r.w < 0.002 || r.h < 0.002;
  return {
    left: `calc(${r.x * 100}% + ${RULE / 2}px)`,
    top: `calc(${r.y * 100}% + ${RULE / 2}px)`,
    width: `calc(${r.w * 100}% - ${RULE}px)`,
    height: `calc(${r.h * 100}% - ${RULE}px)`,
    visibility: hidden ? "hidden" : undefined,
  };
}

function Word({ def }: { def: BlockDef }) {
  // Rough metrics for the server render; measured ones replace them once the font is in
  const width = def.text.length * (def.face === "serif" ? 45 : 62);
  const descent = /[,.]/.test(def.text) ? 14 : 0;
  return (
    <svg
      className={`av-word av-word-${def.face}`}
      viewBox={`0 -72 ${width} ${72 + descent}`}
      // Capitals stretch to fill; the serif keeps its proportions, sitting bottom left
      preserveAspectRatio={def.face === "serif" ? "xMinYMax meet" : "none"}
      aria-hidden
    >
      <text x="0" y="0" textLength={width} lengthAdjust="spacingAndGlyphs">
        {def.text}
      </text>
    </svg>
  );
}

function Stage({ ch, className, stageRef }: { ch: Choreo; className: string; stageRef: Ref<HTMLDivElement> }) {
  const first = frameAt(ch, 0);
  return (
    <div ref={stageRef} className={`av-stage ${className}`}>
      {ch.rows.flat().map((id) => {
        const def = BLOCKS[id];
        return (
          <div
            key={id}
            data-b={id}
            className={`av-b ${def.inverse ? "av-b-ink" : "av-b-paper"} av-b-${def.face}`}
            style={blockStyle(first.get(id)!)}
          >
            <Word def={def} />
          </div>
        );
      })}
    </div>
  );
}

/* ---------- play-once decision ---------- */

// Decided once per page load. "playing" survives React's dev double-mount; once the
// intro finishes it flips to "skip", so coming back later in the session doesn't replay it.
let decision: "playing" | "skip" | null = null;

function decide(): "playing" | "skip" {
  if (decision) return decision;
  const forced = /[?&]intro\b/.test(window.location.search);
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let seen = false;
  try {
    seen = window.sessionStorage.getItem(SESSION_KEY) === "1";
    window.sessionStorage.setItem(SESSION_KEY, "1");
  } catch {}
  decision = !reduce && (forced || !seen) ? "playing" : "skip";
  return decision;
}

// Runs as the HTML is parsed, before React loads: hides the overlay straight away
// for anyone who has already seen it this session or prefers reduced motion.
const GATE_SCRIPT = `(function(){try{var g=document.getElementById("av-intro-gate");if(!g||/[?&]intro\\b/.test(location.search))return;if(sessionStorage.getItem("${SESSION_KEY}")==="1"||matchMedia("(prefers-reduced-motion: reduce)").matches)g.setAttribute("data-skip","")}catch(e){}})();`;

type Mode = "both" | "land" | "port" | "off";

export default function KineticIntro({ onDone }: { onDone: () => void }) {
  // "both" on the server: CSS shows whichever stage suits the screen until JS takes over
  const [mode, setMode] = useState<Mode>("both");
  const landRef = useRef<HTMLDivElement>(null);
  const portRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const skipRef = useRef<() => void>(() => {});
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);

  // Before paint, so a returning visitor never sees a frame of it. Session storage and
  // the screen's shape only exist in the browser, hence setting state here.
  /* eslint-disable react-hooks/set-state-in-effect */
  useLayoutEffect(() => {
    if (decide() === "skip") {
      setMode("off");
      onDoneRef.current();
      return;
    }
    setMode(window.matchMedia(PORTRAIT_QUERY).matches ? "port" : "land");
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (mode !== "land" && mode !== "port") return;
    const stage = (mode === "land" ? landRef : portRef).current;
    const root = rootRef.current;
    if (!stage || !root) return;
    const ch = mode === "land" ? LANDSCAPE : PORTRAIT;
    const ids = ch.rows.flat();
    const rowCount = ch.rows.length;
    const els = new Map(ids.map((id) => [id, stage.querySelector<HTMLElement>(`[data-b="${id}"]`)!]));
    const end = EXIT_START + LIFT + LIFT_STAGGER;

    // Ink-box aspect of each capital word at the font's normal width, for the width-axis fit
    const natural = new Map<string, number>();
    const lastWdth = new Map<string, number>();
    const measure = () => {
      for (const id of ids) {
        const def = BLOCKS[id];
        const svg = els.get(id)?.querySelector("svg");
        if (!svg) continue;
        const aspect = fitSvgWord(svg, def.text, FONT[def.face].weight);
        if (aspect && def.face === "display") natural.set(id, aspect);
      }
    };
    measure();
    document.fonts?.ready.then(measure).catch(() => {});

    let start = performance.now();
    let raf = 0;
    let lifting = false;

    const place = (rects: Map<string, Rect>, W: number, H: number) => {
      const pad = Math.max(4, Math.min(W, H) * 0.012);
      for (const id of ids) {
        const r = rects.get(id)!;
        const el = els.get(id)!;
        const w = r.w * W - RULE;
        const h = r.h * H - RULE;
        el.style.left = `${r.x * W + RULE / 2}px`;
        el.style.top = `${r.y * H + RULE / 2}px`;
        el.style.width = `${Math.max(0, w)}px`;
        el.style.height = `${Math.max(0, h)}px`;
        el.style.visibility = w < 1 || h < 1 ? "hidden" : "visible";
        const nat = natural.get(id);
        if (nat && w > 2 * pad && h > 2 * pad) {
          const wdth = wdthFor((w - 2 * pad) / (h - 2 * pad), nat);
          if (lastWdth.get(id) !== wdth) {
            lastWdth.set(id, wdth);
            el.style.setProperty("--wdth", String(wdth));
          }
        }
      }
    };

    const tick = (now: number) => {
      const t = (now - start) / 1000;
      const W = window.innerWidth;
      const H = window.innerHeight;
      if (t < EXIT_START) {
        place(frameAt(ch, t), W, H);
      } else {
        // The poster lifts away row by row, top first, onto the page underneath
        if (!lifting) {
          lifting = true;
          place(frameAt(ch, EXIT_START), W, H);
          root.classList.add("is-exiting");
        }
        const rects = frameAt(ch, EXIT_START);
        for (const id of ids) {
          const r = rects.get(id)!;
          const delay = rowCount > 1 ? (r.row / (rowCount - 1)) * LIFT_STAGGER : 0;
          const p = LIFT_EASE(Math.min(1, Math.max(0, (t - EXIT_START - delay) / LIFT)));
          const travel = (r.y + r.h) * H + 2;
          els.get(id)!.style.transform = `translate3d(0, ${-travel * p}px, 0)`;
        }
      }
      if (t >= end) {
        decision = "skip";
        setMode("off");
        onDoneRef.current();
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    // Any click or key jumps straight to the exit
    skipRef.current = () => {
      const now = performance.now();
      if ((now - start) / 1000 < EXIT_START) start = now - EXIT_START * 1000;
    };
    const onKey = () => skipRef.current();
    window.addEventListener("keydown", onKey);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKey);
    };
  }, [mode]);

  return (
    <>
      <div id="av-intro-gate" suppressHydrationWarning>
        {mode !== "off" && (
          <div ref={rootRef} className="av-intro" aria-hidden onPointerDown={() => skipRef.current()}>
            {(mode === "both" || mode === "land") && <Stage stageRef={landRef} ch={LANDSCAPE} className="av-stage-land" />}
            {(mode === "both" || mode === "port") && <Stage stageRef={portRef} ch={PORTRAIT} className="av-stage-port" />}
          </div>
        )}
      </div>
      <script dangerouslySetInnerHTML={{ __html: GATE_SCRIPT }} />
    </>
  );
}

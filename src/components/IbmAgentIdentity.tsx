"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

// A small, original recreation of the agent identity motion study: eight
// bands of IBM Blue that breathe, ripple, split into agent clusters and come
// back together. Built for the portfolio, not the IBM prototype itself.

type State = "idle" | "listening" | "processing" | "delegating" | "synthesizing" | "complete";

const STATES: { id: State; label: string; desc: string }[] = [
  { id: "idle", label: "Idle", desc: "Slow breathing signals presence." },
  { id: "listening", label: "Receiving input", desc: "A wave acknowledges the request." },
  { id: "processing", label: "Processing", desc: "Bands drift independently while the form holds." },
  { id: "delegating", label: "Delegation", desc: "The form splits into three agents, each with its own rhythm." },
  { id: "synthesizing", label: "Synthesis", desc: "The agents converge back into one." },
  { id: "complete", label: "Completion", desc: "A small lift: the result is ready." },
];

// Hold time for each state when the full sequence plays
const SEQUENCE_MS: Record<State, number> = {
  idle: 1400,
  listening: 1500,
  processing: 2000,
  delegating: 3200,
  synthesizing: 1800,
  complete: 1600,
};

// Sphere profile of the eight bands, as a share of the full width
const WIDTHS = [0.52, 0.8, 0.94, 1, 1, 0.94, 0.8, 0.52];
const DRIFT_S = [1.3, 1.7, 1.1, 1.9, 1.5, 1.2, 1.8, 1.4];
// Bands 0–2, 3–4 and 5–7 become the three agents
const GROUP = [0, 0, 0, 1, 1, 2, 2, 2];
// Where each cluster travels while delegating, in units of the entity's size
const CLUSTER_OFFSET = [
  { x: -0.7, y: 0.26 },
  { x: 0, y: -0.04 },
  { x: 0.7, y: -0.32 },
];

const BAND_GRADIENT = "linear-gradient(90deg, #a6c8ff 0%, #4589ff 40%, #0f62fe 75%, #0043ce 100%)";

function bandAnimation(state: State, i: number): CSSProperties {
  switch (state) {
    case "listening":
      return { animation: `band-wave 1.1s ease-in-out ${i * 0.07}s infinite` };
    case "processing":
      return { animation: `band-drift ${DRIFT_S[i]}s ease-in-out ${i * 0.05}s infinite alternate` };
    case "delegating":
      return { animation: `band-float ${[1.4, 1.9, 1.15][GROUP[i]]}s ease-in-out ${GROUP[i] * 0.2}s infinite alternate` };
    case "synthesizing":
      return { animation: `band-breathe 1.6s ease-in-out ${i * 0.08}s infinite` };
    default:
      return { animation: `band-breathe 3.2s ease-in-out ${i * 0.15}s infinite` };
  }
}

/** The identity at any size; `size` is the width of the full form in px. */
export function BandMark({ size, state = "idle", still = false }: { size: number; state?: State; still?: boolean }) {
  const bandH = size * 0.075;
  const gap = size * 0.05;
  const height = bandH * 8 + gap * 7;
  const split = state === "delegating";
  return (
    <div
      aria-hidden
      className={state === "complete" && !still ? "band-complete" : undefined}
      style={{ position: "relative", width: size, height }}
    >
      {WIDTHS.map((w, i) => {
        const off = CLUSTER_OFFSET[GROUP[i]];
        return (
          <span
            key={i}
            className="absolute left-1/2"
            style={{
              top: i * (bandH + gap),
              width: size * w,
              height: bandH,
              marginLeft: -(size * w) / 2,
              transform: split
                ? `translate(${off.x * size}px, ${off.y * size}px) scaleX(0.5)`
                : "translate(0, 0) scaleX(1)",
              transition: `transform ${state === "synthesizing" ? 1200 : 900}ms cubic-bezier(0.65, 0, 0.35, 1) ${i * 40}ms`,
            }}
          >
            <span
              className="band-anim block h-full w-full rounded-full"
              style={{
                backgroundImage: BAND_GRADIENT,
                ["--drift" as string]: `${size * 0.05}px`,
                ...(still ? {} : bandAnimation(state, i)),
              }}
            />
          </span>
        );
      })}
    </div>
  );
}

const AGENTS = [
  "Reviewing overdue preventive maintenance",
  "Investigating historical asset failures",
  "Analyzing asset criticality",
];

function agentStatus(state: State): "waiting" | "working" | "done" {
  if (state === "delegating") return "working";
  if (state === "synthesizing" || state === "complete") return "done";
  return "waiting";
}

export default function IbmAgentIdentity() {
  const [state, setState] = useState<State>("idle");
  const [playing, setPlaying] = useState(false);
  const timers = useRef<number[]>([]);

  function clearTimers() {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  }

  useEffect(() => clearTimers, []);

  function choose(s: State) {
    clearTimers();
    setPlaying(false);
    setState(s);
  }

  function playSequence() {
    clearTimers();
    setPlaying(true);
    let at = 0;
    for (const s of STATES) {
      const t = at;
      timers.current.push(window.setTimeout(() => setState(s.id), t));
      at += SEQUENCE_MS[s.id];
    }
    timers.current.push(
      window.setTimeout(() => {
        setState("idle");
        setPlaying(false);
      }, at),
    );
  }

  const current = STATES.find((s) => s.id === state)!;
  const status = agentStatus(state);

  return (
    <div className="rounded-lg border border-neutral-200 overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px]">
        {/* Stage */}
        <div className="relative bg-[#f4f4f4] px-6 sm:px-8 pt-6 pb-8 min-h-[380px] flex flex-col">
          <div>
            <p className="text-2xl text-neutral-900 mb-1">{current.label}</p>
            <p key={state} className="text-sm text-neutral-500 leading-relaxed max-w-sm animate-[intro-fade_0.25s_ease-out]">
              {current.desc}
            </p>
          </div>
          <div className="flex-1 flex items-center justify-center py-10">
            <BandMark size={150} state={state} />
          </div>
        </div>

        {/* Scenario and agents */}
        <div className="bg-white border-t lg:border-t-0 lg:border-l border-neutral-200 p-6 flex flex-col gap-5">
          <div>
            <p className="text-sm text-neutral-900 leading-relaxed">
              &ldquo;Identify the assets with the highest maintenance risk at the Bedford site.&rdquo;
            </p>
          </div>
          <ul className="space-y-2">
            {AGENTS.map((a) => (
              <li
                key={a}
                className={`flex items-center gap-3 rounded-md border px-3 py-2.5 transition-colors duration-500 ${
                  status === "working" ? "border-[#0f62fe]/40 bg-[#edf5ff]" : "border-neutral-200 bg-white"
                }`}
              >
                <span className="shrink-0 w-5 flex justify-center">
                  {status === "done" ? (
                    <span className="text-[#0f62fe] text-sm">✓</span>
                  ) : (
                    <BandMark size={18} state={status === "working" ? "processing" : "idle"} still={status === "waiting"} />
                  )}
                </span>
                <span className="text-xs text-neutral-700 leading-snug">
                  {a}
                </span>
              </li>
            ))}
          </ul>
          <p
            className={`text-xs font-mono text-[#0f62fe] transition-opacity duration-500 ${
              state === "complete" ? "opacity-100" : "opacity-0"
            }`}
          >
            Result ready: 5 high-risk assets
          </p>
        </div>
      </div>

      {/* State tabs and sequence control */}
      <div className="border-t border-neutral-200 bg-white">
        <div role="tablist" aria-label="Animation state" className="grid grid-cols-3 sm:grid-cols-6">
          {STATES.map((s) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={state === s.id}
              onClick={() => choose(s.id)}
              className={`text-left px-4 py-3 border-b-2 border-r border-r-neutral-100 transition-colors ${
                state === s.id ? "border-b-[#0f62fe] bg-[#f5f9ff]" : "border-b-transparent hover:bg-neutral-50"
              }`}
            >
              <span className="block text-xs text-neutral-900">{s.label}</span>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3 px-4 py-3 border-t border-neutral-100">
          <button
            type="button"
            onClick={playSequence}
            disabled={playing}
            className="inline-flex items-center gap-2 bg-[#0f62fe] px-4 py-2 text-xs text-white transition-opacity disabled:opacity-60"
          >
            <span aria-hidden>▶</span>
            {playing ? "Playing…" : "Play full sequence"}
          </button>
        </div>
      </div>
    </div>
  );
}

/** The same identity at the three sizes it has to hold up at in the product. */
export function IbmAgentSizes() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <figure className="rounded-lg border border-neutral-200 overflow-hidden bg-white">
        <div className="h-[180px] flex flex-col">
          <div className="flex items-center justify-between bg-[#161616] px-4 h-11">
            <span className="text-xs text-white">
              IBM <span className="font-semibold">Maximo</span>
            </span>
            <span className="flex items-center gap-3">
              <span className="h-3 w-3 rounded-full border border-neutral-500" />
              <span className="flex h-8 w-8 items-center justify-center bg-[#393939]">
                <BandMark size={20} />
              </span>
            </span>
          </div>
          <div className="flex-1 bg-[#f4f4f4]" />
        </div>
        <figcaption className="px-4 py-3 text-xs text-neutral-500">
          <span className="text-neutral-900">24 px</span> · Global navigation and entry point
        </figcaption>
      </figure>

      <figure className="rounded-lg border border-neutral-200 overflow-hidden bg-white">
        <div className="h-[180px] bg-[#f4f4f4] flex items-center px-5">
          <div className="flex items-start gap-3">
            <span className="shrink-0 mt-1">
              <BandMark size={40} state="processing" />
            </span>
            <div className="bg-white px-3 py-2.5 text-xs text-neutral-700 leading-relaxed">
              Delegating to 3 agents to review maintenance, failures, and criticality…
            </div>
          </div>
        </div>
        <figcaption className="px-4 py-3 text-xs text-neutral-500">
          <span className="text-neutral-900">48 px</span> · Responses and activity
        </figcaption>
      </figure>

      <figure className="rounded-lg border border-neutral-200 overflow-hidden bg-white">
        <div className="h-[180px] bg-white flex flex-col items-center justify-center gap-3">
          <BandMark size={100} />
          <span className="text-[10px] tracking-[0.2em] text-neutral-500">READY</span>
        </div>
        <figcaption className="px-4 py-3 text-xs text-neutral-500 border-t border-neutral-100">
          <span className="text-neutral-900">120 px</span> · Expanded Assistant panel
        </figcaption>
      </figure>
    </div>
  );
}

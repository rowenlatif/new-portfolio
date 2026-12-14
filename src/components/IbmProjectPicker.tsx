"use client";

import { useRef, useState, type MouseEvent } from "react";
import { setCursorLabel, setCursorStyled } from "@/components/CustomCursor";

// The IBM case study holds two projects. These two boxes sit under the meta
// row; choosing one squishes it, sends out a blue ripple and a few sparks,
// then scrolls to that project's part of the page.

type Project = {
  id: string;
  index: string;
  label: string;
  title: string;
  desc: string;
  art: "chart" | "bands";
};

const projects: Project[] = [
  {
    id: "data-viz",
    index: "01",
    label: "DATA VISUALIZATION",
    title: "Transforming flat data into interactive AI visualizations",
    desc: "Maximo Assistant answered questions with dense tables. I designed how it visualizes operational data, so maintenance teams can scan, compare, and spot what needs attention at a glance.",
    art: "chart",
  },
  {
    id: "agentic-ai",
    index: "02",
    label: "AGENTIC AI",
    title: "A motion identity for Maximo's AI agents",
    desc: "A speculative side project: a faceless, abstract form built from the eight bars of IBM's logo. Its bands split apart as agents take on work in parallel, then rejoin to deliver the answer.",
    art: "bands",
  },
];

const SPARKS = [0, 45, 90, 135, 180, 225, 270, 315];

type Burst = { key: number; x: number; y: number; size: number };

function ChartArt() {
  // Bars rise on hover, a nod to the tables becoming charts
  const bars = [0.45, 0.7, 0.55, 0.9];
  return (
    <div aria-hidden className="flex items-end gap-1.5 h-12">
      {bars.map((h, i) => (
        <span
          key={i}
          style={{ height: `${h * 100}%`, transitionDelay: `${i * 60}ms` }}
          className="w-3 rounded-t-[3px] bg-[#0f62fe]/25 origin-bottom scale-y-[0.55] transition-[transform,background-color] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-y-100 group-hover:bg-[#0f62fe]"
        />
      ))}
    </div>
  );
}

function BandsArt() {
  // Eight bands in a rough sphere, after IBM's eight-bar logo. On hover they
  // drift apart in a staggered wave, like the identity delegating work.
  const widths = [44, 72, 88, 96, 96, 88, 72, 44];
  const shift = [-5, 4, -3, 6, -6, 3, -4, 5];
  return (
    <div aria-hidden className="flex h-12 w-12 flex-col items-center justify-center gap-[2.5px]">
      {widths.map((w, i) => (
        <span
          key={i}
          style={{
            width: `${w}%`,
            transitionDelay: `${i * 35}ms`,
            ["--shift" as string]: `${shift[i]}px`,
            backgroundImage: `linear-gradient(90deg, #0f62fe, ${i < 4 ? "#78a9ff" : "#a6c8ff"})`,
          }}
          className="block h-[3px] rounded-full opacity-35 transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:opacity-100 group-hover:translate-x-[var(--shift)]"
        />
      ))}
    </div>
  );
}

function PickerBox({ project }: { project: Project }) {
  const [bursts, setBursts] = useState<Burst[]>([]);
  const boxRef = useRef<HTMLButtonElement>(null);
  const arrowRef = useRef<HTMLSpanElement>(null);

  function choose(e: MouseEvent<HTMLButtonElement>) {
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
    // Restart the press animation without remounting (keeps focus for keyboard users)
    for (const el of [box, arrowRef.current]) {
      if (!el) continue;
      const cls = el === box ? "picker-press" : "picker-arrow-drop";
      el.classList.remove(cls);
      void el.offsetWidth;
      el.classList.add(cls);
    }
    window.setTimeout(() => setBursts((b) => b.filter((p) => p.key !== key)), 800);

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(
      () => {
        document.getElementById(project.id)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      },
      reduce ? 0 : 380,
    );
  }

  return (
    <button
      ref={boxRef}
      type="button"
      onClick={choose}
      onMouseEnter={() =>
        setCursorStyled("Take me there", project.label, [
          { spaceAfter: "-0.14em" },
          { spaceBefore: "0.28em", spaceAfter: "-0.12em" },
          { spaceBefore: "0.45em", spaceAfter: "-0.1em" },
        ])
      }
      onMouseLeave={() => setCursorLabel(null)}
      className={`group relative isolate flex flex-col justify-between text-left min-h-[280px] sm:min-h-[320px] rounded-2xl border border-neutral-200 bg-white p-7 sm:p-9 overflow-hidden transition-[border-color,box-shadow,translate,rotate] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-2 ${project.index === "01" ? "hover:-rotate-1" : "hover:rotate-1"} hover:border-[#0f62fe]/60 hover:shadow-[0_18px_40px_-24px_rgba(15,98,254,0.45)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0f62fe]`}
    >
      {/* Soft blue wash that fills in from the bottom on hover */}
      <span
        aria-hidden
        className="absolute inset-0 -z-10 bg-gradient-to-t from-[#edf5ff] to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
      />

      {bursts.map((b) => (
        <span key={b.key} aria-hidden className="pointer-events-none">
          <span
            className="picker-ripple absolute -z-10 rounded-full bg-[#0f62fe]"
            style={{ left: b.x, top: b.y, width: b.size, height: b.size }}
          />
          {SPARKS.map((a) => (
            <span
              key={a}
              className="picker-spark absolute h-1.5 w-1.5 rounded-full bg-[#0f62fe]"
              style={{ left: b.x, top: b.y, ["--a" as string]: `${a}deg` }}
            />
          ))}
        </span>
      ))}

      <div className="flex items-start justify-between gap-6">
        <p className="text-xs tracking-wide text-[#0f62fe]">
          <span className="text-neutral-400 mr-2">{project.index}</span>
          {project.label}
        </p>
        {project.art === "chart" ? <ChartArt /> : <BandsArt />}
      </div>

      <div className="mt-10">
        <h2 className="font-serif text-2xl sm:text-[28px] leading-snug text-balance mb-3 text-neutral-900 transition-colors duration-300 group-hover:text-[#0f62fe]">
          {project.title}
        </h2>
        <p className="text-sm text-neutral-500 leading-relaxed text-pretty max-w-md">{project.desc}</p>
        <span className="mt-6 inline-flex items-center gap-2 text-xs text-neutral-900">
          Jump to project
          <span
            ref={arrowRef}
            aria-hidden
            className="inline-block transition-transform duration-300 group-hover:translate-y-0.5"
          >
            ↓
          </span>
        </span>
      </div>
    </button>
  );
}

export default function IbmProjectPicker() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 mt-12">
      {projects.map((p) => (
        <PickerBox key={p.id} project={p} />
      ))}
    </div>
  );
}

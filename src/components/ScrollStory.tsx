"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

// A process told as you scroll: the steps scroll by on one side while a single
// illustration stays pinned on the other and changes with each step. Steps
// start at the top, level with the stage, rather than floating mid-screen. On small
// screens there's no room to pin, so each step gets its own still of the stage.

export type StoryStep = { title: string; body: ReactNode };

export default function ScrollStory({
  steps,
  stage,
  caption,
}: {
  steps: StoryStep[];
  /** Draws the illustration for a step. */
  stage: (active: number) => ReactNode;
  caption?: string;
}) {
  const [active, setActive] = useState(0);
  const stepRefs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    // A step is active once it crosses the middle of the viewport
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    stepRefs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [steps.length]);

  return (
    <div className="md:grid md:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] md:gap-12 lg:gap-16">
      <ol>
        {steps.map((s, i) => (
          <li
            key={s.title}
            ref={(el) => {
              stepRefs.current[i] = el;
            }}
            data-index={i}
            className="mb-16 md:mb-0 md:min-h-[62vh]"
          >
            <div className="md:hidden mb-6">{stage(i)}</div>
            <div
              className={`transition-opacity duration-500 ${active === i ? "md:opacity-100" : "md:opacity-30"}`}
            >
              <p className="text-xs text-neutral-500 mb-2">
                {String(i + 1).padStart(2, "0")}
                <span className="mx-1.5">/</span>
                {String(steps.length).padStart(2, "0")}
              </p>
              <h3 className="font-serif text-xl sm:text-2xl leading-snug text-balance text-neutral-900 mb-3">{s.title}</h3>
              <div className="text-sm text-neutral-500 leading-relaxed text-pretty max-w-md">{s.body}</div>
            </div>
          </li>
        ))}
      </ol>

      <div className="hidden md:block">
        <div className="sticky top-[20vh]">
          {stage(active)}
          {caption && <p className="mt-3 text-center text-xs text-neutral-500">{caption}</p>}
          {/* Progress ticks, one per step */}
          <div aria-hidden className="mt-4 flex justify-center gap-1.5">
            {steps.map((s, i) => (
              <span
                key={s.title}
                className={`h-1 rounded-full transition-all duration-500 ${i === active ? "w-6 bg-[#0f62fe]" : "w-1.5 bg-neutral-300"}`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

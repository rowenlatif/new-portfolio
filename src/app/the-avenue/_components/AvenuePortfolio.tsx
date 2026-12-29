"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useLightbox, type LightboxImage } from "@/components/Lightbox";
import { categories, note, projects, type Project } from "../content";
import KineticIntro from "./KineticIntro";
import { ProjectPanels } from "./Panels";
import AvenueNextCard from "./AvenueNextCard";

const DESKTOP = "(min-width: 1024px)";
/** The brand green, used for the selected state and the next-project cards. */
const GREEN = "#6a7040";

/** A project's figures in order, as the side nav lists them. */
const figuresOf = (project: Project) =>
  project.panels
    .flatMap((p) => (p.type === "art" ? [p.caption?.label] : p.type === "story" ? p.steps.map((s) => s.label) : []))
    .map((label, i) => ({ n: i + 1, label: label || `Figure ${i + 1}` }));
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- chrome ---------- */

function TopNav({ sideOpen, onToggleSide }: { sideOpen: boolean; onToggleSide: () => void }) {
  return (
    <header className="av-nav">
      <button
        type="button"
        className="av-burger"
        aria-expanded={sideOpen}
        aria-controls="av-side"
        aria-label={sideOpen ? "Hide the side panel" : "Show the side panel"}
        onClick={onToggleSide}
      >
        <span aria-hidden />
        <span aria-hidden />
        <span aria-hidden />
      </button>
      <Link href="/" target="_blank" rel="noopener noreferrer" className="av-nav-cta">
        Main Portfolio <span aria-hidden>↗</span>
      </Link>
    </header>
  );
}

function Note() {
  return (
    <section className="av-note" aria-label="A note for The Avenue team">
      <p>{note.body}</p>
      <p className="av-note-sig">
        {note.signature}
        <span className="av-note-sparkle" aria-hidden>
          ‧₊˚✧˖*°
        </span>
      </p>
    </section>
  );
}

/* Same hover as the main site's nav: the Satoshi word blurs away as the script
   version blurs into focus in its place. The selected project skips the hover
   and simply turns green. */
const DISSOLVE =
  "col-start-1 row-start-1 transition-[opacity,filter,scale] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none";

function ScriptLabel({ text, active }: { text: string; active: boolean }) {
  if (active) return <span className="text-olive">{text}</span>;
  return (
    <span className="inline-grid justify-items-start items-center">
      <span className={`${DISSOLVE} origin-left group-hover:opacity-0 group-hover:blur-[3px] group-hover:scale-95`}>{text}</span>
      <span
        aria-hidden
        className={`${DISSOLVE} origin-left font-script font-normal text-[1.6em] leading-none text-olive whitespace-nowrap opacity-0 blur-[3px] scale-105 group-hover:opacity-100 group-hover:blur-none group-hover:scale-100`}
      >
        {text}
      </span>
    </span>
  );
}

type IndexProps = {
  activeId: string;
  onSelect: (id: string) => void;
  /** The figure in view, and a way to jump to one (desktop side nav only) */
  fig?: number;
  onFig?: (n: number) => void;
};

function Index({ activeId, onSelect, fig, onFig }: IndexProps) {
  return (
    <nav className="av-index" aria-label="Projects">
      {categories.map((cat) => (
        <div key={cat}>
          <p className="av-index-cat">{cat}</p>
          <ul>
            {projects
              .filter((p) => p.category === cat)
              .map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    className="group av-index-item"
                    aria-current={p.id === activeId ? "true" : undefined}
                    onClick={() => onSelect(p.id)}
                  >
                    <span className="av-index-n">{p.number}</span>
                    <ScriptLabel text={p.title} active={p.id === activeId} />
                  </button>
                  {onFig && p.id === activeId && (
                    <ol className="av-figs" aria-label={`${p.title} figures`}>
                      {figuresOf(p).map((f) => (
                        <li key={f.n}>
                          <button
                            type="button"
                            className="av-fig-link"
                            aria-current={f.n === fig ? "true" : undefined}
                            onClick={() => onFig(f.n)}
                          >
                            <span className="av-fig-n">{String(f.n).padStart(2, "0")}</span>
                            {f.label}
                          </button>
                        </li>
                      ))}
                    </ol>
                  )}
                </li>
              ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/* On small screens the index folds into one control under the nav. */
function MobileIndex({ active, onSelect }: { active: Project; onSelect: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="av-mindex">
      <button type="button" className="av-mindex-btn" aria-expanded={open} aria-controls="av-mindex-list" onClick={() => setOpen((o) => !o)}>
        <span className="av-label">Index</span>
        <span className="av-mindex-current">
          {active.number} {active.title}
        </span>
        <span aria-hidden className="av-mindex-chev">
          {open ? "−" : "+"}
        </span>
      </button>
      {open && (
        <div id="av-mindex-list" className="av-mindex-list">
          <Index
            activeId={active.id}
            onSelect={(id) => {
              setOpen(false);
              onSelect(id);
            }}
          />
        </div>
      )}
    </div>
  );
}

/* ---------- the horizontal workspace ---------- */

/** Scroll positions at which each panel starts, measured from the first panel. */
function panelStarts(el: HTMLElement | null) {
  if (!el) return [];
  const panels = [...el.querySelectorAll<HTMLElement>("[data-panel]")];
  // Measured on screen, not by offsetLeft: a story's step anchors sit inside their panel.
  // Relative to the track's content edge, so a panel that holds still (a story's
  // pinned canvas) never shifts the others.
  const track = el.firstElementChild as HTMLElement | null;
  if (!track) return [];
  const origin = track.getBoundingClientRect().left + parseFloat(getComputedStyle(track).paddingLeft);
  return panels.map((p) => p.getBoundingClientRect().left - origin);
}

type WorkspaceProps = {
  project: Project;
  onSelect: (id: string) => void;
  focusKey: number;
  onFig: (n: number) => void;
};

function Workspace({ project, onSelect, focusKey, onFig }: WorkspaceProps) {
  const scroller = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  const index = projects.findIndex((p) => p.id === project.id);
  const next = projects[index + 1];

  const images = useMemo<LightboxImage[]>(
    () =>
      project.panels.flatMap((p) =>
        p.type === "art" ? p.items.flatMap((a) => (a.kind === "image" ? [{ src: a.src, alt: a.alt, width: a.w, height: a.h }] : [])) : [],
      ),
    [project],
  );
  const lightbox = useLightbox(images);
  const zoom = useCallback((src: string) => lightbox.open(Math.max(0, images.findIndex((i) => i.src === src))), [images, lightbox]);

  const update = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setProgress(max > 0 ? el.scrollLeft / max : 0);
    // The figure in view: the last one whose left edge has passed a third of the way in
    const edge = el.getBoundingClientRect().left + el.clientWidth / 3;
    // A story's steps are closer together than panels, so they switch where the
    // story does: once a step's anchor is within half a step of the pinned group.
    const pin = el.querySelector<HTMLElement>(".av-story-pin")?.getBoundingClientRect().left;
    const steps = [...el.querySelectorAll<HTMLElement>("[data-step]")].map((a) => a.getBoundingClientRect().left);
    const stepLine = pin != null && steps.length > 1 ? pin + (steps[1] - steps[0]) / 2 : edge;
    let current = 0;
    el.querySelectorAll<HTMLElement>("[data-fig]").forEach((f) => {
      const line = f.dataset.step != null ? stepLine : edge;
      if (f.getBoundingClientRect().left <= line) current = Number(f.dataset.fig);
    });
    onFig(current);
  }, [onFig]);

  // A new project always starts at its first panel
  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el) return;
    el.scrollLeft = 0;
    update();
  }, [project.id, update]);

  // After a next-project card, keep keyboard focus in the workspace
  useEffect(() => {
    if (focusKey > 0) scroller.current?.focus({ preventScroll: true });
  }, [focusKey]);

  const go = useCallback((dir: 1 | -1) => {
    const el = scroller.current;
    if (!el) return;
    const starts = panelStarts(el);
    const x = el.scrollLeft;
    const target = dir === 1 ? starts.find((s) => s > x + 8) : [...starts].reverse().find((s) => s < x - 8);
    el.scrollTo({ left: target ?? (dir === 1 ? el.scrollWidth : 0), behavior: reducedMotion() ? "auto" : "smooth" });
  }, []);

  // A plain mouse wheel only scrolls vertically; inside the workspace, turn it sideways.
  // Trackpads already send horizontal deltas and pass straight through.
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!window.matchMedia(DESKTOP).matches || e.ctrlKey) return;
      if (Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return;
      // Leave anything that scrolls vertically on its own alone
      for (let n = e.target as HTMLElement | null; n && n !== el; n = n.parentElement) {
        if (n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(n).overflowY)) return;
      }
      const unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? el.clientWidth : 1;
      e.preventDefault();
      el.scrollLeft += e.deltaY * unit;
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  // Arrow keys / Page keys step panel by panel, Home and End jump to the ends
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!window.matchMedia(DESKTOP).matches || e.metaKey || e.ctrlKey || e.altKey) return;
      if (document.querySelector('[aria-modal="true"]')) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest("input, textarea, select, [contenteditable=true]")) return;
      const el = scroller.current;
      if (!el) return;
      if (e.key === "ArrowRight" || e.key === "PageDown") go(1);
      else if (e.key === "ArrowLeft" || e.key === "PageUp") go(-1);
      else if (e.key === "Home") el.scrollTo({ left: 0, behavior: reducedMotion() ? "auto" : "smooth" });
      else if (e.key === "End") el.scrollTo({ left: el.scrollWidth, behavior: reducedMotion() ? "auto" : "smooth" });
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  const ticking = useRef(false);
  const onScroll = () => {
    if (ticking.current) return;
    ticking.current = true;
    requestAnimationFrame(() => {
      ticking.current = false;
      update();
    });
  };

  return (
    <section className="av-work" aria-label={`${project.title}: project`}>
      <div
        ref={scroller}
        className="av-scroller"
        tabIndex={0}
        role="region"
        aria-label={`${project.title}, scroll sideways to explore`}
        onScroll={onScroll}
      >
        <div key={project.id} className="av-track">
          <ProjectPanels project={project} onZoom={zoom} />
          <section className="av-panel av-end" data-panel aria-label="Next project">
            {next ? (
              <AvenueNextCard
                eyebrow={next.category}
                title={next.title}
                cursorLabel={next.title.toUpperCase()}
                image={next.cover}
                accent={GREEN}
                onChoose={() => onSelect(next.id)}
              />
            ) : (
              <AvenueNextCard
                eyebrow="That's everything for now"
                title="Main Portfolio"
                cursorLabel="MAIN PORTFOLIO"
                image={{ src: "/images/home/coffee-cup.png", alt: "Coffee cup from the portfolio homepage", w: 1, h: 1 }}
                accent={GREEN}
                href="/"
              />
            )}
          </section>
        </div>
      </div>

      <div className="av-bar">
        <div
          className="av-progress"
          role="progressbar"
          aria-label="Position in this project"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
        >
          <span style={{ transform: `scaleX(${progress})` }} />
        </div>
        <div className="av-arrows">
          <button type="button" className="av-arrow" onClick={() => go(-1)} disabled={progress <= 0.001} aria-label="Previous panel">
            ←
          </button>
          <button type="button" className="av-arrow" onClick={() => go(1)} disabled={progress >= 0.999} aria-label="Next panel">
            →
          </button>
        </div>
      </div>
      {lightbox.element}
    </section>
  );
}

/* ---------- page ---------- */

export default function AvenuePortfolio() {
  const [introDone, setIntroDone] = useState(false);
  const [activeId, setActiveId] = useState(projects[0].id);
  const [focusKey, setFocusKey] = useState(0);
  const [sideOpen, setSideOpen] = useState(true);
  const [fig, setFig] = useState(0);
  const workRef = useRef<HTMLDivElement>(null);
  const project = projects.find((p) => p.id === activeId) ?? projects[0];

  // #project-id in the URL opens that project (and keeps it on refresh)
  useEffect(() => {
    const fromHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (projects.some((p) => p.id === id)) setActiveId(id);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

  const select = useCallback((id: string, fromCard = false) => {
    setActiveId(id);
    window.history.replaceState(null, "", `#${id}`);
    if (fromCard) setFocusKey((k) => k + 1);
    // Stacked layout: bring the new project's first panel into view
    if (!window.matchMedia(DESKTOP).matches) {
      const top = (workRef.current?.getBoundingClientRect().top ?? 0) + window.scrollY - 110;
      window.scrollTo({ top: Math.max(0, top), behavior: "instant" });
    }
  }, []);

  const finishIntro = useCallback(() => setIntroDone(true), []);

  // Side nav figure links: bring that figure to the left edge of the workspace
  // Keep the selected project and its figure list in view in the side column
  useEffect(() => {
    document.querySelector(".av-side .av-index-item[aria-current]")?.closest("li")?.scrollIntoView({ block: "nearest" });
  }, [activeId]);

  const goToFig = useCallback((n: number) => {
    const target = workRef.current?.querySelector<HTMLElement>(`[data-fig="${n}"]`);
    const scroller = workRef.current?.querySelector<HTMLElement>(".av-scroller");
    if (!target || !scroller) return;
    const behavior = reducedMotion() ? "auto" : "smooth";
    if (window.matchMedia(DESKTOP).matches) {
      const track = scroller.firstElementChild as HTMLElement | null;
      const pad = track ? parseFloat(getComputedStyle(track).paddingLeft) : 0;
      const left = scroller.scrollLeft + target.getBoundingClientRect().left - scroller.getBoundingClientRect().left - pad;
      scroller.scrollTo({ left, behavior });
    } else {
      target.scrollIntoView({ behavior, block: "start" });
    }
  }, []);

  return (
    <div className="av-root">
      <h1 className="av-sr">Welcome, The Avenue team, to my portfolio. Selected works by Rowen Latif, Spring 2027.</h1>
      <KineticIntro onDone={finishIntro} />
      <div className="av-app" inert={!introDone}>
        <TopNav sideOpen={sideOpen} onToggleSide={() => setSideOpen((o) => !o)} />
        <MobileIndex active={project} onSelect={(id) => select(id)} />
        <div className={`av-main ${sideOpen ? "" : "is-side-closed"}`}>
          <aside id="av-side" className="av-side" inert={!sideOpen}>
            <Note />
            <Index activeId={project.id} onSelect={(id) => select(id)} fig={fig} onFig={goToFig} />
          </aside>
          <div ref={workRef} className="av-work-wrap">
            <Workspace project={project} onSelect={(id) => select(id, true)} focusKey={focusKey} onFig={setFig} />
          </div>
        </div>
      </div>
    </div>
  );
}

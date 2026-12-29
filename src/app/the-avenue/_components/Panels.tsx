"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ZoomTrigger } from "@/components/Lightbox";
import { IbmAgentStage } from "@/components/IbmAgentProcess";
import { isTodo, type Art, type Copy, type Panel, type Project, type StoryPanel as Story } from "../content";

/* ---------- copy ---------- */

export function CopyBlock({ copy, className }: { copy: Copy; className?: string }) {
  if (isTodo(copy)) {
    return (
      <p className="av-todo">
        <span className="av-todo-tag">To add</span>
        {copy.todo}
      </p>
    );
  }
  return <p className={className}>{copy}</p>;
}

/* ---------- the opening panel of each project ---------- */

/* Title, then the description, then the facts: one column, read top to bottom. */
export function IntroPanel({ project, inStory = false }: { project: Project; inStory?: boolean }) {
  const facts = [
    { label: "Role", value: project.role },
    { label: "Context", value: project.context },
    ...(project.credits ?? []),
  ];
  if (project.year && !facts.some((f) => f.label === "Timeline")) facts.push({ label: "Year", value: project.year });
  return (
    <article className="av-panel av-ip" data-panel={inStory ? undefined : true} aria-labelledby={`${project.id}-title`}>
      <h2 id={`${project.id}-title`} className="av-ip-title">
        {project.title}
      </h2>
      <div className="av-ip-summary">
        {project.summary.map((c, i) => (
          <CopyBlock key={i} copy={c} />
        ))}
      </div>
      <dl className="av-ip-facts">
        {facts.map((f) => (
          <div key={f.label}>
            <dt>{f.label}</dt>
            <dd>{f.value}</dd>
          </div>
        ))}
        {project.links && (
          <div>
            <dt>Links</dt>
            <dd>
              {project.links.map((l) => (
                <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="av-ip-link">
                  {l.label} ↗
                </a>
              ))}
            </dd>
          </div>
        )}
      </dl>
      <Link href={project.caseStudy.href} target="_blank" className="av-ip-case">
        {project.caseStudy.label} ↗
      </Link>
      {project.pagesNote && (
        <p className="av-ip-pages">
          {project.pagesNote}
        </p>
      )}
    </article>
  );
}

/* ---------- text ---------- */

function TextPanel({ panel }: { panel: Extract<Panel, { type: "text" }> }) {
  return (
    <article className="av-panel av-text" data-panel>
      <div className="av-text-inner">
        {panel.kicker && <p className="av-label">{panel.kicker}</p>}
        {panel.title && <h3 className="av-text-title">{panel.title}</h3>}
        {panel.body && (
          <div className="av-text-body">
            {panel.body.map((c, i) => (
              <CopyBlock key={i} copy={c} />
            ))}
          </div>
        )}
        {panel.quote && (
          <blockquote className="av-quote">
            <p>“{panel.quote.text}”</p>
            {panel.quote.cite && <cite>{panel.quote.cite}</cite>}
          </blockquote>
        )}
      </div>
    </article>
  );
}

/* ---------- art ---------- */

const aspectOf = (a: Art) => (a.kind === "instagram" ? 1 / a.aspect : a.w / a.h);

/* The phone recording sits on a dark backdrop; this mask keeps only the phone. Same mask as the creative page. */
const PHONE_MASK = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1080 2156' preserveAspectRatio='none'>` +
    `<rect x='27' y='13' width='1021' height='2126' rx='182' fill='white'/>` +
    `<rect x='16' y='384' width='16' height='86' rx='5' fill='white'/>` +
    `<rect x='16' y='528' width='16' height='154' rx='5' fill='white'/>` +
    `<rect x='16' y='712' width='16' height='154' rx='5' fill='white'/>` +
    `<rect x='1044' y='620' width='17' height='247' rx='5' fill='white'/>` +
    `</svg>`,
)}")`;

/** Muted loop that only downloads and plays while it's on screen. */
function LazyVideo({ src, label, phoneMask }: { src: string; label: string; phoneMask?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.muted = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) el.play().catch(() => {});
        else el.pause();
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const style: CSSProperties | undefined = phoneMask
    ? { maskImage: PHONE_MASK, WebkitMaskImage: PHONE_MASK, maskSize: "100% 100%", WebkitMaskSize: "100% 100%", objectFit: "fill" }
    : undefined;
  return <video ref={ref} src={src} aria-label={label} muted loop playsInline preload="none" className="av-fill" style={style} />;
}

/* One Instagram post, scaled to its slot with the embed's header cropped off (as on the creative page). */
const IG_W = 326;
const IG_HEADER = 54;
function InstagramPost({ url, aspect }: { url: string; aspect: number }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setScale(el.clientWidth / IG_W);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={box} className="av-fill av-ig">
      {scale > 0 && (
        <iframe
          src={`${url.replace(/\/$/, "")}/embed/`}
          title="Kappa Theta Pi Instagram post"
          loading="lazy"
          scrolling="no"
          tabIndex={-1}
          style={{ width: IG_W, height: IG_HEADER + IG_W * aspect, transform: `scale(${scale}) translateY(${-IG_HEADER}px)` }}
        />
      )}
      <a href={url} target="_blank" rel="noopener noreferrer" className="av-ig-link" aria-label="Open this post on Instagram" />
    </div>
  );
}

/** The IBM process canvas at one step. Its entrance (the bands assembling) replays
    each time it scrolls into view, rather than once, offscreen, on page load. */
function LiveStage({ step, label }: { step: number; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setRun((r) => r + 1);
    }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  // Steps without an entrance keep their state (e.g. a rearranged moodboard)
  const key = step === 3 ? run : 0;
  return (
    <div ref={ref} className="av-fill" role="img" aria-label={label}>
      {step !== 3 || run > 0 ? (
        <IbmAgentStage key={key} step={step} />
      ) : (
        <div className="h-full w-full rounded-xl border border-neutral-200 bg-[#f7f8fa]" />
      )}
    </div>
  );
}

function Placeholder({ art }: { art: Extract<Art, { kind: "placeholder" }> }) {
  return (
    <div className="av-fill av-ph" role="note">
      <span className="av-todo-tag">Asset needed</span>
      <span className="av-ph-title">{art.label}</span>
      {art.note && <span className="av-ph-note">{art.note}</span>}
    </div>
  );
}

function ArtItem({
  art,
  height,
  sizes,
  maxWidth,
  onZoom,
}: {
  art: Art;
  height: string;
  sizes: string;
  maxWidth?: string;
  onZoom: (src: string) => void;
}) {
  let body: ReactNode;
  const page = art.kind === "image" && (art.frame || art.src.includes("/brandbook/"));
  if (art.kind === "image") {
    body = (
      <ZoomTrigger onOpen={() => onZoom(art.src)} label={art.alt} className="av-fill">
        <Image src={art.src} alt={art.alt} fill sizes={sizes} quality={90} className="av-img" />
      </ZoomTrigger>
    );
  } else if (art.kind === "video") {
    body = <LazyVideo src={art.src} label={art.label} phoneMask={art.phoneMask} />;
  } else if (art.kind === "instagram") {
    body = <InstagramPost url={art.url} aspect={art.aspect} />;
  } else {
    body = <Placeholder art={art} />;
  }
  return (
    <div
      className={`av-item av-item-${art.kind} ${page ? "av-item-page" : ""}`}
      style={{ "--ar": aspectOf(art), "--h": height, "--maxw": maxWidth } as CSSProperties}
    >
      {body}
    </div>
  );
}

function ArtPanel({
  panel,
  fig,
  onZoom,
}: {
  panel: Extract<Panel, { type: "art" }>;
  fig: number;
  onZoom: (src: string) => void;
}) {
  const layout = panel.layout ?? "row";
  const n = panel.items.length;
  const tiers = layout === "stack" ? n : layout === "grid" ? Math.ceil(n / 2) : 1;
  // Every panel reserves the same caption band, whether it has a caption or not,
  // so the art in every panel ends on one line and every caption starts on the next.
  const base = `calc((var(--stage) - var(--cap) - (${tiers} - 1) * var(--item-gap)) / ${tiers})`;
  const perRow = layout === "grid" ? 2 : layout === "row" ? n : 1;

  return (
    <figure className="av-panel av-art" data-panel data-fig={fig}>
      <div className={`av-items layout-${layout} ${panel.spread ? "is-spread" : ""}`}>
        {panel.items.map((art, i) => {
          const ar = aspectOf(art);
          // Never blow a small source up past ~1.25x its pixels
          const cap = art.kind === "image" && art.h < 1400 ? art.h * 1.25 : null;
          const height = cap ? `min(${base}, ${Math.round(cap)}px)` : base;
          const vh = Math.ceil((ar * 82) / tiers);
          const sizes = `(max-width: 1023px) ${perRow > 1 && layout === "grid" ? 48 : 92}vw, ${vh}vh`;
          return (
            <ArtItem
              key={i}
              art={art}
              height={height}
              sizes={sizes}
              maxWidth={cap ? `${Math.round(cap * ar)}px` : undefined}
              onZoom={onZoom}
            />
          );
        })}
      </div>
      {panel.caption && (
        <figcaption className="av-cap">
          <p className="av-label">
            <span className="av-fig">Fig. {String(fig).padStart(2, "0")}</span>
            {panel.caption.label}
          </p>
          {panel.caption.text?.map((c, i) => (
            <CopyBlock key={i} copy={c} />
          ))}
        </figcaption>
      )}
    </figure>
  );
}

/* ---------- story: one canvas that holds still while the workspace scrolls ---------- */

const figLabel = (n: number) => `Fig. ${String(n).padStart(2, "0")}`;

/* Desktop: the canvas pins to the left of the workspace and steps through as you
   scroll past it, one figure per step. Each step leaves an anchor in the track, so
   the arrows, the side nav's figure links and the figure-in-view tracking treat the
   steps like any other panel. Small screens get each step as its own figure. */
function StoryPanel({ panel, firstFig, intro }: { panel: Story; firstFig: number; intro?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [desktop, setDesktop] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => setDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const el = ref.current;
    const scroller = el?.closest<HTMLElement>(".av-scroller");
    if (!desktop || !el || !scroller) return;
    const anchors = [...el.querySelectorAll<HTMLElement>("[data-step]")];
    let frame = 0;
    const update = () => {
      frame = 0;
      const at = pin.current?.getBoundingClientRect().left ?? 0;
      const spacing = anchors.length > 1 ? anchors[1].getBoundingClientRect().left - anchors[0].getBoundingClientRect().left : 1;
      // A step takes over once its anchor is within half a step of the pinned group
      const passed = anchors.filter((a) => a.getBoundingClientRect().left <= at + spacing / 2).length;
      setStep(Math.max(0, passed - 1));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    scroller.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      scroller.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [desktop]);

  const itemStyle = { "--ar": 1.25, "--h": "var(--story-h, calc(var(--stage) - var(--cap)))" } as CSSProperties;

  if (!desktop) {
    return (
      <>
        {intro}
        {panel.steps.map((s, i) => (
          <figure key={i} className="av-panel av-art" data-panel data-fig={firstFig + i}>
            <div className="av-items">
              <div className="av-item" style={itemStyle}>
                <LiveStage step={i} label={i === 0 ? panel.alt : s.label} />
              </div>
            </div>
            <figcaption className="av-cap">
              <p className="av-label">
                <span className="av-fig">{figLabel(firstFig + i)}</span>
                {s.label}
              </p>
              <p>{s.text}</p>
            </figcaption>
          </figure>
        ))}
      </>
    );
  }

  const current = panel.steps[step];
  return (
    <div ref={ref} className={`av-story ${intro ? "has-intro" : ""}`} style={{ "--steps": panel.steps.length } as CSSProperties}>
      {panel.steps.map((_, i) => (
        <span key={i} aria-hidden className="av-story-anchor" data-panel data-fig={firstFig + i} data-step={i} style={{ "--i": i } as CSSProperties} />
      ))}
      {/* The opener and the canvas hold still together; only the canvas changes */}
      <div ref={pin} className="av-story-pin">
        {intro}
        <figure className="av-panel av-art av-story-fig">
          <div className="av-items">
            <div className="av-item" style={itemStyle}>
              <div className="av-fill" role="img" aria-label={panel.alt}>
                {panel.stage === "ibm-agent" && <IbmAgentStage step={step} />}
              </div>
            </div>
          </div>
          <figcaption className="av-cap" aria-live="polite">
            <p className="av-label">
              <span className="av-fig">{figLabel(firstFig + step)}</span>
              {current.label}
            </p>
            <p key={step} className="av-story-text">
              {current.text}
            </p>
          </figcaption>
        </figure>
      </div>
    </div>
  );
}

/* ---------- a project's panels, in order ---------- */

/** How many figures a panel adds to the count: art is one, a story one per step. */
export const figureCount = (p: Project["panels"][number]) => (p.type === "art" ? 1 : p.type === "story" ? p.steps.length : 0);

export function ProjectPanels({ project, onZoom }: { project: Project; onZoom: (src: string) => void }) {
  // Figures are numbered through the project; this is each panel's first figure
  let n = 0;
  const firsts = project.panels.map((p) => {
    const first = n + 1;
    n += figureCount(p);
    return first;
  });
  // A story that opens the project holds the opener beside it while it steps
  const storyFirst = project.panels[0]?.type === "story";
  return (
    <>
      {!storyFirst && <IntroPanel project={project} />}
      {project.panels.map((panel, i) =>
        panel.type === "text" ? (
          <TextPanel key={i} panel={panel} />
        ) : panel.type === "story" ? (
          <StoryPanel
            key={i}
            panel={panel}
            firstFig={firsts[i]}
            intro={i === 0 ? <IntroPanel project={project} inStory /> : undefined}
          />
        ) : (
          <ArtPanel key={i} panel={panel} fig={firsts[i]} onZoom={onZoom} />
        ),
      )}
    </>
  );
}

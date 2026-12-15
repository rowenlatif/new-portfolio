"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ZoomTrigger } from "@/components/Lightbox";
import { isTodo, type Art, type Copy, type Panel, type Project } from "../content";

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
export function IntroPanel({ project }: { project: Project }) {
  const facts = [
    { label: "Role", value: project.role },
    { label: "Context", value: project.context },
    ...(project.credits ?? []),
  ];
  if (project.year && !facts.some((f) => f.label === "Timeline")) facts.push({ label: "Year", value: project.year });
  return (
    <article className="av-panel av-ip" data-panel aria-labelledby={`${project.id}-title`}>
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

/* ---------- a project's panels, in order ---------- */

export function ProjectPanels({ project, onZoom }: { project: Project; onZoom: (src: string) => void }) {
  // Figures are numbered through the project, counting art panels only
  const figs = project.panels.map((_, i) => project.panels.slice(0, i + 1).filter((p) => p.type === "art").length);
  return (
    <>
      {project.panels.map((panel, i) =>
        panel.type === "text" ? (
          <TextPanel key={i} panel={panel} />
        ) : (
          <ArtPanel key={i} panel={panel} fig={figs[i]} onZoom={onZoom} />
        ),
      )}
    </>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { setCursorLabel, setCursorRich, setCursorStyled, ScriptAccentText } from "@/components/CustomCursor";
import { triggerProjectTransition } from "@/components/ProjectTransitionOverlay";
import HeroImageTrail from "@/components/HeroImageTrail";
import HoverVideo from "@/components/HoverVideo";
import PeelTape from "@/components/PeelTape";
import CoffeeCup from "@/components/CoffeeCup";
import SwatchCard from "@/components/SwatchCard";
import { PROJECTS_ID } from "@/components/Nav";

const clusters = [
  {
    id: "fashion-archive",
    href: "/creative#fashion-archive",
    title: "Fashion Archive",
    scriptWords: [{ index: 1 }],
    category: "MY STYLE DIARY",
    box: "w-40 sm:w-48",
    images: [{ src: "/images/creative/fashion-archive.png", className: "w-full h-auto" }],
  },
  {
    id: "website-redesign",
    href: "/creative#website-redesign",
    title: "Website Redesign",
    scriptWords: [{ index: 1, spaceBefore: "0.24em", spaceAfter: "-0.1em" }],
    category: "HIGHLIGHTING KTP CULTURE",
    box: "w-64 sm:w-80",
    images: [{ src: "/images/creative/ktp-website.png", className: "w-full h-auto" }],
  },
  {
    id: "merch-design",
    href: "/creative#merch-designs",
    title: "Merch Design",
    scriptWords: [{ index: 1, spaceBefore: "0.24em", spaceAfter: "-0.1em" }],
    category: "GRAPHIC DESIGN",
    box: "relative w-44 sm:w-52 h-36 sm:h-44",
    images: [
      { src: "/images/creative/ktp-hoodie.png", className: "absolute left-0 top-6 w-28 sm:w-32 h-auto -rotate-6" },
      { src: "/images/creative/ktp-tee.png", className: "absolute right-0 top-0 w-24 sm:w-28 h-auto rotate-6" },
    ],
  },
];

const ROW_LEFT = ["18%", "50%", "82%"];
const STACK_ROTATE = [-6, 0, 6];
const STACK_OFFSET = [-14, 0, 14];

const projects = [
  {
    label: "IBM Maximo",
    href: "/ibm",
    title: <>AI Data Visualizations for Fortune 500 Asset Management</>,
    tags: ["Dashboards", "Desktop"],
    image: "",
    video: "/videos/ibm/ibm-logo.mp4",
    imageBg: "bg-[#f5f5f5]",
    color: "#f5f5f5",
    cursor: "View Now",
    isLogo: false,
  },
  {
    label: "SelfServe",
    href: "/selfserve",
    title: <>AI-Powered Operations Platform for Boutique Hotels</>,
    tags: ["Desktop", "Shipped"],
    image: "/images/selfserve/staff-analytics.png",
    inset: { width: 2880, height: 2048 },
    imageBg: "bg-[#B2BE9E]",
    color: "#B2BE9E",
    cursor: "View Now",
    isLogo: false,
  },
  {
    label: "CineCircle",
    href: "/cinecircle",
    title: <>Expressing Authentic Film Discussions for South Asian Audiences</>,
    tags: ["Mobile", "Shipped"],
    image: "/images/cinecircle/thumbnail.png",
    inset: { width: 1387, height: 866, size: "w-[85%]", hover: "group-hover/img:scale-105" },
    imageBg: "bg-[#FCEEEB]",
    color: "#FCEEEB",
    cursor: "View Now",
    isLogo: false,
  },
  {
    // Hidden for now; remove `hidden` to show it again.
    hidden: true,
    label: "Perplexity",
    href: "/perplexity",
    title: <>Improving AI Adoption</>,
    tags: ["UX Research"],
    image: "/images/perplexity-logo.png",
    imageBg: "",
    color: "#f4f4f5",
    cursor: "Coming Soon",
    isLogo: true,
  },
];

export default function Home() {
  const [revealed, setRevealed] = useState(false);
  const [settled, setSettled] = useState(false);
  const [hoveredCluster, setHoveredCluster] = useState<string | null>(null);
  const [hoverTilt, setHoverTilt] = useState<{ id: string; rx: number; ry: number } | null>(null);
  const clusterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = clusterRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Arriving from the "projects" nav link on another page: glide down once the intro has played.
  useEffect(() => {
    if (window.location.hash !== `#${PROJECTS_ID}`) return;
    const t = setTimeout(() => {
      document.getElementById(PROJECTS_ID)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 500);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!revealed) return;
    const t = setTimeout(() => setSettled(true), 900);
    return () => clearTimeout(t);
  }, [revealed]);

  return (
    <main className="flex-1 flex flex-col">
      <section
        className="sticky top-0 -mt-20 flex flex-col items-center text-center px-10 pt-40 sm:pt-44 pb-40 bg-white overflow-hidden isolate"
        style={{
          backgroundImage: "radial-gradient(rgba(0, 0, 0, 0.14) 1px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}
      >
        <HeroImageTrail />
        <div data-trail-exclude className="intro-slide-up relative z-10 flex flex-col items-center">
          <h1 className="font-serif text-4xl sm:text-5xl leading-[1.2] mb-2">
            <span className="intro-reveal-x inline-block" style={{ animationDelay: "0.05s", animationFillMode: "backwards" }}>
              Hello, I&apos;m <span className="text-neutral-900 text-2xl sm:text-3xl align-middle">. ݁₊ ୨୧˚.</span>{" "}
              {/* Hovering the name brings the coffee out beside it */}
              <span className="coffee-trigger relative inline-block align-middle">
                <span className="font-script font-normal text-5xl sm:text-6xl">Rowen</span>
                <span className="coffee-reveal absolute left-full top-1/2 ml-1 text-4xl sm:text-5xl">
                  <CoffeeCup />
                </span>
              </span>
            </span>
          </h1>
          <p className="font-serif text-4xl sm:text-5xl leading-[1.35] text-neutral-800 mb-6 max-w-5xl">
            {/* Fills backwards only, so the clip lifts once the line is revealed and the tape's shadow isn't cut off */}
            <span className="intro-reveal-x inline-block" style={{ animationDelay: "0.18s", animationFillMode: "backwards" }}>
              I&apos;m a <PeelTape label="open to relocation">Boston-based</PeelTape> product designer and
            </span>
            <br />
            <span className="intro-reveal-x inline-block mt-1" style={{ animationDelay: "0.3s", animationFillMode: "backwards" }}>
              I design products from{" "}
              {/* Hovering the phrase pops the fabric swatch up above it, where it turns to its hex code */}
              <span className="group swatch-trigger relative inline-block cursor-default">
                concept to code
                <span className="site-preview pointer-events-none absolute left-1/2 bottom-full mb-1 text-6xl">
                  <SwatchCard />
                </span>
              </span>{" "}
              <span className="text-neutral-900 text-2xl sm:text-3xl">₊.</span>
            </span>
          </p>
        </div>
        <div data-trail-exclude className="intro-slide-up relative z-10 mt-5 text-base text-neutral-500 space-y-3" style={{ animationDelay: "0.55s" }}>
          <p>
            product designer @{" "}
            <span className="group relative inline-block rounded-md bg-neutral-100 px-1.5 text-neutral-900 cursor-default">
              IBM
              <span aria-hidden className="site-preview pointer-events-none absolute left-1/2 bottom-full mb-1 w-16">
                <Image src="/images/ibm-bee.webp" alt="" width={200} height={130} unoptimized className="w-full h-auto" />
              </span>
            </span>
          </p>
          <p>
            cs and design @{" "}
            <span className="group inline-flex rounded-md bg-neutral-100 px-1.5 text-neutral-900 cursor-default whitespace-nowrap">
              <span className="overflow-hidden max-w-[3em] group-hover:max-w-0 group-hover:opacity-0 transition-all duration-300 ease-out">
                NEU
              </span>
              <span className="overflow-hidden max-w-0 opacity-0 group-hover:max-w-[12em] group-hover:opacity-100 transition-all duration-300 ease-out">
                Northeastern University
              </span>
            </span>
          </p>
        </div>
      </section>

      <section
        id={PROJECTS_ID}
        className="intro-slide-up relative z-10 isolate overflow-hidden bg-white border-t border-white/70 rounded-t-[2rem] rounded-b-[2rem] shadow-[0_-20px_40px_-20px_rgba(0,0,0,0.2),0_20px_40px_-20px_rgba(0,0,0,0.2)] px-10 pt-14 pb-24 scroll-mt-24"
        style={{ animationDelay: "0.75s" }}
      >
        <h2 className="font-serif text-3xl sm:text-4xl mb-6">Featured Projects</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-16 sm:gap-y-20">
            {projects.filter((project) => !project.hidden).map((project) => {
              // Inset cards show the screenshot centered on the card's background instead of filling it.
              // Video cards fill the card and play on hover; the card colour matches the clip's own grey ground.
              const media = project.video ? (
                <HoverVideo
                  src={project.video}
                  className="absolute inset-0 w-full h-full object-cover group-hover/img:scale-110 transition-transform duration-500 ease-out"
                />
              ) : project.inset ? (
                <Image
                  src={project.image}
                  alt={typeof project.label === "string" ? project.label : "project thumbnail"}
                  width={project.inset.width}
                  height={project.inset.height}
                  sizes="(min-width: 768px) 30vw, 70vw"
                  className={`${project.inset.size ?? "w-[68%]"} h-auto rounded-md drop-shadow-[0_8px_16px_rgba(0,0,0,0.12)] scale-100 ${project.inset.hover ?? "group-hover/img:scale-115"} transition-transform duration-500 ease-out`}
                />
              ) : (
                <>
                  <Image
                    src={project.image}
                    alt={typeof project.label === "string" ? project.label : "project thumbnail"}
                    fill
                    className={
                      project.isLogo
                        ? "object-contain p-16"
                        : "object-cover object-top scale-100 group-hover/img:scale-110 transition-transform duration-500 ease-out"
                    }
                  />
                  {!project.isLogo && (
                    <div className="absolute inset-x-0 bottom-0 h-2/3 group-hover/img:h-1/4 bg-gradient-to-b from-transparent to-white transition-all duration-500 ease-out" />
                  )}
                </>
              );

              // Image on top, details underneath; two projects to a row from md up.
              return (
                <div key={project.label} className="flex flex-col gap-6">
                  <Link
                    href={project.href}
                    onMouseEnter={() => setCursorStyled(project.cursor, project.label.toUpperCase())}
                    onMouseLeave={() => setCursorLabel(null)}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                      e.preventDefault();
                      setCursorLabel(null);
                      triggerProjectTransition(e.currentTarget, project.color, project.href);
                    }}
                    className={`group/img relative overflow-hidden rounded-xl aspect-[16/10] flex items-center justify-center ${project.imageBg}`}
                  >
                    {media}
                  </Link>
                  <div>
                    {/* Name on the left, tags pushed to the far right of the same row */}
                    <div className="flex items-center justify-between gap-4 mb-2">
                      <p className="text-sm sm:text-base text-neutral-900">{project.label}</p>
                      <div className="flex gap-2 shrink-0">
                        {project.tags.map((tag) => (
                          <span
                            key={tag}
                            className="text-xs font-sans rounded-full bg-[#B2BE9E]/35 px-4 py-2 text-olive"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-medium leading-snug">{project.title}</h3>
                  </div>
                </div>
              );
            })}
        </div>
      </section>

      <div className="relative h-[200vh] -mt-[100vh] bg-olive">
        <section className="sticky top-0 z-0 h-screen overflow-hidden bg-olive px-10 pt-44 text-white isolate">
          <div aria-hidden className="dot-field dot-field-light -z-10" />
          <h2 className="font-serif text-lg sm:text-4xl text-center whitespace-nowrap">
            <span className="font-script font-bold" style={{ marginRight: "-0.1em" }}>
              C
            </span>
            urious about my creative works?
          </h2>
          <div
            ref={clusterRef}
            className="relative mt-16 h-[420px] max-w-4xl mx-auto"
            style={{ perspective: "1400px" }}
          >
            {(() => {
              const hoveredIndex = hoveredCluster ? clusters.findIndex((c) => c.id === hoveredCluster) : -1;
              return clusters.map((cluster, i) => {
                const hovered = hoveredCluster === cluster.id;
                const left = revealed ? ROW_LEFT[i] : "50%";
                const scale = hovered ? 1.8 : 1;
                const stackRotate = revealed ? 0 : STACK_ROTATE[i];
                const stackOffsetX = revealed ? 0 : STACK_OFFSET[i];
                const staggering = revealed && !settled;
                const tilt = hovered && hoverTilt?.id === cluster.id ? hoverTilt : { rx: 0, ry: 0 };
                const glow = hovered
                  ? "drop-shadow(0 0 10px rgba(255,255,255,0.6)) drop-shadow(0 25px 30px rgba(0,0,0,0.35))"
                  : "drop-shadow(0 25px 25px rgba(0,0,0,0.15))";
                const repel =
                  revealed && hoveredIndex !== -1 && !hovered ? (i < hoveredIndex ? -90 : i > hoveredIndex ? 90 : 0) : 0;

              return (
                <Link
                  key={cluster.id}
                  href={cluster.href}
                  onMouseEnter={() => {
                    setHoveredCluster(cluster.id);
                    setCursorRich({
                      title: <ScriptAccentText text={cluster.title} scriptWords={cluster.scriptWords} />,
                      category: cluster.category,
                    });
                  }}
                  onMouseMove={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const px = (e.clientX - rect.left) / rect.width - 0.5;
                    const py = (e.clientY - rect.top) / rect.height - 0.5;
                    setHoverTilt({ id: cluster.id, rx: py * -24, ry: px * 24 });
                  }}
                  onMouseLeave={() => {
                    setHoveredCluster(null);
                    setHoverTilt(null);
                    setCursorRich(null);
                  }}
                  className="absolute top-1/2 transition-[left,transform,filter] ease-out"
                  style={{
                    left,
                    transform: `translate(-50%, -50%) translateX(${stackOffsetX + repel}px) rotate(${stackRotate}deg) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(${scale})`,
                    filter: glow,
                    transitionDuration: staggering ? "700ms" : "250ms",
                    transitionDelay: staggering ? `${i * 90}ms` : "0ms",
                    zIndex: hovered ? 30 : revealed ? 10 : clusters.length - i,
                  }}
                >
                  <div className={cluster.box}>
                    {cluster.images.map((img, idx) => (
                      <Image key={idx} src={img.src} alt={cluster.title} width={640} height={640} className={img.className} />
                    ))}
                  </div>
                </Link>
              );
            });
            })()}
          </div>
        </section>
      </div>
    </main>
  );
}

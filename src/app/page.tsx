"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { setCursorLabel, setCursorRich, setCursorStyled, ScriptAccentText } from "@/components/CustomCursor";
import { triggerProjectTransition } from "@/components/ProjectTransitionOverlay";
import HeroImageTrail from "@/components/HeroImageTrail";
import HoverVideo from "@/components/HoverVideo";
import { PROJECTS_ID } from "@/components/Nav";
import Footer from "@/components/Footer";

const clusters = [
  {
    id: "fashion-archive",
    href: "/creative#fashion-archive",
    title: "Fashion Archive",
    scriptWords: [{ index: 1 }],
    category: "MY STYLE DIARY",
    box: "w-28 sm:w-32",
    images: [{ src: "/images/creative/fashion-archive.png", className: "w-full h-auto" }],
  },
  {
    id: "website-redesign",
    href: "/creative#website-redesign",
    title: "Website Redesign",
    scriptWords: [{ index: 1, spaceBefore: "0.24em", spaceAfter: "-0.1em" }],
    category: "HIGHLIGHTING KTP CULTURE",
    box: "w-44 sm:w-52",
    images: [{ src: "/images/creative/ktp-website.png", className: "w-full h-auto" }],
  },
  {
    id: "merch-design",
    href: "/creative#merch-designs",
    title: "Merch Design",
    scriptWords: [{ index: 1, spaceBefore: "0.24em", spaceAfter: "-0.1em" }],
    category: "GRAPHIC DESIGN",
    box: "relative w-32 sm:w-36 h-24 sm:h-28",
    images: [
      { src: "/images/creative/ktp-hoodie.png", className: "absolute left-0 top-4 w-20 sm:w-24 h-auto -rotate-6" },
      { src: "/images/creative/ktp-tee.png", className: "absolute right-0 top-0 w-16 sm:w-20 h-auto rotate-6" },
    ],
  },
];

const STICKER_ROTATE = [-8, 4, 9];


const projects = [
  {
    label: "IBM Maximo",
    href: "/ibm",
    title: <>AI Data Visualizations for Fortune 500 Asset Management</>,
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
    image: "/images/selfserve/staff-analytics.png",
    inset: { width: 2880, height: 2048 },
    imageBg: "bg-[#B2BE9E]",
    dots: true,
    color: "#B2BE9E",
    cursor: "View Now",
    isLogo: false,
  },
  {
    label: "CineCircle",
    href: "/cinecircle",
    title: <>Expressing Authentic Film Discussions for South Asian Audiences</>,
    image: "/images/cinecircle/thumbnail.png",
    inset: { width: 1387, height: 866, size: "w-[85%]", hover: "group-hover/img:scale-105" },
    imageBg: "bg-[#FCEEEB]",
    dots: true,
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
  const clusterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = clusterRef.current;
    if (!el) return;
    // The cards sit under Featured Projects until it scrolls off them, so an IntersectionObserver
    // would fire on load. Fan them out once Featured's bottom edge has cleared most of the row.
    const check = () => {
      const featuredBottom = document.getElementById(PROJECTS_ID)?.getBoundingClientRect().bottom ?? 0;
      const r = el.getBoundingClientRect();
      if (featuredBottom < r.top + r.height * 0.7) {
        setRevealed(true);
        window.removeEventListener("scroll", check);
      }
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, []);

  const visibleProjects = projects.filter((project) => !project.hidden);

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
      {/* Two columns: the intro stays pinned on the left while the projects scroll by on the right. */}
      <section
        id={PROJECTS_ID}
        className="relative z-10 -mt-20 isolate bg-white rounded-b-[2rem] shadow-[0_20px_40px_-20px_rgba(0,0,0,0.2)] grid grid-cols-1 md:grid-cols-[2fr_3fr] pb-24 md:pb-36"
      >
        <div className="relative isolate overflow-hidden md:sticky md:top-0 md:h-screen flex flex-col justify-start px-10 pt-32 pb-12 md:pt-36 md:pb-0">
          {/* Dots fade softly into the white toward the projects. */}
          <div
            aria-hidden
            className="dot-field -z-10"
            style={{
              ["--dot-color" as string]: "rgba(0, 0, 0, 0.14)",
              ["--dot-fade" as string]: "linear-gradient(to right, black 45%, transparent 100%)",
            }}
          />
          {/* The text is excluded from the trail, so the photos only follow the cursor in the open space around it. */}
          <HeroImageTrail />
            <div data-trail-exclude className="intro-slide-up relative z-10 flex flex-col items-start">
              <h1 className="font-serif text-2xl lg:text-[28px] leading-[1.2] mb-1">
                <span className="intro-reveal-x inline-block" style={{ animationDelay: "0.05s", animationFillMode: "backwards" }}>
                  Hello, I&apos;m <span className="text-neutral-900 text-xl sm:text-2xl align-top">. ݁₊ ୨୧˚.</span>{" "}
                  <span className="font-script font-normal text-3xl sm:text-4xl align-top">Rowen</span>
                </span>
              </h1>
              <p className="font-serif text-2xl lg:text-[28px] leading-[1.35] text-neutral-800 max-w-3xl">
                <span className="intro-reveal-x inline-block text-balance" style={{ animationDelay: "0.18s", animationFillMode: "backwards" }}>
                  I&apos;m a product designer and
                </span>
                <br />
                <span className="intro-reveal-x inline-block text-balance" style={{ animationDelay: "0.3s", animationFillMode: "backwards" }}>
                  I design products from concept to code{" "}
                  <span className="text-neutral-900 text-xl sm:text-2xl">₊.</span>
                </span>
              </p>
            </div>
            <div data-trail-exclude className="intro-slide-up relative z-10 mt-5 text-base text-neutral-500 space-y-2" style={{ animationDelay: "0.55s" }}>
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
        </div>

        {/* The projects in a plain column, so they can all be skimmed with a normal scroll. */}
        <div className="flex flex-col gap-10 px-10 pt-6 md:pt-28">
          {visibleProjects.map((project, i) => {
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

            return (
              <div
                key={project.label}
                className={`rounded-md bg-white border border-neutral-200 shadow-[0_6px_16px_-10px_rgba(0,0,0,0.18)] p-3 ${i === 0 ? "intro-slide-up" : ""}`}
                style={i === 0 ? { animationDelay: "0.75s" } : undefined}
              >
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
                  className={`group/img relative isolate overflow-hidden rounded-sm aspect-[16/10] flex items-center justify-center ${project.imageBg}`}
                >
                  {project.dots && <div aria-hidden className="dot-field -z-10" style={{ ["--dot-fade" as string]: "none", ["--dot-color" as string]: "rgba(255, 255, 255, 0.7)" }} />}
                  {media}
                </Link>
                <div className="px-3 pt-4 pb-2">
                  <p className="text-sm text-neutral-500 mb-0.5">{project.label}</p>
                  <h3 className="text-lg sm:text-xl font-medium leading-snug">{project.title}</h3>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Curious note + footer: one green block pinned to the bottom of the viewport, so the
          projects section slides up off it like a drawer. */}
      <div className="sticky bottom-0 z-0 isolate bg-olive text-white">
        <div aria-hidden className="dot-field dot-field-light -z-10" />
        {/* A note on ruled paper, tipped slightly, with the creative pieces stuck along its bottom
            edge like die-cut stickers. They pop on once the projects have slid off them. */}
        <section className="px-6 sm:px-10 pt-14">
          <div className="relative mx-auto max-w-lg">
            {/* Ruled paper: every text line is one 32px row, and each row's rule sits just under
                the baseline. The padding is whole rows, so the rules always land under the text. */}
            <div
              className="relative -rotate-2 rounded-lg bg-white px-8 pt-8 pb-24 text-neutral-800 shadow-[0_24px_50px_-20px_rgba(0,0,0,0.45)]"
              style={{
                backgroundImage:
                  "linear-gradient(to bottom, transparent 24px, rgba(106,112,64,0.12) 24px, rgba(106,112,64,0.12) 25px, transparent 25px)",
                backgroundSize: "100% 32px",
              }}
            >
              <h2 className="sr-only">Curious about my creative works?</h2>
              <p className="font-serif text-base sm:text-lg leading-8">
                Outside of case studies, I make games, brands,
                <br className="hidden sm:block" /> posters, and merch for the orgs I love.{" "}
                <Link href="/creative" className="whitespace-nowrap text-olive underline decoration-olive/40 underline-offset-4 hover:decoration-olive">
                  See them all ↗
                </Link>
              </p>
            </div>
            <div ref={clusterRef} className="relative -mt-16 h-40 flex items-end justify-center gap-2 sm:gap-6">
              {clusters.map((cluster, i) => {
                const hovered = hoveredCluster === cluster.id;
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
                    onMouseLeave={() => {
                      setHoveredCluster(null);
                      setCursorRich(null);
                    }}
                    className="relative block"
                    style={{
                      transform: revealed
                        ? `rotate(${hovered ? 0 : STICKER_ROTATE[i]}deg) translateY(${hovered ? -10 : 0}px) scale(${hovered ? 1.12 : 1})`
                        : `rotate(${STICKER_ROTATE[i] * 2}deg) translateY(30px) scale(0.6)`,
                      opacity: revealed ? 1 : 0,
                      transition: settled
                        ? "transform 250ms cubic-bezier(0.34, 1.56, 0.64, 1)"
                        : `transform 600ms cubic-bezier(0.34, 1.56, 0.64, 1) ${i * 110}ms, opacity 300ms ease ${i * 110}ms`,
                      zIndex: hovered ? 10 : 1,
                      // A thick white edge around the cut-out, then a soft drop shadow: a sticker.
                      filter:
                        "drop-shadow(2px 0 0 #fff) drop-shadow(-2px 0 0 #fff) drop-shadow(0 2px 0 #fff) drop-shadow(0 -2px 0 #fff) drop-shadow(0 10px 14px rgba(0,0,0,0.3))",
                    }}
                  >
                    <div className={cluster.box}>
                      {cluster.images.map((img, idx) => (
                        <Image key={idx} src={img.src} alt={cluster.title} width={640} height={640} className={img.className} />
                      ))}
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
        <Footer embedded />
      </div>
    </main>
  );
}

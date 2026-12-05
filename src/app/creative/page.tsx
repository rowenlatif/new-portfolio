"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { ScriptAccentText, setCursorRich } from "@/components/CustomCursor";
import KtpInstagramPhone from "@/components/KtpInstagramPhone";
import FlipBook from "@/components/FlipBook";
import { cineCircleBrandbook, selfServeBrandbook } from "@/components/brandbooks";
import { useLightbox, ZoomTrigger, type LightboxImage } from "@/components/Lightbox";

/* Pill link in the style of the case studies' "View GitHub →" buttons, with an icon up front.
   Without an href it renders greyed out. */
function PillLink({ href, icon, text, label }: { href?: string; icon: ReactNode; text: string; label: string }) {
  const content = (
    <>
      {icon}
      {text}
    </>
  );
  const base = "inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm";
  if (!href) {
    return (
      <span
        role="link"
        aria-disabled="true"
        aria-label={`${label} (coming soon)`}
        data-cursor-plain
        className={`${base} border-neutral-200 text-neutral-400 select-none`}
      >
        {content}
      </span>
    );
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className={`${base} border-neutral-300 text-neutral-800 hover:bg-neutral-100 transition-colors`}
    >
      {content}
    </a>
  );
}

function GithubIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 .5C5.73.5.5 5.73.5 12c0 5.08 3.29 9.39 7.86 10.91.57.1.78-.25.78-.55 0-.27-.01-1.17-.02-2.12-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.75 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.56-.29-5.26-1.28-5.26-5.7 0-1.26.45-2.29 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .96-.31 3.15 1.18a10.9 10.9 0 0 1 5.74 0c2.19-1.49 3.15-1.18 3.15-1.18.62 1.59.23 2.76.11 3.05.74.8 1.18 1.83 1.18 3.09 0 4.43-2.7 5.41-5.27 5.7.41.36.78 1.07.78 2.16 0 1.56-.01 2.82-.01 3.2 0 .3.2.66.79.55A10.51 10.51 0 0 0 23.5 12C23.5 5.73 18.27.5 12 .5Z" />
    </svg>
  );
}

function LinkIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M10 13a5 5 0 0 0 7.07 0l2.83-2.83a5 5 0 0 0-7.07-7.07L11.5 4.5" />
      <path d="M14 11a5 5 0 0 0-7.07 0L4.1 13.83a5 5 0 0 0 7.07 7.07L12.5 19.5" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.75" fill="currentColor" stroke="none" />
    </svg>
  );
}

// The posts I designed for @ktpneu, shown as the only posts on a mock profile
const graphicDesignPosts = [
  "https://www.instagram.com/p/DbrXBE9EeJv/",
  "https://www.instagram.com/p/DXdYSe1je_G/",
  "https://www.instagram.com/p/DTRLqIFgR1p/",
  "https://www.instagram.com/p/DcRc2rXltw9/",
  "https://www.instagram.com/p/Dclvf8hjxED/",
];

const img = (src: string, alt: string, width: number, height: number): LightboxImage => ({
  src: `/images/creative/${src}`,
  alt,
  width,
  height,
});

const fashionImages = [
  img("fashion-archive-phone-1.png", "Fashion Archive outfit details screen", 966, 1957),
  img("fashion-archive-phone-2.png", "Fashion Archive clothing tag screen", 966, 1957),
  img("fashion-archive-phone-3.png", "Fashion Archive log an outfit screen", 966, 1957),
  img("fashion-archive-phone-4.png", "Fashion Archive profile closet screen", 952, 1957),
];
const FASHION_TILE_HOVERS = ["hover:-rotate-2", "hover:rotate-2", "hover:rotate-2", "hover:-rotate-2"];

// Reading order in the lightbox: poster, the four tiles, then the tall illustration and menu.
const nodiImages = [
  img("nodi-poster.png", "NODI poster", 4697, 6230),
  img("nodi-tile-5.png", "NODI brand detail", 3555, 2032),
  img("nodi-tile-2.png", "NODI brand detail", 3555, 2032),
  img("nodi-tile-1.png", "NODI brand detail", 3555, 2032),
  img("nodi-tile-3.png", "NODI brand detail", 3555, 2032),
  img("nodi-tile-4.png", "NODI brand illustration", 3558, 6230),
  img("nodi-menu.png", "NODI menu design", 3558, 6230),
];
const NODI_TILE_HOVERS = ["hover:-rotate-3", "hover:rotate-3", "hover:-rotate-3", "hover:rotate-3"];

const merchImages = [
  img("ktp-hoodie.png", "Kappa Theta Pi hoodie merch", 441, 452),
  img("ktp-shirts-photo.png", "Kappa Theta Pi members wearing merch", 1458, 1454),
  img("ktp-tee.png", "Kappa Theta Pi t-shirt merch", 5708, 5708),
];

const sidebar = [
  {
    heading: "SIDEQUESTS",
    items: ["FASHION ARCHIVE", "NODI CAFE"],
  },
  {
    heading: "BRANDBOOKS",
    items: ["CINECIRCLE", "SELFSERVE"],
  },
  {
    heading: "KAPPA THETA PI",
    items: ["WEBSITE REDESIGN", "MERCH DESIGNS", "GRAPHIC DESIGN"],
  },
];

export default function CreativePage() {
  const fashion = useLightbox(fashionImages);
  const nodi = useLightbox(nodiImages);
  const merch = useLightbox(merchImages);

  return (
    <main className="flex-1 px-10 py-10 grid grid-cols-1 lg:grid-cols-[160px_1fr] gap-10">
      <aside className="hidden lg:block">
        <nav className="sticky top-[var(--sidebar-top)] transition-[top] duration-300 ease-out text-xs tracking-wide text-neutral-500 space-y-4">
          {sidebar.map((group, i) => (
            <div key={group.heading} className="intro-fade-up" style={{ animationDelay: `${0.5 + i * 0.06}s` }}>
              <p className="text-neutral-800 mb-1.5">{group.heading}</p>
              <div className="space-y-1 pl-3">
                {group.items.map((item) => (
                  <a key={item} href={`#${item.toLowerCase().replace(/[^a-z]+/g, "-")}`} className="block hover:text-neutral-900">
                    {item}
                  </a>
                ))}
              </div>
            </div>
          ))}
          <a
            href="#top"
            className="block pt-4 intro-fade-up hover:text-neutral-900"
            style={{ animationDelay: `${0.5 + sidebar.length * 0.06}s` }}
          >
            BACK TO THE TOP
          </a>
        </nav>
      </aside>

      <div id="top" className="scroll-mt-24">
        <div className="intro-slide-up relative w-full max-w-2xl mx-auto h-[160px] sm:h-[220px] mb-24 sm:mb-32">
          <div className="intro-reveal-x absolute inset-0" style={{ animationDelay: "0.05s" }}>
            <Image src="/images/creative/hero-heading.png" alt="A Look into my (creative) Work" fill className="object-contain" priority />
          </div>
        </div>

        <section id="fashion-archive" className="intro-slide-up mb-24 scroll-mt-24" style={{ animationDelay: "0.55s" }}>
          <h3 className="text-lg font-normal mb-2">Fashion Archive</h3>
          <p className="text-base text-neutral-500 max-w-md mb-4 text-pretty">
            A mini passion project I worked on while playing around with the new Claude Code and Figma MCP to
            keep track of all of my outfits, like my very own fashion diary!
          </p>
          <div className="flex gap-3 mb-6">
            <PillLink href="https://github.com/rowenlatif/fashion-archive" icon={<GithubIcon />} text="View GitHub" label="Fashion Archive GitHub repo" />
          </div>
          <div className="flex flex-col sm:flex-row sm:flex-wrap justify-center items-center gap-10 sm:gap-24 w-full">
            <video
              src="/videos/creative/fashion-archive-poc.mp4"
              aria-label="Fashion Archive proof-of-concept walkthrough"
              autoPlay
              loop
              muted
              playsInline
              controls
              className="h-[560px] sm:h-[720px] w-auto aspect-[1080/2156] rounded-[4.5rem] bg-black"
            />
            <div className="grid grid-cols-2 gap-8">
              {fashionImages.map((image, i) => (
                <ZoomTrigger
                  key={image.src}
                  onOpen={() => fashion.open(i)}
                  label={image.alt}
                  className={`transition-transform duration-300 ease-out ${FASHION_TILE_HOVERS[i]}`}
                >
                  <Image
                    src={image.src}
                    alt={image.alt}
                    width={image.width}
                    height={image.height}
                    sizes="180px"
                    className="h-[264px] sm:h-[344px] w-auto"
                  />
                </ZoomTrigger>
              ))}
            </div>
          </div>
          {fashion.element}
        </section>

        <section id="nodi-cafe" className="intro-slide-up mb-24 scroll-mt-24" style={{ animationDelay: "0.75s" }}>
          <h3 className="text-lg font-normal mb-2">NODI Cafe</h3>
          <p className="text-base text-neutral-500 max-w-xl mb-6">
            Branding a South Asian inspired coffee shop that I will be opening with my friends in Philly!
            &quot;Nodi&quot; means river in Bangla.
          </p>
          <div className="flex flex-col sm:flex-row sm:flex-wrap justify-center items-center gap-10 sm:gap-24 w-full">
            <ZoomTrigger
              onOpen={() => nodi.open(0)}
              label={nodiImages[0].alt}
              className="h-56 sm:h-80 w-auto aspect-[4697/6230] relative rounded-lg overflow-hidden transition-transform duration-300 ease-out hover:rotate-2"
            >
              <Image src={nodiImages[0].src} alt={nodiImages[0].alt} fill className="object-cover" />
            </ZoomTrigger>

            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {nodiImages.slice(1, 5).map((image, i) => (
                <ZoomTrigger
                  key={image.src}
                  onOpen={() => nodi.open(i + 1)}
                  label={image.alt}
                  className={`w-32 sm:w-48 relative aspect-[3555/2032] rounded-lg overflow-hidden transition-transform duration-300 ease-out ${NODI_TILE_HOVERS[i]}`}
                >
                  <Image src={image.src} alt={image.alt} fill className="object-cover" />
                </ZoomTrigger>
              ))}
            </div>

            <div className="flex gap-4">
              {nodiImages.slice(5).map((image, i) => (
                <ZoomTrigger
                  key={image.src}
                  onOpen={() => nodi.open(i + 5)}
                  label={image.alt}
                  className={`h-56 sm:h-80 w-auto aspect-[3558/6230] relative rounded-lg overflow-hidden transition-transform duration-300 ease-out ${i === 0 ? "hover:rotate-2" : "hover:-rotate-2"}`}
                >
                  <Image src={image.src} alt={image.alt} fill className="object-cover" />
                </ZoomTrigger>
              ))}
            </div>
          </div>
          {nodi.element}
        </section>

        {/* Both books side by side */}
        <section id="brandbooks" className="pt-16 mb-24 scroll-mt-24">
          <p className="font-serif text-2xl mb-2">Brandbooks</p>
          <p className="text-base text-neutral-500 max-w-xl mb-10 text-pretty">
            Every product I design gets a brand to match. These books capture the identities I built for
            CineCircle, a social app for Indian cinema fans, and SelfServe, an AI-powered operations
            platform for boutique hotels, so anyone building on them can speak the same visual language.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 md:gap-10">
            <div id="cinecircle" className="scroll-mt-24">
              <h3 className="text-lg font-normal mb-3 text-center text-neutral-500">CineCircle</h3>
              <FlipBook pages={cineCircleBrandbook} alt="CineCircle brandbook" />
            </div>
            <div id="selfserve" className="scroll-mt-24">
              <h3 className="text-lg font-normal mb-3 text-center text-neutral-500">SelfServe</h3>
              <FlipBook pages={selfServeBrandbook} alt="SelfServe brandbook" />
            </div>
          </div>
        </section>

        <section id="website-redesign" className="mb-24 scroll-mt-24">
          <p className="font-serif text-2xl mb-2">Kappa Theta Pi</p>
          <h3 className="text-lg font-normal mb-2">Website Redesign</h3>
          <p className="text-base text-neutral-500 max-w-xl mb-4">
            As VP of Marketing, it was imperative that I refreshed our very outdated website because this was
            a very common entry point for many prospective members. First impressions matter!
          </p>
          <div className="flex gap-3 mb-6">
            <PillLink href="https://github.com/ktpNortheastern/ktpwebsite" icon={<GithubIcon />} text="View GitHub" label="Kappa Theta Pi website GitHub repo" />
            <PillLink icon={<LinkIcon />} text="Visit Site" label="Live site" />
          </div>
          <div
            className="relative w-full max-w-xl h-56 sm:h-72 mx-auto cursor-none"
            onMouseEnter={() =>
              setCursorRich({
                title: (
                  <ScriptAccentText
                    text="Link Coming Soon"
                    scriptWords={[
                      { index: 0 },
                      { index: 1, spaceAfter: "-0.16em" },
                      { index: 2, spaceBefore: "0.24em", spaceAfter: "-0.1em" },
                    ]}
                  />
                ),
                category: "KTP WEBSITE REDESIGN",
              })
            }
            onMouseLeave={() => setCursorRich(null)}
          >
            <Image
              src="/images/creative/ktp-website.png"
              alt="Kappa Theta Pi website redesign"
              fill
              className="object-contain transition-transform duration-500 ease-out hover:scale-125"
            />
          </div>
        </section>

        <section id="merch-designs" className="mb-24 scroll-mt-24">
          <h3 className="text-lg font-normal mb-2">Merch Design</h3>
          <p className="text-base text-neutral-500 max-w-xl mb-6">
            My favorite part of holding a design leadership position was creating fun, unique merch for the
            entire org and seeing it come to life!
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-10">
            <ZoomTrigger
              onOpen={() => merch.open(0)}
              label={merchImages[0].alt}
              className="w-56 sm:w-80 shrink-0 -rotate-6 transition-transform duration-300 ease-out hover:-rotate-12"
            >
              <Image
                src={merchImages[0].src}
                alt={merchImages[0].alt}
                width={441}
                height={452}
                className="w-full h-auto drop-shadow-xl"
              />
            </ZoomTrigger>
            <ZoomTrigger
              onOpen={() => merch.open(1)}
              label={merchImages[1].alt}
              className="relative w-40 sm:w-56 aspect-[3/4] shrink-0 rounded-lg overflow-hidden drop-shadow-2xl"
            >
              <Image src={merchImages[1].src} alt={merchImages[1].alt} fill className="object-cover" />
            </ZoomTrigger>
            <ZoomTrigger
              onOpen={() => merch.open(2)}
              label={merchImages[2].alt}
              className="w-36 sm:w-48 shrink-0 rotate-6 transition-transform duration-300 ease-out hover:rotate-12"
            >
              <Image
                src={merchImages[2].src}
                alt={merchImages[2].alt}
                width={600}
                height={600}
                className="w-full h-auto drop-shadow-xl"
              />
            </ZoomTrigger>
          </div>
          {merch.element}
        </section>

        <section id="graphic-design" className="scroll-mt-24">
          <h3 className="text-lg font-normal mb-2">Graphic Design</h3>
          <p className="text-base text-neutral-500 max-w-xl mb-4">
            Social media is where I get to have the most fun with KTP&apos;s brand! I create all of our
            graphics from scratch in Figma, experimenting with different visual directions while keeping
            everything rooted in the techy, web-inspired identity I built for the org.
          </p>
          <div className="flex gap-3 mb-6">
            <PillLink href="https://www.instagram.com/ktpneu/" icon={<InstagramIcon />} text="View Instagram" label="Kappa Theta Pi Instagram" />
          </div>
          <div className="flex justify-center py-6">
            <KtpInstagramPhone posts={graphicDesignPosts} />
          </div>
        </section>
      </div>
    </main>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { setCursorLabel, setCursorStyled } from "@/components/CustomCursor";
import ScrollProgress from "@/components/ScrollProgress";
import IbmTableToChart from "@/components/IbmTableToChart";
import { TeamReaction } from "@/components/IbmPlaybackStats";
import IbmBookshelf from "@/components/IbmBookshelf";
import BlueSweepText from "@/components/BlueSweepText";

// IBM's brand blue; the next-project hover uses it too (text-[#0f62fe]).
const IBM_BLUE = "#0f62fe";

const tags = ["Web / Mobile", "Case Study", "Shipped"];

const meta = [
  { label: "Role", value: ["Sole Product Designer"] },
  { label: "Team", value: ["Project Manager", "Design Lead", "Engineers"] },
  { label: "Timeline", value: ["Aug 2026 – Dec 2026"] },
  { label: "Skills", value: ["Figma", "FigmaMake", "BOB"] },
];

// Two-by-two grid; each photo tilts slightly on hover. On phones the photos
// stack in a single column.
const photos = [
  {
    src: "/images/ibm/photo-1.jpg",
    alt: "Rowen taking a mirror selfie in an IBM office elevator",
    caption: "Elevator selfies are mandatory",
    position: "object-[37%_50%]",
  },
  {
    src: "/images/ibm/photo-2.jpg",
    alt: "Rowen with two fellow interns under the IBM sign",
    caption: "From fellow KTP brothers to my co-op co-workers!",
  },
  {
    src: "/images/ibm/photo-3.jpg",
    alt: "Interns eating lunch together on the office terrace",
    caption: "Lunch breaks with the other design co-op girlies",
  },
  {
    src: "/images/ibm/photo-4.jpg",
    alt: "IBM racing simulator in front of a large track display",
    caption: "Taking a quick break to test out the racing sim at the Innovation Studio",
  },
];

export default function IbmPage() {
  return (
    <main className="flex-1 px-6 sm:px-10 lg:pl-24 lg:pr-20 xl:pl-32 xl:pr-28 py-10">
      <ScrollProgress color={IBM_BLUE} />

      {/* Inset by the width of the contents column other case studies have (140px + 40px gap), on both sides */}
      <div id="top" className="lg:px-[180px]">
        {/* Hero banner — the clip carries its own grey ground; the box matches it so no seam shows while it loads */}
        <div className="relative w-full h-[220px] sm:h-[320px] lg:h-[420px] rounded-sm overflow-hidden bg-[#f5f5f5] mb-10">
          <video
            src="/videos/ibm/ibm-logo.mp4"
            autoPlay
            loop
            muted
            playsInline
            aria-label="Animated IBM logo"
            className="absolute inset-0 w-full h-full object-cover"
          />
        </div>

        {/* Title / meta */}
        <section className="mb-20">
          <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
            <div>
              <h1 className="font-serif text-3xl mb-3">IBM Maximo AI Assistant</h1>
              <div className="flex flex-wrap gap-2">
                {tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-full bg-[#edf5ff] px-3 py-1 text-xs text-[#0f62fe]"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
            <span
              role="link"
              aria-disabled="true"
              onMouseEnter={() => setCursorStyled("Coming Soon", "LIVE DEMO")}
              onMouseLeave={() => setCursorLabel(null)}
              className="rounded-full border border-neutral-300 px-4 py-1.5 text-sm text-neutral-400 select-none"
            >
              Visit Demo →
            </span>
          </div>

          <p className="text-sm text-neutral-500 leading-relaxed max-w-3xl mb-10">
            Designing agentic AI experiences for asset management. As the sole Product Designer on data
            visualization for IBM Maximo, I owned the experience from early exploration through final
            handoff to engineering.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 border-t border-neutral-200 pt-8">
            {meta.map((m) => (
              <div key={m.label}>
                <p className="text-xs text-neutral-400 mb-2">{m.label}</p>
                <div className="space-y-0.5">
                  {m.value.map((v) => (
                    <p key={v} className="text-sm text-neutral-900">
                      {v}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Mission */}
        <section className="pt-10 sm:pt-14 mb-32 sm:mb-40">
          <div className="flex flex-col md:flex-row md:justify-between gap-8 md:gap-16">
            <div className="md:w-[44%] shrink-0">
              <p className="text-xs tracking-wide text-[#0f62fe] mb-3">THE PROBLEM</p>
              <h2 className="font-serif text-2xl sm:text-3xl leading-snug text-balance">
                Maximo Assistant answered in flat tables, leaving maintenance teams to dig through
                operational data that was{" "}
                <BlueSweepText>slow</BlueSweepText> to scan,{" "}
                <BlueSweepText delay={450}>hard</BlueSweepText> to compare, and{" "}
                <BlueSweepText delay={900}>inefficient</BlueSweepText> to act on.
              </h2>
            </div>
            {/* Tables into charts, illustrated with made-up data in Carbon's style.
                md:pt-7 clears THE PROBLEM label so it starts level with the heading. */}
            <div className="md:w-[48%] md:pt-7">
              <IbmTableToChart />
            </div>
          </div>
        </section>

        {/* Reading */}
        <section className="mb-32 sm:mb-40">
          <div className="max-w-2xl mb-10">
            <p className="text-xs tracking-wide text-[#0f62fe] mb-3">ON MY DESK</p>
            <h2 className="font-serif text-2xl sm:text-3xl leading-snug text-balance mb-6">
              Learning the language of data visualization
            </h2>
            <p className="text-sm text-neutral-500 leading-relaxed text-pretty">
              I came into this role with no background in data visualization. Alongside my manager and
              everyone at IBM who&apos;s been so generous with their time, Edward R. Tufte&apos;s{" "}
              <em>The Visual Display of Quantitative Information</em> gave me the fundamentals, and the
              vocabulary to put what I was seeing into words.
            </p>
          </div>

          <IbmBookshelf />
        </section>

        {/* Business impact, and the rapid prototyping with Bob that got it there */}
        <section className="mb-32 sm:mb-40">
          <div className="max-w-3xl">
            <p className="text-xs tracking-wide text-[#0f62fe] mb-3">BUSINESS IMPACT</p>
            {/* The Playback in one line, the key facts swept blue like the problem statement */}
            <h2 className="font-serif text-2xl sm:text-3xl leading-snug text-balance mb-6">
              <BlueSweepText>Prototyping rapidly with Bob</BlueSweepText>, I brought working concepts to a
              mid-project Playback for{" "}
              <span className="whitespace-nowrap"><BlueSweepText delay={450}>80+ people</BlueSweepText></span> across the AI
              team, with VPs in the room. Afterwards, the client{" "}
              <BlueSweepText delay={900}>asked for my slide decks</BlueSweepText>.
            </h2>
            <p className="max-w-2xl text-sm text-neutral-500 leading-relaxed text-pretty">
              Building with Bob let me go from idea to interactive prototype fast enough to test, refine,
              and test again, so instead of static mockups, the room saw real interactions. It was one of
              the most visible moments of my time at IBM, and the feedback that came back said it best:
              this was exactly what a big university client, and other customers, had been asking for.
            </p>
          </div>

          {/* The team's reaction */}
          <div className="py-16 sm:py-20">
            <TeamReaction>
              <Image
                src="/images/ibm/team-feedback.png"
                alt="Slack message: “this is great! this is exactly what big university client (and other) customers have been asking for!” with two heart reactions"
                width={572}
                height={122}
                className="w-full h-auto rounded-xl"
              />
            </TeamReaction>
          </div>

          <figure>
            <Image
              src="/images/ibm/playback-cover-blurred.png"
              alt="Playback cover slide: Data visualization for Maximo Assistant, a mid-project check-in on making operational patterns easier to see, understand, and explore"
              width={1333}
              height={747}
              sizes="(min-width: 1024px) 80vw, 90vw"
              className="w-full h-auto rounded-xl border border-neutral-200"
            />
            <figcaption className="py-3 text-center text-xs text-neutral-500">
              The cover of my Playback deck, presented November 2
            </figcaption>
          </figure>
        </section>

        {/* In progress */}
        <section className="mb-24">
          <div className="max-w-2xl mx-auto text-center mb-12 sm:mb-16">
            <p className="text-xs tracking-wide text-[#0f62fe] mb-3">IN THE WORKS</p>
            <h2 className="font-serif text-2xl sm:text-3xl mb-4">A look inside my time at IBM</h2>
            <p className="text-sm text-neutral-500 leading-relaxed">
              If you&apos;d like to see the full case study, feel free to reach out at{" "}
              <a href="mailto:rowenlatif@gmail.com" className="font-semibold text-neutral-900 hover:text-[#0f62fe] transition-colors">
                rowenlatif@gmail.com
              </a>
              . In the meantime, here are a few moments from my time on the team so far.
            </p>
          </div>

          {/* Same tile size as the SelfServe and CineCircle team photos, two rows of two */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {photos.map((photo, i) => (
              <figure key={photo.src} className="relative w-full h-[260px] sm:h-[380px] rounded-md overflow-hidden">
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes="(min-width: 640px) 45vw, 90vw"
                  className={`object-cover ${photo.position ?? "object-center"}`}
                  priority={i < 2}
                />
                {/* Keeps the white caption legible on bright shots */}
                <div aria-hidden className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/40 to-transparent" />
                <figcaption className="absolute bottom-3 inset-x-4 text-center text-xs text-white/90">
                  {photo.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* Next in collection */}
        <section className="mb-10 py-10 flex justify-center">
          <Link
            href="/selfserve"
            className="group inline-flex items-stretch gap-4 w-fit rounded-[3px] border-[0.5px] border-neutral-200 bg-white pr-5 pb-3 transition-[transform,border-color] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-neutral-500 hover:rotate-1"
          >
            <div className="flex flex-col justify-center gap-2 py-[60px] pl-[50px]">
              <p className="text-xs text-neutral-400">SELFSERVE, 2026</p>
              <div className="relative">
                <h3 className="font-serif text-lg text-neutral-900">
                  AI-Powered Operations Platform
                  <br />
                  for Boutique Hotels
                </h3>
                <h3
                  aria-hidden
                  className="absolute inset-0 font-serif text-lg text-[#0f62fe] [clip-path:inset(0_100%_0_0)] transition-[clip-path] duration-500 ease-out group-hover:[clip-path:inset(0_0%_0_0)]"
                >
                  AI-Powered Operations Platform
                  <br />
                  for Boutique Hotels
                </h3>
              </div>
              <p className="text-xs text-neutral-500">Case Study / UX</p>
            </div>
            <div className="relative w-[201.5px] h-[206px] shrink-0 self-center">
              <Image
                src="/images/card-selfserve.png"
                alt="SelfServe preview"
                fill
                className="object-contain"
                loading="eager"
              />
            </div>
          </Link>
        </section>
      </div>
    </main>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { setCursorLabel, setCursorStyled } from "@/components/CustomCursor";
import ScrollProgress from "@/components/ScrollProgress";
import BackToTop from "@/components/BackToTop";
import IbmTableToChart from "@/components/IbmTableToChart";
import { TeamReaction } from "@/components/IbmPlaybackStats";
import IbmBookshelf from "@/components/IbmBookshelf";
import BlueSweepText from "@/components/BlueSweepText";
import IbmProjectPicker from "@/components/IbmProjectPicker";
import IbmAgentIdentity, { IbmAgentSizes } from "@/components/IbmAgentIdentity";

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

// Agent project: the two directions weighed for the identity
const agentOptions = [
  {
    kicker: "OPTION A",
    title: "A character mascot",
    body: "Friendly and memorable, but a face promises more understanding than the AI has, and one character can't show several agents at once.",
  },
  {
    kicker: "OPTION B",
    title: "A faceless presence",
    body: "Personality comes from movement instead, and the form can split apart to show agents working in parallel. This is the direction I took.",
  },
];

const agentDecisions = [
  {
    title: "Built from the eight bars",
    body: "Eight horizontal bands borrow the rhythm and negative space of IBM's logo.",
  },
  {
    title: "Separation means delegation",
    body: "The form splits as agents take on work and rejoins as their findings come together.",
  },
  {
    title: "Calm by default",
    body: "Quiet at rest and expressive only when something is happening, with a reduced-motion mode.",
  },
];

// Heads each project's container on the page, matching its picker box
function ProjectBanner({ index, label, title }: { index: string; label: string; title: string }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-neutral-200 pb-5">
      <p className="text-xs tracking-wide text-[#0f62fe]">
        <span className="text-neutral-400 mr-2">{index}</span>
        {label}
      </p>
      <p className="font-serif text-lg text-neutral-900">{title}</p>
    </div>
  );
}

export default function IbmPage() {
  return (
    <main className="flex-1 overflow-x-clip px-6 sm:px-10 lg:pl-24 lg:pr-20 xl:pl-32 xl:pr-28 py-10">
      <ScrollProgress color={IBM_BLUE} />
      <BackToTop />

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
        <section className="pb-10 sm:pb-14">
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
            Designing agentic AI experiences for asset management. At IBM Maximo I worked on two
            projects: as the sole Product Designer on data visualization for Maximo Assistant, I owned the
            experience from early exploration through final handoff to engineering. Alongside it, I explored
            a speculative brand and motion identity for the Assistant&apos;s AI agents.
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

          {/* Two projects in one case study; each box jumps to its part of the page */}
          <IbmProjectPicker />
        </section>

        {/* Everything under the picker sits on the hero clip's grey, bled to the
            full viewport width and down through main's bottom padding */}
        <div className="flow-root relative isolate pt-16 sm:pt-20 before:absolute before:-z-10 before:top-0 before:-bottom-10 before:-left-[100vw] before:-right-[100vw] before:bg-[#f5f5f5]">

          {/* Project 01: data visualization — problem, desk and business impact in one container */}
          <div
            id="data-viz"
            className="scroll-mt-8 rounded-lg border border-neutral-200 bg-white px-6 sm:px-12 lg:px-14 pt-10 sm:pt-12 pb-6 sm:pb-8 mb-24 sm:mb-32"
          >
            <ProjectBanner index="01" label="DATA VISUALIZATION" title="Charts for Maximo Assistant" />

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
            <section>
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
              <div className="pt-16 sm:pt-20 pb-6 sm:pb-8">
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
            </section>
          </div>

          {/* Project 02: agentic AI — placeholder until the work is written up */}
          <div
            id="agentic-ai"
            className="scroll-mt-8 rounded-lg border border-neutral-200 bg-white px-6 sm:px-12 lg:px-14 py-10 sm:py-12 mb-24 sm:mb-32"
          >
            <ProjectBanner index="02" label="AGENTIC AI" title="A motion identity for Maximo's AI agents" />

            <div className="max-w-2xl pt-10 sm:pt-14 mb-20 sm:mb-24">
              <h2 className="font-serif text-2xl sm:text-3xl leading-snug text-balance mb-6">
                An abstract intelligence that comes alive through its movement
              </h2>
              <p className="text-sm text-neutral-500 leading-relaxed text-pretty mb-4">
                As Maximo Assistant grows into an agentic experience, with specialized agents investigating
                issues in the background, I explored how to give that intelligence a recognizable presence.
                Drawing on IBM&apos;s eight-bar logo and Studio Dumbar&apos;s motion work for OpenAI, the
                identity is built from eight independent bands of IBM Blue.
              </p>
              <p className="text-sm text-neutral-500 leading-relaxed text-pretty">
                Parts of this work are confidential, so I&apos;m sharing the thinking rather than the final
                screens. If you&apos;d like a walkthrough of the full prototype, reach out at{" "}
                <a href="mailto:rowenlatif@gmail.com" className="font-semibold text-neutral-900 hover:text-[#0f62fe] transition-colors">
                  rowenlatif@gmail.com
                </a>
                .
              </p>
            </div>

            {/* The big decision: a character, or a presence */}
            <section className="mb-20 sm:mb-24">
              <div className="max-w-2xl mb-8">
                <p className="text-xs tracking-wide text-[#0f62fe] mb-3">IDEATION</p>
                <h2 className="font-serif text-2xl sm:text-3xl leading-snug text-balance mb-4">
                  A mascot with a face, or a presence without one?
                </h2>
                <p className="text-sm text-neutral-500 leading-relaxed text-pretty">
                  A character would be friendly and memorable. A faceless presence, closer to Siri&apos;s
                  orb, would let motion do the talking.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {agentOptions.map((o) => (
                  <div key={o.title} className="rounded-lg border border-neutral-200 bg-white p-6 sm:p-7">
                    <p className="text-xs tracking-wide text-neutral-400 mb-3">{o.kicker}</p>
                    <h3 className="font-serif text-xl text-neutral-900 mb-3">{o.title}</h3>
                    <p className="text-sm text-neutral-500 leading-relaxed text-pretty">{o.body}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Decisions that followed from going abstract */}
            <section className="mb-20 sm:mb-24">
              <div className="max-w-2xl mb-8">
                <p className="text-xs tracking-wide text-[#0f62fe] mb-3">SOLUTION</p>
                <h2 className="font-serif text-2xl sm:text-3xl leading-snug text-balance">
                  Personality through motion
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-10 gap-y-8">
                {agentDecisions.map((d, i) => (
                  <div key={d.title}>
                    <p className="text-xs text-neutral-400 mb-2">0{i + 1}</p>
                    <h3 className="text-sm font-medium text-neutral-900 mb-2">{d.title}</h3>
                    <p className="text-sm text-neutral-500 leading-relaxed text-pretty">{d.body}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* A live take on the motion study */}
            <section className="mb-20 sm:mb-24">
              <div className="max-w-2xl mb-8">
                <p className="text-xs tracking-wide text-[#0f62fe] mb-3">DESIGN</p>
                <h2 className="font-serif text-2xl sm:text-3xl leading-snug text-balance mb-4">
                  Six states, one request
                </h2>
                <p className="text-sm text-neutral-500 leading-relaxed text-pretty">
                  Step through each state, or play the full sequence on a simulated request.
                </p>
              </div>
              <IbmAgentIdentity />
            </section>

            {/* How it scales in the product; part of the DESIGN section above, so no eyebrow */}
            <section>
              <div className="max-w-2xl mb-8">
                <h3 className="font-serif text-xl sm:text-2xl leading-snug text-balance mb-4">
                  From a 24px icon to the full Assistant panel
                </h3>
                <p className="text-sm text-neutral-500 leading-relaxed text-pretty">
                  An enterprise identity has to work in a crowded navigation bar as well as on its own. I tested
                  the form at the three sizes Maximo needs, simplifying the motion as it gets smaller.
                </p>
              </div>
              <IbmAgentSizes />
            </section>
          </div>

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
      </div>
    </main>
  );
}

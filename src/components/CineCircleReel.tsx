"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { setCursorLabel, setCursorStyled } from "@/components/CustomCursor";

/* Competitive analysis as a slowly turning reel. The ring rotates and each
   bubble counter-rotates at the same rate so the marks stay upright.
   Logos are redrawn as SVG in the brand colours sampled from the mockup. */

const SIZE = 500; // reel diameter
const RING = 152; // distance from centre to each bubble centre
const BUBBLE = 112;

function Reddit() {
  return (
    <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden>
      <circle cx="24" cy="24" r="24" fill="#FF4500" />
      <circle cx="24" cy="27" r="13" fill="#fff" />
      <circle cx="19.5" cy="26" r="2.3" fill="#FF4500" />
      <circle cx="28.5" cy="26" r="2.3" fill="#FF4500" />
      <path
        d="M19 31.5c1.4 1.4 3.1 2 5 2s3.6-.6 5-2"
        stroke="#FF4500"
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="37" cy="14" r="3.4" fill="#fff" />
      <path d="M24 14.5 25.8 8l5.6 1.4" stroke="#fff" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <circle cx="24" cy="14.5" r="2.4" fill="#fff" />
    </svg>
  );
}

function Substack() {
  return (
    <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden>
      <rect width="48" height="48" rx="24" fill="#FF6718" />
      <rect x="15" y="14" width="18" height="2.8" fill="#fff" />
      <rect x="15" y="19.4" width="18" height="2.8" fill="#fff" />
      <path d="M15 24.8h18V35l-9-5-9 5V24.8Z" fill="#fff" />
    </svg>
  );
}

function RottenTomatoes() {
  return (
    <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden>
      <circle cx="24" cy="24" r="24" fill="#fff" />
      <circle cx="24" cy="25" r="16" fill="none" stroke="#FA330C" strokeWidth="3.2" />
      <path
        d="M20 7.5c2.6-1.6 6-1.4 8 .9-2.4 1.9-5.8 1.8-8-.9Z"
        fill="#FA330C"
      />
      <text
        x="24"
        y="31"
        textAnchor="middle"
        fontFamily="Helvetica, Arial, sans-serif"
        fontWeight="700"
        fontSize="14"
        fill="#FA330C"
      >
        RT
      </text>
    </svg>
  );
}

function Letterboxd() {
  return (
    <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden>
      <circle cx="24" cy="24" r="24" fill="#2B3339" />
      <circle cx="14" cy="24" r="6.4" fill="#FF8000" />
      <circle cx="24" cy="24" r="6.4" fill="#00E054" />
      <circle cx="34" cy="24" r="6.4" fill="#40BBF4" />
    </svg>
  );
}

function Joyraft() {
  return (
    <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden>
      <defs>
        <linearGradient id="joyraft" x1="4" y1="42" x2="44" y2="6" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#4E1CEC" />
          <stop offset="0.45" stopColor="#E0219B" />
          <stop offset="0.75" stopColor="#FF6A1F" />
          <stop offset="1" stopColor="#FFC83D" />
        </linearGradient>
      </defs>
      <circle cx="24" cy="24" r="24" fill="url(#joyraft)" />
      <path
        d="M30 13v16.5a7.5 7.5 0 1 1-7.5-7.5H26"
        stroke="#fff"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

function Beli() {
  return (
    <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden>
      <circle cx="24" cy="24" r="24" fill="#fff" />
      <text
        x="24"
        y="30"
        textAnchor="middle"
        fontFamily="Georgia, 'Times New Roman', serif"
        fontWeight="700"
        fontSize="16"
        fill="#134F5C"
      >
        beli
      </text>
    </svg>
  );
}

/* Side-panel copy, condensed from the team's annotated UI/branding teardowns
   in the research board, plus what came up in user interviews. Letterboxd and Joyraft are still placeholders.
   Screenshots live in /public/images/cinecircle/competitors. */
type Shot = {
  src: string;
  /** what the screen is */
  title: string;
  /** the annotation: what we noticed and why it mattered for CineCircle */
  note: string;
};
type Analysis = {
  name: string;
  Logo: () => React.JSX.Element;
  category: string;
  blurb: string;
  /** what interviewees said about this app (or the pattern it represents), paraphrased */
  voices?: string[];
  works: string[];
  gaps: string[];
  images: Shot[];
};

const shot = (file: string, title: string, note: string): Shot => ({
  src: `/images/cinecircle/competitors/${file}.png`,
  title,
  note,
});

const PLACEHOLDER = {
  works: ["Placeholder: what this app does well for film talk."],
  gaps: ["Placeholder: where the conversation falls through."],
  images: [] as Shot[],
};

const competitors: Analysis[] = [
  {
    name: "Reddit",
    Logo: Reddit,
    category: "Community forum",
    blurb:
      "Where film fans already go for threads and theories. Interviewees valued its authenticity but called it toxic, so we looked at which structures to keep and which to leave behind.",
    voices: [
      "A friend shared an unpopular positive opinion and was downvoted into the negatives.",
      "When someone replies to a thread, it “goes on and on and on.”",
      "Some subreddits switch languages, and it's easy to read more about a film than you wanted to.",
      "YouTube reviewers feel more connected; on Reddit, you don't know who's behind the screen.",
      "One fan only posts anonymously; another won't post at all, so as not to leave a “fingerprint” on a heated reaction.",
    ],
    works: [
      "Joining a community from the feed takes one tap.",
      "Posts pair a title with body text that expands when opened, a natural fit for longer reviews.",
      "Links, photos, videos, and polls are all available when posting, but stay out of the way.",
      "Topic chat rooms allow casual connection beyond threads.",
      "Achievements, streaks, karma, and a recognizable mascot make the app feel fun and personal.",
    ],
    gaps: [
      "Joined, suggested, and popular posts share one feed, which is noisy if you only want your own communities.",
      "The tops of screens are crowded with buttons and icons.",
      "Text is small and condensed, straining on smaller screens.",
      "Picking a community opens what feels like a separate page; a dropdown would be lighter.",
      "There's no way to filter out languages or tags you don't want to see.",
    ],
    images: [
      shot(
        "reddit-home",
        "Home feed",
        "Posts from communities you've joined sit beside suggested and popular ones. One-tap joining is great for discovery, but we wanted CineCircle's feed to stay focused on the circles you chose.",
      ),
      shot(
        "reddit-post",
        "Creating a post",
        "A title, with optional body text that expands when opened. We adapted this for long-form reviews, with the community picker becoming the film the post is about.",
      ),
      shot(
        "reddit-sidebar",
        "Profile drawer",
        "Profile and settings live in a side drawer instead of the tab bar. Online status, karma, and achievements add light gamification; we'd also let people hide that they're online.",
      ),
      shot(
        "reddit-inbox",
        "Inbox",
        "A sparse inbox. We imagined ours doubling as news: a director's next film, sequel announcements, replies to your reviews, poll results, and friend requests.",
      ),
      shot(
        "reddit-achievements",
        "Achievements",
        "Streaks and achievements, each showing its progress, give people a reason to come back and keep the number going.",
      ),
    ],
  },
  {
    name: "Substack",
    Logo: Substack,
    category: "Newsletters & community",
    blurb:
      "A home for long-form writing that has grown a social feed of short posts, notes, and community chats around it. We studied how it balances quick takes against in-depth articles.",
    voices: [
      "Blog-style layouts feel like an endless scroll; fans wanted more images.",
      "Articles are accessible, but they say too much, and they're only one person's review.",
    ],
    works: [
      "Search is kept apart from the main create button, so the home screen stays clean and easy to digest.",
      "Article posts are beautifully formatted, a model for how CineCircle's long-form reviews could look.",
      "Tabs for different communities and a “people to follow” rail help organize the feed and grow your circle.",
      "Familiar Twitter-style patterns for threads, likes, and restacks make it easy to pick up.",
    ],
    gaps: [
      "Articles are Substack's main appeal, yet the home feed gives short posts more space than them.",
      "Community chat messages surfacing on the home feed feel cluttered and pull you straight into another tab.",
      "Writing a comment takes over the whole screen, hiding the post you're replying to.",
    ],
    images: [
      shot(
        "substack-home",
        "Home feed",
        "A row of tabs for different communities sits across the top, exactly the kind of organization we wanted for grouping conversations by film or circle. Search is kept apart from the create button, which keeps the screen calm.",
      ),
      shot(
        "substack-posts",
        "Posts and articles",
        "Posts take up to six photos, and article posts look beautiful. This became our reference for structuring long-form reviews, and the “people to follow” rail for discovery.",
      ),
      shot(
        "substack-chat",
        "Chat in the feed",
        "A community chat message lands straight on the home feed and pulls you into the chat tab. Interesting, but cluttered: a reminder to keep each kind of content in its place.",
      ),
      shot(
        "substack-comment",
        "Replying",
        "The reply box takes over the whole screen and hides the original post. We wanted people to see what they're responding to while they type.",
      ),
    ],
  },
  {
    name: "Rotten Tomatoes",
    Logo: RottenTomatoes,
    category: "Review aggregator",
    blurb:
      "The go-to for critic and audience scores. Fans check it to decide what to watch, so we looked at how it presents ratings, lists, and film pages.",
    voices: [
      "Critic reviews can feel disconnected from regular watchers.",
      "One fan organized a group outing to a film he ended up disliking, and wished he'd known what critics thought first.",
      "Box-office charts are among the posts fans engage with most.",
    ],
    works: [
      "Scores appear right in the quick view, before you open a title.",
      "A fixed bar of each film's sections makes long pages easy to navigate.",
      "Lists preview what's inside, with a count and cover art.",
      "Branded icons and emoji give the app a recognizable personality.",
    ],
    gaps: [
      "The home feed is only movie and TV news, with no room for fans' own takes.",
      "The rating meters are hard to read without already knowing them, and an arrow beside them leads nowhere.",
      "“More options” only offers one option: share.",
      "Writing a review means scrolling halfway down the page.",
      "Your full profile and settings are each an extra step away.",
    ],
    images: [
      shot(
        "rt-quickview",
        "Discover",
        "Scores sit right on each poster. We planned to show the Tomatometer or IMDb score beside CineCircle's own rating the same way, so fans can compare critics with their community at a glance.",
      ),
      shot(
        "rt-home",
        "Home feed",
        "Only trailers and entertainment news. Useful for keeping up, but there's nowhere for fans to talk, the gap CineCircle is built to fill.",
      ),
      shot(
        "rt-movie",
        "Title page",
        "Two meters that are hard to tell apart unless you already know the app, and an arrow that suggests a link but does nothing. Ratings need labels a newcomer can read.",
      ),
      shot(
        "rt-topbar",
        "Cast & crew",
        "A fixed bar of the film's sections (more like this, where to watch, cast, info) makes a long page easy to move around.",
      ),
      shot(
        "rt-lists",
        "Lists",
        "Lists preview their contents with a count and cover art before you open them, a small touch that makes lists worth sharing.",
      ),
    ],
  },
  {
    name: "Letterboxd",
    Logo: Letterboxd,
    category: "Film diary",
    blurb: "A social film diary for logging, rating, and reviewing what you watch, and following friends' taste.",
    ...PLACEHOLDER,
  },
  {
    name: "Joyraft",
    Logo: Joyraft,
    category: "Social discovery",
    blurb: "A social app for sharing and discovering entertainment recommendations with friends.",
    ...PLACEHOLDER,
  },
  {
    name: "Beli",
    Logo: Beli,
    category: "Social ranking",
    blurb:
      "A restaurant app built on ranking places against each other and seeing where your friends eat. Its social layer is close to what we wanted for film, so it was our reference for both content and pitfalls.",
    voices: [
      "Fans were split on badges: one said they'd add credibility because South Asian audiences are critical viewers; another said they'd feel “chronically online.”",
      "If there are badges, they should reward productive debate, never toxic or hateful reviews.",
    ],
    works: [
      "The content itself: bookmarks, and seeing when friends update their rankings.",
      "Seeing which mutuals want to try a place makes taste social.",
      "A green, yellow, and red rating anyone can read at a glance.",
      "Bottom sheets instead of dropdowns, which suit a phone.",
      "Leaderboards and streaks keep people coming back.",
    ],
    gaps: [
      "Cluttered screens with no clear hierarchy: everything blends together.",
      "Invites and gamification stand between you and the home feed.",
      "The main button is a “+” labelled Search; searching and logging should be separate.",
      "Teal is used so often that it loses its weight as a highlight.",
      "Posting focuses on photos and tagged dishes, but the feed hides the tags and shrinks the photos.",
    ],
    images: [
      shot(
        "beli-home",
        "Home",
        "An invite prompt takes up half the screen before you reach the feed. It does draw attention to invites, but growth features shouldn't block the core experience.",
      ),
      shot(
        "beli-feed",
        "Feed",
        "Friends' ranking updates are the right content for a social feed, but the photo is cropped off-centre and nothing leads. A post should lead with the score, the picture, and the discussion.",
      ),
      shot(
        "beli-restaurant",
        "Restaurant page",
        "Everything is on one screen, which saves switching pages, but it's so dense that the map stands out more than whether the place is any good. Information needs a clear priority.",
      ),
      shot(
        "beli-mutuals",
        "Friends who want to try",
        "Seeing which mutuals want to try a place turns taste into a conversation starter, something we wanted to bring to films.",
      ),
      shot(
        "beli-review",
        "Rating a visit",
        "Liked it, it was fine, didn't like it: an easy rating anyone understands. But reaching the full rating takes an extra step, even if you only wanted to post the colour.",
      ),
      shot(
        "beli-location",
        "Lists by city",
        "Ranked lists for each city, with a dropdown to switch. Useful if CineCircle filters by region, though tags and filters would make sorting easier.",
      ),
    ],
  },
];

type Competitor = Analysis;

/* Notion-style side peek: slides in from the right over a light scrim.
   Esc, the close button, or a click on the scrim closes it. */
function SidePanel({ item, open, onClose }: { item: Competitor | null; open: boolean; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      opener?.focus({ preventScroll: true });
    };
  }, [open, onClose]);

  return createPortal(
    <div className={`fixed inset-0 z-[90] ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-black/15 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={item ? `${item.name} analysis` : "Competitor analysis"}
        className={[
          "absolute top-0 right-0 h-full w-full sm:w-[min(560px,92vw)] bg-white shadow-[-8px_0_32px_rgba(0,0,0,0.12)]",
          "flex flex-col transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
          open ? "translate-x-0" : "translate-x-full",
        ].join(" ")}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-100 text-sm text-neutral-500">
          <span>Competitive Analysis</span>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-neutral-100 hover:text-neutral-900 transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M13 6l6 6-6 6M5 6l6 6-6 6" />
            </svg>
          </button>
        </div>

        {item && (
          <div className="flex-1 overflow-y-auto px-8 sm:px-12 pt-12 pb-16">
            <div className="w-16 h-16 mb-5">
              <item.Logo />
            </div>
            <h3 className="font-serif text-3xl sm:text-4xl text-neutral-900 mb-6">{item.name}</h3>

            {/* Properties, the way a Notion page lists them */}
            <dl className="grid grid-cols-[120px_1fr] gap-y-2 text-sm mb-8">
              <dt className="text-neutral-400">Category</dt>
              <dd className="text-neutral-800">{item.category}</dd>
            </dl>

            <p className="text-sm text-neutral-600 leading-relaxed mb-10">{item.blurb}</p>

            {item.voices && (
              <>
                <p className="text-rose-600 text-xs font-medium tracking-wide mb-4">WHAT FANS TOLD US</p>
                <ul className="space-y-3 mb-10 border-l-2 border-[#F1B5A7] pl-4">
                  {item.voices.map((v) => (
                    <li key={v} className="font-serif text-base text-neutral-800 leading-snug">
                      {v}
                    </li>
                  ))}
                </ul>
              </>
            )}

            <p className="text-rose-600 text-xs font-medium tracking-wide mb-4">SUMMARY OF FINDINGS</p>
            <div className="space-y-6 mb-10">
              {[
                { heading: "What works", points: item.works },
                { heading: "Where it falls short", points: item.gaps },
              ].map((group) => (
                <div key={group.heading}>
                  <p className="text-sm font-medium text-neutral-900 mb-2">{group.heading}</p>
                  <ul className="list-disc pl-5 space-y-2 text-sm text-neutral-700 leading-relaxed">
                    {group.points.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <p className="text-rose-600 text-xs font-medium tracking-wide mb-4">IMAGES</p>
            {item.images.length ? (
              <div className="space-y-8">
                {item.images.map((img) => (
                  <figure key={img.src} className="grid grid-cols-[minmax(0,150px)_1fr] gap-5 items-start">
                    <Image
                      src={img.src}
                      alt={`${item.name}: ${img.title}`}
                      width={400}
                      height={830}
                      sizes="150px"
                      className="w-full h-auto rounded-lg"
                    />
                    <figcaption className="pt-1">
                      <p className="text-sm font-medium text-neutral-900 mb-1.5">{img.title}</p>
                      <p className="text-sm text-neutral-600 leading-relaxed">{img.note}</p>
                    </figcaption>
                  </figure>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="aspect-[4/3] rounded-md bg-neutral-100 flex items-center justify-center text-xs text-neutral-400"
                  >
                    Image coming soon
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </aside>
    </div>,
    document.body,
  );
}

export default function CineCircleReel() {
  const [selected, setSelected] = useState<Competitor | null>(null);
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  return (
    <div className="max-w-full overflow-hidden flex justify-center">
      <div
        className="relative rounded-full bg-[#FCEEEB]"
        style={{ width: SIZE, height: SIZE }}
      >
        {/* Turning ring; it pauses while hovered so the logos are easy to click */}
        <div className="reel-ring absolute inset-0">
          {competitors.map((c, i) => {
            const { name, Logo } = c;
            const angle = (-90 + i * 60) * (Math.PI / 180);
            const x = SIZE / 2 + RING * Math.cos(angle);
            const y = SIZE / 2 + RING * Math.sin(angle);
            return (
              <div
                key={name}
                className="absolute"
                style={{
                  left: x,
                  top: y,
                  width: 0,
                  height: 0,
                }}
              >
                <div className="reel-upright absolute left-0 top-0">
                  <button
                    type="button"
                    onClick={() => {
                      setCursorLabel(null);
                      setSelected(c);
                      // A frame after mounting, so the first open slides in too
                      requestAnimationFrame(() => setOpen(true));
                    }}
                    onMouseEnter={() => setCursorStyled("See Analysis")}
                    onMouseLeave={() => setCursorLabel(null)}
                    aria-label={`Open the ${name} analysis`}
                    className="absolute rounded-full bg-white flex flex-col items-center justify-center px-3 transition-transform duration-300 ease-out hover:scale-110 focus-visible:outline-2 focus-visible:outline-rose-600"
                    style={{
                      width: BUBBLE,
                      height: BUBBLE,
                      left: -BUBBLE / 2,
                      top: -BUBBLE / 2,
                    }}
                  >
                    <div className="w-11 h-11 drop-shadow-[0_2px_5px_rgba(0,0,0,0.3)]">
                      <Logo />
                    </div>
                    <span className="mt-1.5 text-xs leading-tight text-center text-neutral-700 [text-shadow:0_1px_2px_rgba(0,0,0,0.22)]">
                      {name}
                    </span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* CineCircle sits still in the middle; it spans the whole reel, so it must let clicks through to the logos */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <Image
            src="/images/cinecircle/logo.png"
            alt="CineCircle"
            width={122}
            height={95}
            className="w-[96px] h-auto drop-shadow-[0_4px_10px_rgba(0,0,0,0.3)]"
          />
          <span className="mt-1.5 text-xs text-neutral-700 [text-shadow:0_1px_2px_rgba(0,0,0,0.22)]">
            CineCircle
          </span>
        </div>
      </div>
      {selected && <SidePanel item={selected} open={open} onClose={close} />}
    </div>
  );
}

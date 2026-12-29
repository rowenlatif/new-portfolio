/* Everything shown on /the-avenue lives here: the note, the index and each
   project's sequence of panels. Edit copy and swap assets in this file only.

   Copy marked todo("…") renders as a dashed "To add" note on the page, and
   placeholder art renders as a dashed "Asset needed" box. Replace them with
   real copy / a real { kind: "image" } entry when you have it. Search this
   file for `todo(` and `placeholder` to find every gap. */

export type Todo = { todo: string };
export type Copy = string | Todo;
export const todo = (text: string): Todo => ({ todo: text });
export const isTodo = (c: Copy): c is Todo => typeof c !== "string";

export type Art =
  | { kind: "image"; src: string; w: number; h: number; alt: string; /** Thin gray border and soft shadow, like the brand book pages */ frame?: boolean }
  | { kind: "video"; src: string; w: number; h: number; label: string; phoneMask?: boolean }
  | { kind: "instagram"; url: string; /** height / width */ aspect: number }
  | { kind: "placeholder"; w: number; h: number; label: string; note?: string };

export type Panel =
  | {
      type: "text";
      kicker?: string;
      title?: string;
      body?: Copy[];
      quote?: { text: string; cite?: string };
    }
  | {
      type: "art";
      items: Art[];
      /** row: side by side · stack: on top of each other · grid: two by two */
      layout?: "row" | "stack" | "grid";
      /** Always sits directly under the art, level with every other caption. */
      caption?: { label?: string; text?: Copy[] };
      /** Pages butt up against each other, like an open book. */
      spread?: boolean;
    };

/** A live canvas that holds still while the workspace scrolls, stepping through
    one figure per step. Only the IBM agent process canvas for now. */
export type StoryPanel = {
  type: "story";
  stage: "ibm-agent";
  /** Read by screen readers in place of the canvas */
  alt: string;
  steps: { label: string; text: string }[];
};
export type AnyPanel = Panel | StoryPanel;

export type Category = "Print & Editorial" | "Identity & Digital Design";
export const categories: Category[] = ["Print & Editorial", "Identity & Digital Design"];

export type Project = {
  id: string;
  number: string;
  title: string;
  category: Category;
  year?: string;
  context: string;
  summary: Copy[];
  role: string;
  credits?: { label: string; value: string }[];
  links?: { href: string; label: string }[];
  /** The small button under the facts: this project's page on the main portfolio. */
  caseStudy: { href: string; label: string };
  /** One line under the case study button, e.g. which pages are mine. */
  pagesNote?: string;
  /** Tints the click ripple on the next-project card; keep it to the project's own palette. */
  accent: string;
  /** Shown on the previous project's next-project card. */
  cover: { src: string; w: number; h: number; alt: string };
  panels: AnyPanel[];
};

export const note = {
  body: "I put together this collection specifically for my application to The Avenue. Since my main portfolio primarily focuses on product design, I wanted to share a more curated selection of my graphic design work and the creative process behind it. You're also welcome to explore the rest of my portfolio through the link above. Thank you for taking the time to look through my work!",
  signature: "Rowen",
};

/* ---------- asset helpers ---------- */

const creative = (file: string) => `/images/creative/${file}`;

// CineCircle's book was exported as two-page spreads split down the middle (1400px squares).
const cc = (n: string, side: "left" | "right") => `/images/cinecircle/brandbook/page-${n}-${side}.jpg`;
const ccSpread = (n: string, what: string): Art[] => [
  { kind: "image", src: cc(n, "left"), w: 1400, h: 1400, alt: `CineCircle brand book: ${what} (left page)` },
  { kind: "image", src: cc(n, "right"), w: 1400, h: 1400, alt: `CineCircle brand book: ${what} (right page)` },
];

// SelfServe's book is single 1400px square pages.
const ss = (n: string, what: string): Art => ({
  kind: "image",
  src: `/images/selfserve/brandbook/page-${n}.jpg`,
  w: 1400,
  h: 1400,
  alt: `SelfServe brand book: ${what}`,
});

// KTP designs, exported from Figma.
const k = (file: string, w: number, h: number, alt: string): Art => ({
  kind: "image",
  src: `/images/the-avenue/ktp/${file}.jpg`,
  w,
  h,
  alt,
  frame: true,
});

/* ---------- projects ---------- */

export const projects: Project[] = [
  {
    id: "cinecircle",
    number: "01",
    title: "CineCircle",
    category: "Print & Editorial",
    year: "Fall 2025",
    context: "Client project at Generate, Northeastern's product development studio",
    summary: [
      "CineCircle is a community space for South Asian cinema fans, who were stuck between fragmented group chats and noisy comment threads with nowhere for real conversation about the films they loved.",
      "Every product I design gets a brand to match. CineCircle's is a playful one, and I took a lot of ownership over the brand book that documents it, though like everything on CineCircle it was a collaborative effort with the rest of our designers.",
    ],
    role: "Product Designer",
    caseStudy: { href: "/cinecircle", label: "View the full case study" },
    pagesNote: "Every brand book page shown here is one I made.",
    credits: [
      { label: "Team", value: "Project manager, design & tech leads, 4 designers" },
      { label: "Timeline", value: "Sept – Dec 2025" },
      { label: "Tools", value: "Figma, Figma Make, After Effects, InDesign, Illustrator" },
    ],
    accent: "#d9442b",
    cover: { src: cc("00", "right"), w: 1400, h: 1400, alt: "CineCircle brand book cover" },
    panels: [
      {
        type: "art",
        items: [{ kind: "image", src: cc("00", "right"), w: 1400, h: 1400, alt: "CineCircle brand book cover" }],
        caption: { label: "Cover", text: ["The book opens on CineCircle's film-camera mark."] },
      },
      {
        type: "text",
        kicker: "The audience",
        title: "Designing for South Asian film fans",
        body: [
          "When we talked to South Asian film fans, a lot of them said they kept their real opinions in private group chats because they were worried about backlash. They also found the apps already out there dense and hard to use.",
          "That shaped the brand as much as the product. CineCircle had to feel like a warm place to talk instead of a critics' forum, so we leaned playful, with a bold red palette named after spices and a friendly little mascot.",
        ],
      },
      {
        type: "art",
        spread: true,
        items: ccSpread("04", "brand voice"),
        caption: {
          label: "Voice",
          text: [
            "“Films end. But your conversations don't have to.”",
            "“Our branding matches our values: social, bold, and cultural.”",
          ],
        },
      },
      {
        type: "art",
        spread: true,
        items: ccSpread("05", "moodboards"),
        caption: {
          label: "Moodboards",
          text: [
            "I pulled from South Asian cinema and the movies I grew up watching, with a lot of help from Pinterest. The bold, saturated colour is what stuck.",
          ],
        },
      },
      {
        type: "art",
        spread: true,
        items: [...ccSpread("06", "logo and logo guidelines"), ...ccSpread("07", "colour palette")],
        layout: "grid",
        caption: {
          label: "Logo & colour",
          text: [
            "The camera mark and wordmark with their clear-space rules, followed by the palette. Paprika is the primary colour and Cardamom is the secondary, both named after spices.",
          ],
        },
      },
      {
        type: "text",
        kicker: "Meet Cinnamon",
        title: "A mascot of my own",
        body: [
          "I designed Cinnamon, CineCircle's mascot. It's the camera mark drawn as a little character, and just like Paprika and Cardamom in the palette, it's named after a spice.",
          "The idea came from our competitive research. The film fans we interviewed already hung out on Reddit, and its mascot does a lot to make the app feel fun and personal. I wanted CineCircle to have that same warmth.",
          "Instead of inventing a separate character, I built Cinnamon out of the logo itself, so the mascot always feels like CineCircle wherever it shows up.",
        ],
      },
      {
        type: "art",
        spread: true,
        items: ccSpread("08", "Cinnamon the mascot and the type system"),
        caption: {
          label: "Cinnamon & type",
          text: ["Cinnamon is on the left page. Figtree carries the whole type system, from 32pt headings down to captions."],
        },
      },
      {
        type: "art",
        spread: true,
        items: ccSpread("09", "branding motifs and patterns"),
        caption: {
          label: "Motifs",
          text: ["Small motifs like the chili and the ticket stub repeat into patterns."],
        },
      },
      {
        type: "text",
        kicker: "Into the product",
        title: "From brand book to interface",
        body: [
          "The same system carried straight into the app, right down to the star ratings fans use to drop their take.",
        ],
      },
      {
        type: "art",
        spread: true,
        items: ccSpread("10", "components and the create flow"),
        caption: {
          label: "Components",
          text: ["Buttons, tags and the review card on the left page, and the create flow on the right, where fans pick between a short take and a full review."],
        },
      },
      {
        type: "art",
        spread: true,
        items: ccSpread("11", "application type hierarchy"),
        caption: { label: "Type in the app", text: ["The type hierarchy applied to real screens."] },
      },
      {
        type: "art",
        items: [
          {
            kind: "image",
            src: "/images/cinecircle/thumbnail.png",
            w: 1387,
            h: 866,
            alt: "CineCircle app screens: the feed, a short-form post and a long-form review",
            frame: true,
          },
        ],
        caption: { label: "Shipped", text: ["A few screens from the app, including the feed and a long-form review."] },
      },
    ],
  },

  {
    id: "selfserve",
    number: "02",
    title: "SelfServe",
    category: "Print & Editorial",
    year: "Spring 2026",
    context: "Client project at Generate, Northeastern's product development studio",
    summary: [
      "SelfServe is an AI-powered operations platform for boutique hotels, replacing the radios, sticky notes and disconnected systems their staff juggle every day.",
      "A very different audience from CineCircle called for a more professional identity that still had personality. I primarily developed SelfServe's brand book, though like everything on SelfServe it was a collaborative effort with the rest of our designers.",
    ],
    role: "Product Designer",
    caseStudy: { href: "/selfserve", label: "View the full case study" },
    credits: [
      { label: "Team", value: "Project manager, design & tech leads, 4 designers" },
      { label: "Timeline", value: "Jan – Apr 2026" },
      { label: "Tools", value: "Figma, Figma Make, After Effects, InDesign, Illustrator" },
    ],
    accent: "#1f4a2c",
    cover: { src: "/images/selfserve/brandbook/page-01.jpg", w: 1400, h: 1400, alt: "SelfServe brand book cover" },
    panels: [
      { type: "art", items: [ss("01", "cover")], caption: { label: "Cover", text: ["The SelfServe wordmark on a hotel key tag."] } },
      {
        type: "text",
        kicker: "The brief",
        title: "Professional, with personality",
        body: [
          "SelfServe is used by hotel owners and the staff who keep a property running, a very different crowd from CineCircle's film fans.",
          "To keep it professional, we held back. The brand sticks to one family of deep forest greens and Satoshi, so the product feels calm and trustworthy in the middle of a busy shift.",
          "The personality comes from the hotel itself. Key tags and door hangers show up as motifs all over the brand, which makes it feel at home in a boutique lobby.",
        ],
      },
      {
        type: "art",
        items: [ss("06", "brand values")],
        caption: {
          label: "Values",
          text: ["The brand's four values, from approachable to reliable."],
        },
      },
      {
        type: "art",
        items: [ss("07", "brandscape"), ss("08", "brand voice"), ss("09", "the brand on the web")],
        caption: {
          label: "Brandscape & voice",
          text: ["“Hotels are full of moving parts. Your software shouldn't be one of them.”"],
        },
      },
      {
        type: "art",
        items: [ss("10", "moodboard"), ss("11", "moodboard")],
        caption: {
          label: "Moodboards",
          text: [
            "We each put forward moodboards and mine ended up being the direction we chose. We wanted something premium and elevated that still felt professional.",
          ],
        },
      },
      {
        type: "art",
        items: [ss("12", "logo mark construction"), ss("13", "wordmark and clear space")],
        caption: { label: "Logo", text: ["The S mark and full wordmark, with construction and clear-space guides."] },
      },
      {
        type: "art",
        items: [ss("16", "type system"), ss("17", "type scale")],
        caption: { label: "Type", text: ["Everything is set in Satoshi, bold for headers and regular for body copy."] },
      },
      {
        type: "text",
        kicker: "A shared language",
        title: "Guidelines for the whole team",
        body: [
          "A brand book exists so anyone building on the product can speak the same visual language.",
          "Filtering is a good example. I designed the main task Kanban page and built its buttons and dropdowns as reusable components. When another designer built the Rooms page they needed the same filters, so they used mine, and filtering works the same way across the whole product.",
        ],
      },
      {
        type: "art",
        items: [ss("20", "components"), ss("21", "type application")],
        caption: { label: "Components", text: ["The core components, and the type scale applied to the product."] },
      },
      {
        type: "art",
        items: [ss("24", "design mockups"), ss("25", "design mockups")],
        caption: { label: "Mockups", text: ["The system on real screens, from the task view on a phone to the dashboard on a laptop."] },
      },
      {
        type: "art",
        items: [
          {
            kind: "image",
            src: "/images/selfserve/staff-analytics.png",
            w: 2880,
            h: 2048,
            alt: "SelfServe real-time staff analytics dashboard",
            frame: true,
          },
        ],
        caption: { label: "In the product", text: ["Real-time staff analytics, built on the same system."] },
      },
    ],
  },

  {
    id: "ktp-graphic-design",
    number: "03",
    title: "KTP Graphic Design",
    category: "Print & Editorial",
    year: "2024 – 2026",
    context: "VP of Design & Marketing, Kappa Theta Pi at Northeastern",
    summary: [
      "Kappa Theta Pi is the first official co-ed tech fraternity in the nation, and Northeastern's chapter is a space for students in CS, design, engineering and related fields.",
      "Social media is where I get to have the most fun with KTP's brand! I create all of our graphics from scratch in Figma, experimenting with different visual directions while keeping everything rooted in the techy, web-inspired identity I built for the org.",
    ],
    role: "VP of Design & Marketing",
    caseStudy: { href: "/creative", label: "See it on my portfolio" },
    credits: [{ label: "Tools", value: "Figma, Illustrator, InDesign" }],
    links: [{ href: "https://www.instagram.com/ktpneu/", label: "@ktpneu on Instagram" }],
    accent: "#0b3d78",
    cover: { src: "/images/about/logo-ktp.png", w: 450, h: 450, alt: "Kappa Theta Pi crest" },
    panels: [
      {
        type: "text",
        kicker: "The concept",
        title: "Retro tech, early web",
        body: [
          "KTP's look is rooted in the chapter's tech identity. The same thinking runs through the recruitment app I designed for KTP, which began with a UI inspired by early computing because it matched our tech roots.",
          "So the recruitment campaign borrows from the tech that came before us, from chunky old desktops to event details written like lines of code. For a fraternity built around tech, the early web felt like our origin story, and its clunky charm kept recruitment fun instead of corporate.",
        ],
      },
      {
        type: "art",
        items: [k("fall-rush-1", 1080, 1350, "Fall Rush poster: Kappa Theta Pi in distorted script over a grainy photo"), k("fall-rush-2", 1080, 1350, "Fall Rush schedule"), k("rush-qr-flyer", 1352, 1914, "Rush flyer with a QR code")],
        caption: { label: "Fall rush", text: ["The fall rush campaign, from the main poster to the event schedule."] },
      },
      {
        type: "art",
        items: [
          k("recap-1", 1080, 1350, "Semester recap cover styled as a desktop"),
          k("recap-2", 1080, 1350, "Semester recap photo page"),
          k("recap-4", 1080, 1350, "Semester recap photo page"),
          k("recap-8", 1080, 1350, "Semester recap closing page with the Greek letters"),
        ],
        caption: { label: "Semester recap", text: ["A semester of events, opened like folders on an old desktop."] },
      },
      {
        type: "art",
        items: [
          k("summer-1", 1080, 1350, "Summer recap cover"),
          k("summer-3", 1080, 1350, "Summer recap photo page"),
          k("summer-6", 1080, 1350, "Summer recap photo page"),
        ],
        caption: { label: "Summer recap", text: ["Where the chapter spent its summer, pinned by location."] },
      },
      {
        type: "art",
        items: [
          k("promo-meet", 1080, 1080, "Spring rush promo: Meet the Brothers"),
          k("promo-interviews", 1080, 1080, "Spring rush promo: Interviews"),
          k("promo-coop-panel", 1080, 1080, "Spring rush promo: Co-op Panel, with an old printer"),
          k("promo-invite", 1080, 1080, "Spring rush promo: Invite Only, a human hand meeting a robot hand"),
        ],
        layout: "grid",
        caption: { label: "Spring rush", text: ["A promo for each spring rush event, with black-and-white cutouts and the details set in a serif italic."] },
      },
      {
        type: "art",
        items: [k("eboard-1", 1080, 1080, "E-board introduction styled as an ID card"), k("eboard-2", 1080, 1080, "E-board introduction styled as an ID card")],
        layout: "stack",
        caption: { label: "Introductions", text: ["E-board intros, styled as ID cards."] },
      },
      {
        type: "art",
        items: [k("brother-spotlight", 1080, 1350, "Brother spotlight post")],
        caption: { label: "Brother spotlight", text: ["A brother spotlight, celebrating a member's graduation."] },
      },
      {
        type: "art",
        items: [k("coop-spotlight", 2160, 1080, "Co-op spotlight spread"), k("coops-2", 1080, 1350, "Summer co-ops: members and their companies"), k("coops-3", 1080, 1350, "Summer co-ops: members and their companies")],
        caption: { label: "Co-op season", text: ["Where everyone is working this summer, laid out like a set of profile cards."] },
      },
      {
        type: "art",
        items: [k("big-little-1", 2160, 2160, "Big Little reveal cover"), k("big-little-2", 1080, 1080, "Big Little pair with name labels"), k("big-little-3", 1080, 1080, "Big Little pair with name labels")],
        caption: { label: "Big Little", text: ["The Big Little reveal, with each pair labelled."] },
      },
      {
        type: "art",
        items: [k("tech-olympics", 595, 842, "OpenAI x KTP Tech Olympics poster"), k("gallery", 1519, 842, "Gallery page of the KTP website")],
        caption: { label: "Events & web", text: ["The OpenAI x KTP Tech Olympics poster, and the gallery on the chapter's website."] },
      },
    ],
  },

  {
    id: "typographic-posters",
    number: "04",
    title: "Typographic Posters",
    category: "Print & Editorial",
    context: "ARTG 2250 Typography 1 at Northeastern",
    summary: [
      "One of my favorite classes I've ever taken! Typography 1 (ARTG 2250) at Northeastern was all about letting type carry everything on its own.",
      "Alongside the coursework are two concert posters for The Marías, my favorite band.",
    ],
    role: "Designer",
    caseStudy: { href: "/creative", label: "See it on my portfolio" },
    credits: [{ label: "Tools", value: "InDesign" }],
    accent: "#e8436a",
    cover: { src: creative("poster-lyrics-2.jpg"), w: 2032, h: 2869, alt: "Lyric poster in pink on green" },
    panels: [
      {
        type: "art",
        items: [
          { kind: "image", src: creative("poster-lyrics-1.jpg"), w: 2032, h: 2869, alt: "Lyric poster: sometimes it feels like there's a war in my mind, in grey and black" },
          { kind: "image", src: creative("poster-lyrics-2.jpg"), w: 2032, h: 2869, alt: "Lyric poster: the same lyric in pink on green" },
        ],
        caption: {
          label: "Lyric posters",
          text: [
            "I took the same Lana Del Rey line and pushed it two ways, breaking words apart and playing with scale and spacing until the layout felt like the lyric.",
            "I only used Satoshi in Regular and Extra Bold, so the layout had to do all the work.",
          ],
        },
      },
      {
        type: "art",
        items: [
          { kind: "image", src: creative("poster-serif-instrument.jpg"), w: 2026, h: 2884, alt: "Type specimen broadside for Instrument Serif" },
          { kind: "image", src: creative("poster-satoshi.jpg"), w: 2025, h: 2883, alt: "Type specimen broadside for Satoshi" },
        ],
        caption: {
          label: "Specimen broadsides",
          text: [
            "Broadsides for Instrument Serif and Satoshi, two of my favorite typefaces, made to show off what makes each one special.",
            "The Instrument Serif broadside shows off its italic at display size, where the contrast really shines. For Satoshi, I split the name across the page at a huge scale to show off its round, geometric lowercase.",
          ],
        },
      },
      {
        type: "art",
        items: [
          { kind: "image", src: creative("poster-marias-submarine.jpg"), w: 720, h: 900, alt: "The Marías Submarine tour poster" },
          {
            kind: "image",
            src: creative("poster-marias-trace.jpg"),
            w: 736,
            h: 1027,
            alt: "The Marías poster: hold me, console me and then I'll leave without a trace",
          },
        ],
        caption: {
          label: "The Marías",
          text: [
            "Two concert posters for The Marías, my favorite band, made for fun outside of class.",
            "Submarine pairs a moody photo with a script title and the tracklist set around the figure. The second one sets the band's name in tall, condensed caps over a grainy close-up.",
          ],
        },
      },
    ],
  },

  {
    id: "ktp-merchandise",
    number: "05",
    title: "KTP Merchandise",
    category: "Print & Editorial",
    year: "2025 – 2026",
    context: "VP of Design & Marketing, Kappa Theta Pi at Northeastern",
    summary: [
      "My favorite part of holding a design leadership position was creating fun, unique merch for the entire org and seeing it come to life!",
      "Over 60 members wear it, and the line now includes hoodies, sweats, off-the-shoulder tops, tanks, shorts and rush t-shirts.",
    ],
    role: "VP of Design & Marketing",
    caseStudy: { href: "/creative", label: "See it on my portfolio" },
    credits: [{ label: "Tools", value: "Figma, Illustrator, InDesign" }],
    accent: "#4f86d6",
    cover: { src: creative("ktp-tee-trim.png"), w: 1400, h: 1307, alt: "Kappa Theta Pi baby tee" },
    panels: [
      {
        type: "art",
        items: [
          { kind: "image", src: creative("ktp-hoodie-trim.png"), w: 340, h: 349, alt: "Kappa Theta Pi hoodie mockup" },
          { kind: "image", src: creative("ktp-tee-trim.png"), w: 1400, h: 1307, alt: "Kappa Theta Pi baby tee mockup" },
        ],
        caption: { label: "Mockups", text: ["A hoodie and a baby tee, each with its own take on the Kappa Theta Pi lettering."] },
      },
      {
        type: "art",
        items: [{ kind: "image", src: creative("ktp-shirts-photo.png"), w: 1458, h: 1454, alt: "Kappa Theta Pi members wearing the merch" }],
        caption: { label: "Made real", text: ["Members wearing the finished merch."] },
      },
    ],
  },

  {
    id: "nodi",
    number: "06",
    title: "Nodi Café",
    category: "Identity & Digital Design",
    year: "2026",
    context: "Personal venture",
    summary: [
      "Nodi is a South Asian inspired coffee shop that I'll be opening with my friends in Philly. “Nodi” means river in Bangla.",
      "The concept really lives in the menu, with drinks like a rose cardamom latte next to pastries like rasmalai tres leches. I wanted the brand to feel warm and hand-made, like a café your friends run instead of a chain.",
    ],
    role: "Brand designer",
    caseStudy: { href: "/creative", label: "See it on my portfolio" },
    credits: [{ label: "Tools", value: "Figma, Illustrator, InDesign" }],
    accent: "#3b2416",
    cover: { src: creative("nodi-poster.png"), w: 4697, h: 6230, alt: "NODI poster" },
    panels: [
      {
        type: "art",
        items: [{ kind: "image", src: creative("nodi-poster.png"), w: 4697, h: 6230, alt: "NODI poster: coffee and pastries, your usual is waiting" }],
        caption: { label: "Poster", text: ["Coffee and pastries, 115 Market St.", "“Your usual is waiting.”"] },
      },
      {
        type: "text",
        kicker: "The name",
        title: "Nodi, the river",
        body: [
          "“Nodi” means river in Bangla, and the river gave the brand its character, a round little fish who pops up all over the brand.",
          "I drew the wordmark by hand with the same loose line as the fish so the two feel like they belong together. The palette is cream and coffee brown, like a cup of chai.",
        ],
      },
      {
        type: "art",
        items: [{ kind: "image", src: "/images/the-avenue/nodi-logo.png", w: 1643, h: 1392, alt: "Nodi logo: the fish character perched on the hand-drawn NODI wordmark" }],
        caption: {
          label: "Logo",
          text: [
            "The fish sits right on top of the wordmark, perched on the O and peeking over the letters. Every letter leans a little differently, so the logo feels hand-made instead of typeset.",
          ],
        },
      },
      {
        type: "art",
        items: [
          { kind: "image", src: creative("nodi-tile-5.png"), w: 3555, h: 2032, alt: "NODI wordmark beside the fish character" },
          { kind: "image", src: creative("nodi-tile-2.png"), w: 3555, h: 2032, alt: "NODI wordmark on brown, your usual is waiting" },
          { kind: "image", src: creative("nodi-tile-1.png"), w: 3555, h: 2032, alt: "NODI coffee cups and pastries illustration" },
          { kind: "image", src: creative("nodi-tile-3.png"), w: 3555, h: 2032, alt: "NODI stamp card with the fish character" },
        ],
        layout: "grid",
        caption: {
          label: "Brand applications",
          text: ["The wordmark and the fish in a few different layouts, plus a stamp card for regulars."],
        },
      },
      {
        type: "art",
        items: [
          { kind: "image", src: creative("nodi-tile-4.png"), w: 3558, h: 6230, alt: "NODI illustrated poster with the fish character" },
          { kind: "image", src: creative("nodi-menu.png"), w: 3558, h: 6230, alt: "NODI menu: signature drinks, seasonal drinks and pastries" },
        ],
        caption: {
          label: "Poster & menu",
          text: [
            "The menu sticks to one lowercase sans in brown on cream, with the fish swimming quietly in the background.",
          ],
        },
      },
      {
        type: "art",
        items: [
          {
            kind: "image",
            src: "/images/the-avenue/nodi-mock-1.png",
            w: 1662,
            h: 946,
            alt: "Two Nodi takeaway cups in a pulp carrier, one blue with the wordmark and one brown with the fish",
            frame: true,
          },
        ],
        caption: {
          label: "To go",
          text: [
            "Takeaway cups in a pulp carrier. The blue cup carries the wordmark and the brown one has the fish, with “your usual is waiting” tucked on the side.",
          ],
        },
      },
    ],
  },

  {
    id: "fashion-archive",
    number: "07",
    title: "Fashion Archive",
    category: "Identity & Digital Design",
    year: "2026",
    context: "Co-founded passion project",
    summary: [
      "A mini passion project I worked on while playing around with the new Claude Code and Figma MCP to keep track of all of my outfits, like my very own fashion diary!",
      "I've always loved putting outfits together, but I never had a good way to look back on what I'd worn. I wanted one place to document my personal style, piece by piece.",
    ],
    role: "Co-founder & design engineer",
    caseStudy: { href: "/creative", label: "See it on my portfolio" },
    credits: [{ label: "Tools", value: "Figma, Claude Code" }],
    links: [{ href: "https://github.com/rowenlatif/fashion-archive", label: "GitHub" }],
    accent: "#2b2b2b",
    cover: { src: creative("fashion-archive.png"), w: 836, h: 1099, alt: "Fashion Archive app on two phones" },
    panels: [
      {
        type: "art",
        items: [{ kind: "image", src: creative("fashion-archive.png"), w: 836, h: 1099, alt: "Fashion Archive app on two phones" }],
        caption: { label: "The diary", text: ["An outfit, broken down into the pieces that make it."] },
      },
      {
        type: "text",
        kicker: "Art direction",
        title: "Fashion first",
        body: [
          "The app stays quiet so the clothes can lead, with lots of white space and small monospaced labels on each piece, like tags in an archive.",
          "Every outfit and garment is cut out onto white like a lookbook, so a closet full of very different photos still feels like one collection.",
        ],
      },
      {
        type: "art",
        items: [
          { kind: "video", src: "/videos/creative/fashion-archive-poc.mp4", w: 1080, h: 2156, label: "Fashion Archive proof-of-concept walkthrough", phoneMask: true },
        ],
        caption: { label: "Walkthrough", text: ["The proof of concept in motion."] },
      },
      {
        type: "art",
        items: [
          { kind: "image", src: creative("fashion-archive-phone-1.png"), w: 966, h: 1957, alt: "Fashion Archive outfit details screen" },
          { kind: "image", src: creative("fashion-archive-phone-2.png"), w: 966, h: 1957, alt: "Fashion Archive clothing tag screen" },
          { kind: "image", src: creative("fashion-archive-phone-3.png"), w: 966, h: 1957, alt: "Fashion Archive log an outfit screen" },
          { kind: "image", src: creative("fashion-archive-phone-4.png"), w: 952, h: 1957, alt: "Fashion Archive profile closet screen" },
        ],
        caption: { label: "Screens", text: ["A few key screens, from logging an outfit to browsing your closet."] },
      },
    ],
  },

  {
    id: "ibm-agentic-identity",
    number: "08",
    title: "IBM Agentic Identity",
    category: "Identity & Digital Design",
    year: "2026",
    context: "Product design engineer co-op, IBM Maximo",
    summary: [
      "As Maximo Assistant grows into an agentic experience, with specialized agents investigating issues in the background, I explored how to give that intelligence a recognizable presence.",
      "Drawing on IBM's eight-bar logo and Studio Dumbar's motion work for OpenAI, I built a speculative brand and motion identity from eight independent bands of IBM Blue: an abstract intelligence that comes alive through its movement.",
    ],
    role: "Product designer",
    credits: [
      { label: "Timeline", value: "Aug 2026 – Dec 2026" },
      { label: "Tools", value: "Figma, FigmaMake, IBM BOB" },
    ],
    caseStudy: { href: "/ibm#agentic-ai", label: "See the case study" },
    accent: "#0f62fe",
    cover: { src: "/images/card-ibm.png", w: 795, h: 480, alt: "IBM Maximo operational dashboard with the Assistant panel" },
    panels: [
      {
        type: "story",
        stage: "ibm-agent",
        alt: "An animated canvas: a moodboard of AI references sorts onto a scale from anthropomorphic to fluid, eight bands of IBM Blue assemble into a sphere, and the mark settles into the Maximo navigation bar with a tray of agent tasks.",
        steps: [
          { label: "Researching how AI shows up", text: "I started by studying how products like Muse and Dots give AI a presence, and collected everything into a moodboard. Try moving the pieces around." },
          { label: "Finding the scale", text: "Sorting the moodboard, a pattern emerged: every reference sat somewhere on a scale from anthropomorphic to fluid, so I rebuilt the board around it." },
          { label: "Iterating on both ends", text: "A face is friendly, but it promises more understanding than the AI has, and one character can't show several agents at once. A fluid form can." },
          { label: "Building blocks of intelligence", text: "Eight bands of IBM Blue, borrowed from the logo's rhythm, that split apart as agents take on work and rejoin when their findings come together." },
          { label: "Giving the agents a home", text: "The agents' task home lives where the logo sits, so you can glance up to see what they're working on, and open it to follow each one." },
        ],
      },
    ],
  },
];

"use client";

import Image from "next/image";
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type ComponentType,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { ScriptAccentText, setCursorLabel, setCursorRich, setCursorStyled } from "@/components/CustomCursor";
import KtpInstagramPhone from "@/components/KtpInstagramPhone";
import FlipBook from "@/components/FlipBook";
import { cineCircleBrandbook, selfServeBrandbook } from "@/components/brandbooks";
import { useLightbox, ZoomTrigger, type LightboxImage } from "@/components/Lightbox";
import savedLayout from "./gallery-layout.json";

const SAVED_ORDER: string[] = savedLayout.order;
const SAVED_HIDDEN: string[] = savedLayout.hidden;

// Arranging the gallery (drag, multi-select, hide) only exists under `npm run dev`; the live site just reads gallery-layout.json.
const CAN_ARRANGE = process.env.NODE_ENV === "development";

/* ---------- tags ---------- */

// In order of importance: the filter row lists them this way.
const TAGS = ["AR/VR", "Game Dev", "Branding", "UX/UI", "Posters"] as const;
type Tag = (typeof TAGS)[number];

/* ---------- link pills ---------- */

type PillLinkProps = { href?: string; icon: ReactNode; text: string; label: string };

/* Pill link in the style of the case studies' "View GitHub →" buttons, with an icon up front.
   Without an href it renders greyed out. */
function PillLink({ href, icon, text, label }: PillLinkProps) {
  const content = (
    <>
      {icon}
      {text}
    </>
  );
  const base = "inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm bg-white";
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

function YoutubeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8ZM9.8 15.1V8.9l5.8 3.1-5.8 3.1Z" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M7 4.5v15l12.5-7.5z" />
    </svg>
  );
}

function DocIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5M9 13h6M9 17h6" />
    </svg>
  );
}

/* ---------- images ---------- */

const img = (src: string, alt: string, width: number, height: number): LightboxImage => ({
  src: src.startsWith("/") ? src : `/images/creative/${src}`,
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
const FASHION_VIDEO = "/videos/creative/fashion-archive-poc.mp4";

/* The screen recording sits on a dark grey backdrop. This mask keeps only the phone
   (body plus side buttons), measured off the 1080x2156 frame, so the page shows through. */
const FASHION_PHONE_MASK = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1080 2156' preserveAspectRatio='none'>` +
    `<rect x='27' y='13' width='1021' height='2126' rx='182' fill='white'/>` +
    `<rect x='16' y='384' width='16' height='86' rx='5' fill='white'/>` +
    `<rect x='16' y='528' width='16' height='154' rx='5' fill='white'/>` +
    `<rect x='16' y='712' width='16' height='154' rx='5' fill='white'/>` +
    `<rect x='1044' y='620' width='17' height='247' rx='5' fill='white'/>` +
    `</svg>`,
)}")`;
const fashionVideoStyle = {
  maskImage: FASHION_PHONE_MASK,
  WebkitMaskImage: FASHION_PHONE_MASK,
  maskSize: "100% 100%",
  WebkitMaskSize: "100% 100%",
  objectFit: "fill" as const,
};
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

const ktpWebsiteImage = img("ktp-website.png", "Kappa Theta Pi website redesign", 2048, 1241);

const brandbookCovers = [
  img(cineCircleBrandbook[0], "CineCircle brandbook cover", 1400, 1400),
  img(selfServeBrandbook[0], "SelfServe brandbook cover", 1400, 1400),
];

// Pages picked for the gallery, by the page number printed in each book. Spreads are two pages side by side.
const spread = (src: string, alt: string) => img(src, alt, 2800, 1400);
const brandbookPages: { image: LightboxImage; wide?: boolean }[] = [
  { image: spread("brandbook-cc-05-06.jpg", "CineCircle brandbook, pages 5 and 6"), wide: true },
  { image: spread("brandbook-ss-05-06.jpg", "SelfServe brandbook, pages 5 and 6"), wide: true },
  { image: img("/images/cinecircle/brandbook/page-11-right.jpg", "CineCircle brandbook, page 20", 1400, 1400) },
  { image: img("/images/selfserve/brandbook/page-22.jpg", "SelfServe brandbook, page 19", 1400, 1400) },
  { image: spread("brandbook-cc-13-14.jpg", "CineCircle brandbook, pages 13 and 14"), wide: true },
  { image: spread("brandbook-ss-13-14.jpg", "SelfServe brandbook, pages 13 and 14"), wide: true },
  { image: img("/images/selfserve/brandbook/page-12.jpg", "SelfServe brandbook, page 9", 1400, 1400) },
  { image: spread("brandbook-cc-17-19.jpg", "CineCircle brandbook, pages 17 and 19"), wide: true },
  { image: spread("brandbook-ss-21-22.jpg", "SelfServe brandbook, pages 21 and 22"), wide: true },
];

// The posts I designed for @ktpneu, shown as the only posts on a mock profile
const graphicDesignPosts = [
  "https://www.instagram.com/p/DbrXBE9EeJv/",
  "https://www.instagram.com/p/DXdYSe1je_G/",
  "https://www.instagram.com/p/DTRLqIFgR1p/",
  "https://www.instagram.com/p/DcRc2rXltw9/",
  "https://www.instagram.com/p/Dclvf8hjxED/",
];

// Most posts are 4:5; these two are square (gallery tiles crop to each post's own shape)
const SQUARE_POSTS = new Set(["https://www.instagram.com/p/DXdYSe1je_G/", "https://www.instagram.com/p/DTRLqIFgR1p/"]);

/* A muted, looping video that reliably starts on its own. React doesn't put \`muted\` into the
   server-rendered HTML, so browsers block autoplay on first load; setting it and calling play()
   after mount fixes that. */
const AutoplayVideo = forwardRef<HTMLVideoElement, ComponentPropsWithoutRef<"video">>(function AutoplayVideo(props, ref) {
  const inner = useRef<HTMLVideoElement>(null);
  useImperativeHandle(ref, () => inner.current as HTMLVideoElement);
  useEffect(() => {
    const el = inner.current;
    if (!el) return;
    el.muted = true;
    el.play().catch(() => {});
  }, []);
  return <video ref={inner} autoPlay loop muted playsInline {...props} />;
});

/* ---------- each project's media, shared by the single view and the gallery modal ---------- */

function FashionMedia() {
  const lightbox = useLightbox(fashionImages);
  return (
    <div className="flex flex-col sm:flex-row sm:flex-wrap justify-center items-center gap-10 sm:gap-20 w-full">
      <AutoplayVideo
        src={FASHION_VIDEO}
        aria-label="Fashion Archive proof-of-concept walkthrough"
        controls
        style={fashionVideoStyle}
        className="h-[560px] sm:h-[680px] w-auto aspect-[1080/2156] drop-shadow-xl"
      />
      <div className="grid grid-cols-2 gap-8">
        {fashionImages.map((image, i) => (
          <ZoomTrigger
            key={image.src}
            onOpen={() => lightbox.open(i)}
            label={image.alt}
            className={`transition-transform duration-300 ease-out ${FASHION_TILE_HOVERS[i]}`}
          >
            <Image src={image.src} alt={image.alt} width={image.width} height={image.height} sizes="180px" className="h-[264px] sm:h-[320px] w-auto" />
          </ZoomTrigger>
        ))}
      </div>
      {lightbox.element}
    </div>
  );
}

function NodiMedia() {
  const lightbox = useLightbox(nodiImages);
  return (
    <div className="flex flex-col sm:flex-row sm:flex-wrap justify-center items-center gap-10 sm:gap-16 w-full">
      <ZoomTrigger
        onOpen={() => lightbox.open(0)}
        label={nodiImages[0].alt}
        className="h-56 sm:h-80 w-auto aspect-[4697/6230] relative rounded-lg overflow-hidden transition-transform duration-300 ease-out hover:rotate-2"
      >
        <Image src={nodiImages[0].src} alt={nodiImages[0].alt} fill sizes="240px" className="object-cover" />
      </ZoomTrigger>

      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {nodiImages.slice(1, 5).map((image, i) => (
          <ZoomTrigger
            key={image.src}
            onOpen={() => lightbox.open(i + 1)}
            label={image.alt}
            className={`w-32 sm:w-44 relative aspect-[3555/2032] rounded-lg overflow-hidden transition-transform duration-300 ease-out ${NODI_TILE_HOVERS[i]}`}
          >
            <Image src={image.src} alt={image.alt} fill sizes="180px" className="object-cover" />
          </ZoomTrigger>
        ))}
      </div>

      <div className="flex gap-4">
        {nodiImages.slice(5).map((image, i) => (
          <ZoomTrigger
            key={image.src}
            onOpen={() => lightbox.open(i + 5)}
            label={image.alt}
            className={`h-56 sm:h-80 w-auto aspect-[3558/6230] relative rounded-lg overflow-hidden transition-transform duration-300 ease-out ${i === 0 ? "hover:rotate-2" : "hover:-rotate-2"}`}
          >
            <Image src={image.src} alt={image.alt} fill sizes="200px" className="object-cover" />
          </ZoomTrigger>
        ))}
      </div>
      {lightbox.element}
    </div>
  );
}

function BrandbooksMedia() {
  return (
    <div className="flex flex-col gap-16 w-full max-w-3xl mx-auto">
      <div>
        <h4 className="text-base font-normal mb-3 text-center text-neutral-500">CineCircle</h4>
        <FlipBook pages={cineCircleBrandbook} alt="CineCircle brandbook" />
      </div>
      <div>
        <h4 className="text-base font-normal mb-3 text-center text-neutral-500">SelfServe</h4>
        <FlipBook pages={selfServeBrandbook} alt="SelfServe brandbook" />
      </div>
    </div>
  );
}

function KtpWebsiteMedia() {
  return (
    <div
      className="relative w-full max-w-3xl h-72 sm:h-[440px] mx-auto cursor-none"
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
        src={ktpWebsiteImage.src}
        alt={ktpWebsiteImage.alt}
        fill
        sizes="768px"
        className="object-contain transition-transform duration-500 ease-out hover:scale-125"
      />
    </div>
  );
}

function MerchMedia() {
  const lightbox = useLightbox(merchImages);
  return (
    <div className="flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-10">
      <ZoomTrigger
        onOpen={() => lightbox.open(0)}
        label={merchImages[0].alt}
        className="w-56 sm:w-72 shrink-0 -rotate-6 transition-transform duration-300 ease-out hover:-rotate-12"
      >
        <Image src={merchImages[0].src} alt={merchImages[0].alt} width={441} height={452} className="w-full h-auto drop-shadow-xl" />
      </ZoomTrigger>
      <ZoomTrigger
        onOpen={() => lightbox.open(1)}
        label={merchImages[1].alt}
        className="relative w-40 sm:w-52 aspect-[3/4] shrink-0 rounded-lg overflow-hidden drop-shadow-2xl"
      >
        <Image src={merchImages[1].src} alt={merchImages[1].alt} fill sizes="208px" className="object-cover" />
      </ZoomTrigger>
      <ZoomTrigger
        onOpen={() => lightbox.open(2)}
        label={merchImages[2].alt}
        className="w-36 sm:w-44 shrink-0 rotate-6 transition-transform duration-300 ease-out hover:rotate-12"
      >
        <Image src={merchImages[2].src} alt={merchImages[2].alt} width={600} height={600} className="w-full h-auto drop-shadow-xl" />
      </ZoomTrigger>
      {lightbox.element}
    </div>
  );
}

/* The phone's insides (Instagram embeds) are built for 400px wide, so it always renders
   at that size and is scaled down as a whole when its slot is narrower. */
const PHONE_W = 400;
const PHONE_H = 840;
function ScaledKtpPhone({ maxWidth = PHONE_W }: { maxWidth?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setScale(Math.min(el.clientWidth, maxWidth) / PHONE_W);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [maxWidth]);
  return (
    <div ref={box} className="w-full">
      <div className="mx-auto relative" style={{ width: PHONE_W * scale, height: PHONE_H * scale }}>
        <div className="absolute top-0 left-0 origin-top-left" style={{ width: PHONE_W, transform: `scale(${scale})` }}>
          <KtpInstagramPhone posts={graphicDesignPosts} />
        </div>
      </div>
    </div>
  );
}

function KtpGraphicsMedia() {
  return (
    <div className="py-4">
      <ScaledKtpPhone />
    </div>
  );
}

const CHOP_TRAILER_ID = "m8IDYzHv6PM";
const CHOP_DOC_ID = "1H8IFRc-CYZrbo0oM2B6MoyaLFj73Lftr";
const chopTrailerThumb = img("chop-chop-trailer.jpg", "Chop, Chop! trailer", 1280, 720);

const chopDocCover = img("chop-chop-design-doc.jpg", "Chop, Chop! design doc, first page", 1530, 1980);
const CHOP_DOC_URL = `https://drive.google.com/file/d/${CHOP_DOC_ID}/view`;

// The trailer is served from the site itself (YouTube's embed asks visitors to sign in);
// the YouTube link stays in the buttons above.
const CHOP_VIDEO = "/videos/creative/chop-chop-trailer.mp4";

const MOTION_TRACKER_VIDEO = "/videos/creative/motion-tracker.mp4";
const MOTION_TRACKER_ASPECT = 1080 / 1952;

function MotionTrackerMedia() {
  return (
    <div className="relative w-full rounded-xl overflow-hidden bg-black shadow-xl" style={{ aspectRatio: `1 / ${MOTION_TRACKER_ASPECT}` }}>
      <AutoplayVideo
        src={MOTION_TRACKER_VIDEO}
        aria-label="Hand and eye tracking demo"
        className="absolute inset-0 w-full h-full object-cover"
      />
    </div>
  );
}

/* The trailer plays muted on a loop as soon as it loads; the speaker button turns the music on. */
function ChopTrailer() {
  const video = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const toggleSound = () => {
    const el = video.current;
    if (!el) return;
    el.muted = !muted;
    if (muted) void el.play();
    setMuted(!muted);
  };
  return (
    <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-black shadow-xl">
      <AutoplayVideo
        ref={video}
        src={CHOP_VIDEO}
        poster={chopTrailerThumb.src}
        aria-label="Chop, Chop! trailer"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <button
        type="button"
        onClick={toggleSound}
        aria-label={muted ? "Turn the music on" : "Mute the music"}
        aria-pressed={!muted}
        className="absolute bottom-3 right-3 w-10 h-10 flex items-center justify-center rounded-full bg-white/90 text-neutral-900 shadow-lg transition-transform hover:scale-105"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor" />
          {muted ? <path d="m22 9-6 6M16 9l6 6" /> : <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />}
        </svg>
      </button>
    </div>
  );
}

function ChopDocSticker({ className = "w-48 sm:w-56" }: { className?: string }) {
  return (
    <a
      href={CHOP_DOC_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Open the Chop, Chop! design doc"
      onMouseEnter={() => setCursorStyled("Read", "DESIGN DOC")}
      onMouseLeave={() => setCursorLabel(null)}
      className={`block shrink-0 transition-transform duration-300 ease-out hover:-translate-y-1.5 hover:-rotate-2 ${className}`}
    >
      <span className={`block ${STICKER}`}>
        <Image src={chopDocCover.src} alt={chopDocCover.alt} width={chopDocCover.width} height={chopDocCover.height} sizes="224px" className="block w-full h-auto" />
      </span>
    </a>
  );
}

function ChopChopMedia() {
  return (
    <div className="flex flex-col md:flex-row items-center gap-8 w-full">
      <div className="w-full md:flex-1">
        <ChopTrailer />
      </div>
      <ChopDocSticker />
    </div>
  );
}

// In the order you'd play it
const pixelImages = [
  img("pixel-dress-up-1.jpg", "Pixel Dress Up: how to play screen", 2490, 1598),
  img("pixel-dress-up-2.jpg", "Pixel Dress Up: Rowen's closet with the Coquette dress code", 2488, 1596),
  img("pixel-dress-up-3.jpg", "Pixel Dress Up: an outfit coming together", 2492, 1598),
  img("pixel-dress-up-4.jpg", "Pixel Dress Up: are you done? prompt", 2490, 1596),
  img("pixel-dress-up-5.jpg", "Pixel Dress Up: time's up screen", 2490, 1592),
  img("pixel-dress-up-6.jpg", "Pixel Dress Up: the final look", 2492, 1600),
];

const PIXEL_GAME_URL = "/play/pixel-dress-up/index.html";

// The screen people see first, in the modal and the gallery, until they hit play
const PIXEL_COVER_INDEX = 2;

/* Shows the cover screen with a play button; the game only loads once someone wants to play. */
function PixelGame({ className = "" }: { className?: string }) {
  const [playing, setPlaying] = useState(false);
  const cover = pixelImages[PIXEL_COVER_INDEX];
  return (
    <div className={`relative aspect-[1000/650] rounded-xl overflow-hidden shadow-xl bg-[#8c8c8c] ${className}`}>
      {playing ? (
        <iframe src={PIXEL_GAME_URL} title="Pixel Dress Up, playable" autoFocus className="absolute inset-0 w-full h-full border-0" />
      ) : (
        <button
          type="button"
          onClick={() => {
            setCursorLabel(null);
            setPlaying(true);
          }}
          onMouseEnter={() => setCursorStyled("Play", "PIXEL DRESS UP")}
          onMouseLeave={() => setCursorLabel(null)}
          aria-label="Play Pixel Dress Up"
          className="group/play absolute inset-0"
        >
          <Image src={cover.src} alt={cover.alt} fill sizes="(min-width: 1024px) 800px, 90vw" className="object-cover" />
          <span className="absolute inset-0 flex items-center justify-center bg-black/10 transition-colors group-hover/play:bg-black/25">
            <span className="flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-neutral-900 shadow-lg transition-transform group-hover/play:scale-105">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d="M7 4.5v15l12.5-7.5z" />
              </svg>
              Play
            </span>
          </span>
        </button>
      )}
    </div>
  );
}

const typePosterImages = [
  img("poster-lyrics-1.jpg", "Lyric poster: sometimes it feels like there's a war in my mind, in grey and black", 2032, 2869),
  img("poster-lyrics-2.jpg", "Lyric poster: the same lyric in pink on green", 2032, 2869),
  img("poster-serif-instrument.jpg", "Type specimen broadside for Instrument Serif", 2026, 2884),
  img("poster-satoshi.jpg", "Type specimen broadside for Satoshi", 2025, 2883),
];
const mariasImages = [
  img("poster-marias-submarine.jpg", "The Marías Submarine tour poster", 720, 900),
  img("poster-marias-trace.jpg", "The Marías poster: hold me, console me and then I'll leave without a trace", 736, 1027),
];
const arMenuImage = img("ar-menu.jpg", "AR menu concept: drink cards floating above two cocktails", 1169, 1190);

const POSTER_TILTS = ["hover:-rotate-2", "hover:rotate-2", "hover:-rotate-1", "hover:rotate-1"];

/* A row of posters, each lifting and tilting on hover; click for full size. */
function PosterRow({ images, className }: { images: LightboxImage[]; className: string }) {
  const lightbox = useLightbox(images);
  return (
    <div className="flex flex-wrap justify-center gap-6 sm:gap-8 w-full">
      {images.map((image, i) => (
        <ZoomTrigger
          key={image.src}
          onOpen={() => lightbox.open(i)}
          label={image.alt}
          className={`${className} shrink-0 transition-transform duration-300 ease-out hover:-translate-y-1.5 ${POSTER_TILTS[i % POSTER_TILTS.length]}`}
        >
          <span className={`block ${STICKER}`}>
            <Image src={image.src} alt={image.alt} width={image.width} height={image.height} sizes="320px" className="block w-full h-auto" />
          </span>
        </ZoomTrigger>
      ))}
      {lightbox.element}
    </div>
  );
}

function TypePostersMedia() {
  return <PosterRow images={typePosterImages} className="w-36 sm:w-44 lg:w-48" />;
}

function MariasPostersMedia() {
  return <PosterRow images={mariasImages} className="w-56 sm:w-72" />;
}

function ArMenuMedia() {
  const lightbox = useLightbox([arMenuImage]);
  return (
    <div className="flex justify-center w-full">
      <ZoomTrigger onOpen={() => lightbox.open(0)} label={arMenuImage.alt} className="w-full max-w-lg rounded-xl overflow-hidden shadow-xl">
        <Image src={arMenuImage.src} alt={arMenuImage.alt} width={arMenuImage.width} height={arMenuImage.height} sizes="512px" className="w-full h-auto" />
      </ZoomTrigger>
      {lightbox.element}
    </div>
  );
}

/* Posters and the design doc sit in a thick white rounded border with a hairline and a soft shadow, like stickers. */
const STICKER =
  "rounded-2xl border-[6px] sm:border-8 border-white bg-white ring-1 ring-neutral-200 shadow-[0_14px_32px_-12px_rgba(0,0,0,0.3)] overflow-hidden";

/* ---------- carousel: one big slide, arrows, and a strip of previews ---------- */

type Frame = "sticker" | "rounded" | "none";
type Slide =
  | { kind: "image"; image: LightboxImage; frame?: Frame }
  | { kind: "custom"; label: string; thumb: ReactNode; render: () => ReactNode };

const FRAME_CLASS: Record<Frame, string> = {
  sticker: STICKER,
  rounded: "rounded-xl overflow-hidden shadow-xl",
  none: "drop-shadow-xl",
};

function ArrowButton({ dir, onClick }: { dir: -1 | 1; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={dir === -1 ? "Previous" : "Next"}
      className="w-10 h-10 shrink-0 flex items-center justify-center rounded-full border border-neutral-300 bg-white text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-900"
    >
      {dir === -1 ? "←" : "→"}
    </button>
  );
}

/* Previews pick the big slide; the big slide (if it's an image) opens full size, tilting and lifting on hover. */
function Carousel({ slides }: { slides: Slide[] }) {
  const [index, setIndex] = useState(0);
  const images = useMemo(() => slides.flatMap((s) => (s.kind === "image" ? [s.image] : [])), [slides]);
  const lightbox = useLightbox(images);
  const count = slides.length;
  const step = useCallback((dir: 1 | -1) => setIndex((i) => (i + dir + count) % count), [count]);

  // Arrow keys page the carousel while it's the top layer (a lightbox handles its own)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (document.querySelectorAll('[aria-modal="true"]').length > 1) return;
      if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step]);

  const slide = slides[index];
  const STAGE = "h-[min(58vh,540px)]";
  let main: ReactNode;
  if (slide.kind === "image") {
    const frame = slide.frame ?? "rounded";
    main = (
      <ZoomTrigger
        key={slide.image.src}
        onOpen={() => lightbox.open(images.indexOf(slide.image))}
        label={slide.image.alt}
        className={`max-h-full transition-transform duration-300 ease-out hover:-translate-y-1.5 ${index % 2 ? "hover:rotate-2" : "hover:-rotate-2"} animate-[intro-fade_0.3s_ease-out]`}
      >
        <span className={`block ${FRAME_CLASS[frame]}`}>
          <Image
            src={slide.image.src}
            alt={slide.image.alt}
            width={slide.image.width}
            height={slide.image.height}
            sizes="(min-width: 1024px) 800px, 90vw"
            className="block w-auto h-auto max-w-full max-h-[calc(min(58vh,540px)-16px)]"
          />
        </span>
      </ZoomTrigger>
    );
  } else {
    main = (
      <div key={slide.label} className="w-full h-full flex items-center justify-center animate-[intro-fade_0.3s_ease-out]">
        {slide.render()}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-5 w-full">
      <div className="flex items-center gap-3 sm:gap-6 w-full">
        <ArrowButton dir={-1} onClick={() => step(-1)} />
        <div className={`flex-1 min-w-0 ${STAGE} flex items-center justify-center`}>{main}</div>
        <ArrowButton dir={1} onClick={() => step(1)} />
      </div>
      <p className="text-xs tabular-nums text-neutral-400" aria-live="polite">
        {index + 1} / {count}
      </p>
      <div className="flex gap-2 sm:gap-3 max-w-full overflow-x-auto px-1 py-2 [scrollbar-width:none]">
        {slides.map((s, i) => (
          <button
            key={s.kind === "image" ? s.image.src : s.label}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={`Show ${s.kind === "image" ? s.image.alt : s.label}`}
            aria-current={i === index}
            className={`relative h-14 sm:h-16 shrink-0 rounded-md overflow-hidden bg-neutral-100 transition-all duration-200 ${
              i === index ? "ring-2 ring-neutral-900 ring-offset-2" : "opacity-50 hover:opacity-100"
            }`}
          >
            {s.kind === "image" ? (
              <Image src={s.image.src} alt="" width={s.image.width} height={s.image.height} sizes="120px" className="h-full w-auto" />
            ) : (
              s.thumb
            )}
          </button>
        ))}
      </div>
      {lightbox.element}
    </div>
  );
}

const imageSlides = (images: LightboxImage[], frame: Frame = "rounded"): Slide[] => images.map((image) => ({ kind: "image", image, frame }));

/* First slide is the game itself (ported from Processing to canvas JS, served from /public/play);
   the rest are screens for anyone who'd rather look than play. */
const pixelSlides: Slide[] = [
  {
    kind: "custom",
    label: "Play the game",
    thumb: (
      <span className="relative block h-full aspect-[1000/650]">
        <Image src={pixelImages[PIXEL_COVER_INDEX].src} alt="" fill sizes="120px" className="object-cover" />
        <span className="absolute inset-0 flex items-center justify-center bg-black/35 text-[10px] font-medium tracking-wide text-white uppercase">
          Play
        </span>
      </span>
    ),
    render: () => <PixelGame className="h-full max-w-full" />,
  },
  // Every other screen (the cover already shows on the first slide)
  ...imageSlides(pixelImages.filter((_, i) => i !== PIXEL_COVER_INDEX)),
];

function PixelDressUpMedia() {
  return <Carousel slides={pixelSlides} />;
}


/* Stand-in boxes for projects whose assets aren't in yet. */
/* ---------- projects ---------- */

type Tile =
  // span: two columns wide in the gallery; inset: the image's share of that width (for smaller-but-wider tiles)
  // sticker: drawn like the posters in the modal, white border and all
  | { kind: "image"; image: LightboxImage; span?: 2; inset?: number; sticker?: boolean }
  | { kind: "game"; aspect: number }
  | { kind: "video"; src: string; label: string; aspect: number } // aspect = height / width
  | { kind: "instagram"; url: string; aspect: number }
  | { kind: "trailer"; src: string; poster: LightboxImage }
  | { kind: "clip"; src: string; label: string; aspect: number } // a wide video, two columns in the gallery
  | { kind: "placeholder"; label: string; aspect: number };

type Project = {
  id: string;
  title: string;
  description: ReactNode;
  tags: Tag[];
  links: PillLinkProps[];
  year?: string;
  Media: ComponentType;
  slides?: Slide[]; // when set, the modal shows these in a carousel instead of Media
  tiles: Tile[];
  placeholder?: boolean;
};

const imageTiles = (images: LightboxImage[]): Tile[] => images.map((image) => ({ kind: "image", image }));

const projects: Project[] = [
  {
    id: "fashion-archive",
    year: "2026",
    title: "Fashion Archive",
    description:
      "A mini passion project I worked on while playing around with the new Claude Code and Figma MCP to keep track of all of my outfits, like my very own fashion diary!",
    tags: ["AR/VR", "UX/UI"],
    links: [{ href: "https://github.com/rowenlatif/fashion-archive", icon: <GithubIcon />, text: "View GitHub", label: "Fashion Archive GitHub repo" }],
    Media: FashionMedia,
    tiles: [{ kind: "video", src: FASHION_VIDEO, label: "Fashion Archive walkthrough", aspect: 2156 / 1080 }, ...imageTiles(fashionImages)],
  },
  {
    id: "ar-menu",
    year: "2024",
    title: "AR Cocktail Menu",
    description:
      "A concept for an augmented reality bar menu: point your phone at a drink and its card floats beside it, with what's in it, how it tastes and what it costs. Still in progress!",
    tags: ["AR/VR", "UX/UI"],
    links: [],
    Media: ArMenuMedia,
    tiles: imageTiles([arMenuImage]),
  },
  {
    id: "hand-eye-tracking",
    title: "Hand & Eye Tracking",
    description: "An AR/VR experiment in hand and eye tracking interactions. Currently in the works, so check back soon!",
    tags: ["AR/VR"],
    links: [],
    Media: MotionTrackerMedia,
    tiles: [{ kind: "clip", src: MOTION_TRACKER_VIDEO, label: "Hand and eye tracking demo", aspect: MOTION_TRACKER_ASPECT }],
  },
  {
    id: "chop-chop",
    year: "2026",
    title: "Chop, Chop!",
    description:
      "A 3D cooking game built in Unity for my Game Programming class. Our team made a trailer, a playable demo and a full design doc.",
    tags: ["Game Dev"],
    links: [
      { href: `https://www.youtube.com/watch?v=${CHOP_TRAILER_ID}`, icon: <YoutubeIcon />, text: "Watch Trailer", label: "Chop, Chop! trailer on YouTube" },
      {
        href: "https://play.unity.com/en/games/daae91c0-8979-47a8-b2c6-4761823c033c/fp1-group-4-chop-chop",
        icon: <PlayIcon />,
        text: "Play Demo",
        label: "Chop, Chop! playable demo on Unity Play",
      },
      { href: CHOP_DOC_URL, icon: <DocIcon />, text: "Design Doc", label: "Chop, Chop! design doc" },
    ],
    Media: ChopChopMedia,
    tiles: [{ kind: "trailer", src: CHOP_VIDEO, poster: chopTrailerThumb }, { kind: "image", image: chopDocCover, sticker: true }],
  },
  {
    id: "pixel-dress-up",
    year: "2024",
    title: "Pixel Dress Up",
    description:
      "Rowen is late for her party! A pixel dress up game I made for a class, where you have three minutes to style her to the dress code. Every asset in it was hand drawn by me.",
    tags: ["Game Dev"],
    links: [{ href: PIXEL_GAME_URL, icon: <PlayIcon />, text: "Play Game", label: "Play Pixel Dress Up in a new tab" }],
    Media: PixelDressUpMedia,
    tiles: [{ kind: "game", aspect: 650 / 1000 }, ...imageTiles([pixelImages[5], pixelImages[3]])],
  },
  {
    id: "nodi-cafe",
    year: "2026",
    title: "NODI Cafe",
    description: (
      <>
        Branding a South Asian inspired coffee shop that I will be opening with my friends in Philly! &quot;Nodi&quot; means
        river in Bangla.
      </>
    ),
    tags: ["Branding", "Posters"],
    links: [],
    Media: NodiMedia,
    slides: imageSlides(nodiImages),
    tiles: imageTiles(nodiImages),
  },
  {
    id: "brandbooks",
    year: "2025–2026",
    title: "Brandbooks",
    description:
      "Every product I design gets a brand to match. These books capture the identities I built for CineCircle, a social app for Indian cinema fans, and SelfServe, an AI-powered operations platform for boutique hotels, so anyone building on them can speak the same visual language.",
    tags: ["Branding"],
    links: [],
    Media: BrandbooksMedia,
    tiles: [
      ...imageTiles(brandbookCovers),
      ...brandbookPages.map(({ image, wide }): Tile => ({ kind: "image", image, span: wide ? 2 : undefined })),
    ],
  },
  {
    id: "ktp-website",
    year: "2026",
    title: "KTP Website Redesign",
    description:
      "As VP of Marketing for Kappa Theta Pi, it was imperative that I refreshed our very outdated website because this was a very common entry point for many prospective members. First impressions matter!",
    tags: ["UX/UI"],
    links: [
      { href: "https://github.com/ktpNortheastern/ktpwebsite", icon: <GithubIcon />, text: "View GitHub", label: "Kappa Theta Pi website GitHub repo" },
      { icon: <LinkIcon />, text: "Visit Site", label: "Live site" },
    ],
    Media: KtpWebsiteMedia,
    tiles: imageTiles([ktpWebsiteImage]),
  },
  {
    id: "ktp-merch",
    year: "2025–2026",
    title: "KTP Merch",
    description:
      "My favorite part of holding a design leadership position was creating fun, unique merch for the entire org and seeing it come to life!",
    tags: ["Branding"],
    links: [],
    Media: MerchMedia,
    tiles: [
      { kind: "image", image: img("ktp-hoodie-trim.png", "Kappa Theta Pi hoodie merch", 340, 349), span: 2, inset: 0.68 },
      { kind: "image", image: merchImages[1] },
      { kind: "image", image: img("ktp-tee-trim.png", "Kappa Theta Pi t-shirt merch", 1400, 1307), span: 2, inset: 0.68 },
    ],
  },
  {
    id: "ktp-graphics",
    year: "2024–2026",
    title: "KTP Graphic Design",
    description:
      "Social media is where I get to have the most fun with KTP's brand! I create all of our graphics from scratch in Figma, experimenting with different visual directions while keeping everything rooted in the techy, web-inspired identity I built for the org.",
    tags: ["Branding", "Posters"],
    links: [{ href: "https://www.instagram.com/ktpneu/", icon: <InstagramIcon />, text: "View Instagram", label: "Kappa Theta Pi Instagram" }],
    Media: KtpGraphicsMedia,
    tiles: graphicDesignPosts.map((url) => ({ kind: "instagram", url, aspect: SQUARE_POSTS.has(url) ? 1 : 5 / 4 })),
  },
  {
    id: "type-posters",
    title: "Typography Posters",
    description:
      "One of my favorite classes I've ever taken! Type 1 was all about letting type carry everything on its own. For the lyric posters, I took the same Lana Del Rey line and pushed it two ways, breaking words apart and playing with scale and spacing until the layout felt like the lyric. I also made specimen broadsides for Instrument Serif and Satoshi to show off what makes each typeface special.",
    tags: ["Posters"],
    links: [],
    Media: TypePostersMedia,
    tiles: imageTiles(typePosterImages),
  },
  {
    id: "marias-posters",
    title: "The Marías Posters",
    description: "Two concert posters for The Marías, my favorite band.",
    tags: ["Posters"],
    links: [],
    Media: MariasPostersMedia,
    tiles: imageTiles(mariasImages),
  },
];

/* ---------- shared bits ---------- */

function TagList({ tags }: { tags: Tag[] }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {tags.map((tag) => (
        <li key={tag} className="rounded-full border border-neutral-200 bg-white px-2.5 py-0.5 text-[11px] tracking-wide text-neutral-500 uppercase">
          {tag}
        </li>
      ))}
    </ul>
  );
}

function ProjectHeader({ project, titleId, as: Heading = "h2" }: { project: Project; titleId?: string; as?: "h2" | "h3" }) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-3">
        <Heading id={titleId} className="text-2xl font-normal">
          {project.title}
        </Heading>
        {project.year && <span className="text-sm tabular-nums text-neutral-400">{project.year}</span>}
        <TagList tags={project.tags} />
      </div>
      <p className="text-base text-neutral-500 max-w-xl mb-4 text-pretty">{project.description}</p>
      {project.links.length > 0 && (
        <div className="flex flex-wrap gap-3 mb-6">
          {project.links.map((link) => (
            <PillLink key={link.text} {...link} />
          ))}
        </div>
      )}
    </>
  );
}

/* ---------- gallery ---------- */

/* Columns by viewport width; stays at 3 until mounted so the server render matches. */
function useColumnCount() {
  const [count, setCount] = useState(3);
  useEffect(() => {
    const update = () => setCount(window.innerWidth < 640 ? 2 : window.innerWidth < 1280 ? 3 : 4);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  return count;
}

type PlacedTile = { tile: Tile; project: Project; key: string };

/* Tiles follow the saved order (gallery-layout.json, set in arrange mode). Any tile not in it yet
   goes after, spread evenly so big projects (the brandbooks) don't pile up and work stays mixed. */
function orderTiles(list: Project[], order: string[]): PlacedTile[] {
  const rank = new Map(order.map((key, i) => [key, i]));
  const placed = list.flatMap((project, p) =>
    project.tiles.map((tile, k) => {
      const key = `${project.id}-${k}`;
      return { tile, project, key, at: rank.get(key) ?? order.length + (k + 0.5) / project.tiles.length + p * 0.001 };
    }),
  );
  return placed.sort((a, b) => a.at - b.at);
}

/* Moves tiles, keeping their order among themselves, next to another in the full order (so it works while a filter is on). */
function moveTiles(order: string[], moving: string[], to: string, after: boolean) {
  const all = orderTiles(projects, order).map((t) => t.key);
  const set = new Set(moving);
  const keys = all.filter((k) => !set.has(k));
  keys.splice(keys.indexOf(to) + (after ? 1 : 0), 0, ...all.filter((k) => set.has(k)));
  return keys;
}

function tileAspect(tile: Tile) {
  if (tile.kind === "image") return (tile.image.height / tile.image.width) * (tile.inset ?? 1);
  if (tile.kind === "trailer") return tile.poster.height / tile.poster.width;
  return tile.aspect;
}

// Breathing room around a sticker tile (so its shadow and tilt aren't clipped), plus its 8px border each side
const STICKER_TILE_PAD = 20;
const tileExtraHeight = (tile: Tile) => (tile.kind === "image" && tile.sticker ? 2 * STICKER_TILE_PAD + 16 : 0);

const tileSpan = (tile: Tile) => (tile.kind === "game" || tile.kind === "trailer" || tile.kind === "clip" || (tile.kind === "image" && tile.span) ? 2 : 1);

/* One KTP post as a tile in its own shape: its embed, scaled to the tile's width with the header cropped off. */
const IG_EMBED_W = 326;
const IG_EMBED_HEADER = 54;
function InstagramPostTile({ url, aspect }: { url: string; aspect: number }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setScale(el.clientWidth / IG_EMBED_W);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={box} className="relative w-full overflow-hidden bg-neutral-100" style={{ aspectRatio: `1 / ${aspect}` }}>
      {scale > 0 && (
        <iframe
          src={`${url.replace(/\/$/, "")}/embed/`}
          title="Kappa Theta Pi Instagram post"
          loading="lazy"
          tabIndex={-1}
          scrolling="no"
          aria-hidden
          className="absolute left-0 top-0 origin-top-left pointer-events-none border-0"
          style={{
            width: IG_EMBED_W,
            height: IG_EMBED_HEADER + IG_EMBED_W * 1.25,
            transform: `scale(${scale}) translateY(${-IG_EMBED_HEADER}px)`,
          }}
        />
      )}
    </div>
  );
}

function GalleryTile({ placed, onOpen }: { placed: PlacedTile; onOpen: () => void }) {
  const { tile, project } = placed;
  let body: ReactNode;
  if (tile.kind === "image" && tile.sticker) {
    body = (
      <div style={{ padding: STICKER_TILE_PAD }}>
        <span className={`block ${STICKER} transition-transform duration-300 ease-out group-hover:-translate-y-1.5 group-hover:-rotate-2`}>
          <Image
            src={tile.image.src}
            alt={tile.image.alt}
            width={tile.image.width}
            height={tile.image.height}
            sizes="(min-width: 1280px) 22vw, 45vw"
            className="block w-full h-auto"
          />
        </span>
      </div>
    );
  } else if (tile.kind === "image") {
    body = (
      <Image
        src={tile.image.src}
        alt={tile.image.alt}
        width={tile.image.width}
        height={tile.image.height}
        sizes={tile.span ? "(min-width: 1280px) 45vw, 60vw" : "(min-width: 1280px) 22vw, (min-width: 640px) 30vw, 45vw"}
        className="h-auto mx-auto"
        style={{ width: `${(tile.inset ?? 1) * 100}%` }}
      />
    );
  } else if (tile.kind === "video") {
    body = (
      <div className="bg-neutral-100 p-4">
        <AutoplayVideo
          src={tile.src}
          aria-label={tile.label}
          className="w-full h-auto block"
          style={{ ...fashionVideoStyle, aspectRatio: `1 / ${tile.aspect}` }}
        />
      </div>
    );
  } else if (tile.kind === "instagram") {
    body = <InstagramPostTile url={tile.url} aspect={tile.aspect} />;
  } else if (tile.kind === "trailer") {
    body = (
      <AutoplayVideo
        src={tile.src}
        poster={tile.poster.src}
        aria-label={tile.poster.alt}
        className="block w-full aspect-video object-cover bg-black"
      />
    );
  } else if (tile.kind === "clip") {
    body = (
      <AutoplayVideo
        src={tile.src}
        aria-label={tile.label}
        className="block w-full object-cover bg-black"
        style={{ aspectRatio: `1 / ${tile.aspect}` }}
      />
    );
  } else if (tile.kind === "game") {
    body = <PixelGame className="!rounded-none !shadow-none" />;
  } else {
    body = (
      <div
        style={{ aspectRatio: `1 / ${tile.aspect}` }}
        className="w-full flex items-center justify-center border border-dashed border-neutral-300 bg-neutral-50 px-4 text-center text-[11px] tracking-wide text-neutral-400 uppercase rounded-xl"
      >
        {tile.label}
        <br />
        coming soon
      </div>
    );
  }

  return (
    <div className="group relative w-full overflow-hidden rounded-xl gallery-tile-in has-[button:focus-visible]:outline-2 has-[button:focus-visible]:outline-offset-4 has-[button:focus-visible]:outline-neutral-900">
      <div className={tile.kind === "game" || (tile.kind === "image" && tile.sticker) ? "" : "transition-transform duration-500 ease-out group-hover:scale-[1.03]"}>{body}</div>
      <span className={`pointer-events-none absolute inset-x-0 bottom-0 px-4 pb-4 pt-16 text-base font-medium text-white bg-gradient-to-t from-black/75 via-black/35 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 ${tile.kind === "game" ? "hidden" : ""}`}>
        {project.title}
      </span>
      {tile.kind === "game" ? (
        // The game is playable right in the tile, so only this corner button opens the project
        <button
          type="button"
          onClick={onOpen}
          onMouseEnter={() => setCursorStyled("View", project.title.toUpperCase())}
          onMouseLeave={() => setCursorLabel(null)}
          className="absolute top-3 right-3 rounded-full bg-white/90 px-3 py-1 text-xs text-neutral-900 shadow-md transition-colors hover:bg-white"
        >
          About this game ↗
        </button>
      ) : (
        /* A sibling over the tile rather than a wrapper, so tiles with their own buttons (the phone) stay valid */
        <button
          type="button"
          onClick={onOpen}
          aria-label={`Open ${project.title}`}
          onMouseEnter={() => setCursorStyled("View", project.title.toUpperCase())}
          onMouseLeave={() => setCursorLabel(null)}
          className="absolute inset-0 outline-none"
        />
      )}
    </div>
  );
}

/* Masonry on a CSS grid: rows are 4px tall and each tile spans as many as its height needs,
   so tiles pack tightly while some (the merch) can stretch across two columns. */
const ROW_UNIT = 4;
type ArrangeProps = {
  order: string[];
  hidden: Set<string>;
  selected: Set<string>;
  arranging: boolean;
  onMove: (moving: string[], to: string, after: boolean) => void;
  onSelect: (key: string) => void;
};
function Gallery({
  list,
  onOpen,
  order,
  hidden,
  selected,
  arranging,
  onMove,
  onSelect,
}: { list: Project[]; onOpen: (id: string) => void } & ArrangeProps) {
  const [moving, setMoving] = useState<string[] | null>(null);
  const [dropAt, setDropAt] = useState<{ key: string; after: boolean } | null>(null);
  const columns = useColumnCount();
  const grid = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(960);
  const [gap, setGap] = useState(32);
  useEffect(() => {
    const el = grid.current;
    if (!el) return;
    const measure = () => {
      setWidth(el.clientWidth);
      setGap(parseFloat(getComputedStyle(el).columnGap) || 0);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // While arranging, hidden tiles stay in place (faded) so they can be brought back
  const tiles = useMemo(
    () => orderTiles(list, order).filter((t) => arranging || !hidden.has(t.key)),
    [list, order, hidden, arranging],
  );
  const colWidth = (width - gap * (columns - 1)) / columns;

  return (
    <div
      ref={grid}
      className="grid gap-x-6 sm:gap-x-8 grid-flow-row-dense"
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, gridAutoRows: ROW_UNIT }}
    >
      {tiles.map((placed) => {
        const span = columns >= 3 ? tileSpan(placed.tile) : 1;
        const tileWidth = colWidth * span + gap * (span - 1);
        const extra = tileExtraHeight(placed.tile);
        const rows = Math.ceil(((tileWidth - extra) * tileAspect(placed.tile) + extra + gap) / ROW_UNIT);
        return (
          <div key={placed.key} className="relative" style={{ gridColumn: `span ${span}`, gridRow: `span ${rows}`, paddingBottom: gap }}>
            <GalleryTile placed={placed} onOpen={() => onOpen(placed.project.id)} />
            {arranging && (
              // Covers the tile so it can't be clicked or played. Click selects; dragging a selected tile
              // carries the whole selection. The drop side shows as a bar left or right.
              <div
                draggable
                data-cursor-plain
                onClick={() => onSelect(placed.key)}
                onDragStart={(e) => {
                  e.dataTransfer.effectAllowed = "move";
                  setMoving(selected.has(placed.key) ? [...selected] : [placed.key]);
                }}
                onDragEnd={() => {
                  setMoving(null);
                  setDropAt(null);
                }}
                onDragOver={(e) => {
                  if (!moving || moving.includes(placed.key)) return;
                  e.preventDefault();
                  const box = e.currentTarget.getBoundingClientRect();
                  const after = e.clientX > box.left + box.width / 2;
                  if (dropAt?.key !== placed.key || dropAt.after !== after) setDropAt({ key: placed.key, after });
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (moving && dropAt) onMove(moving, dropAt.key, dropAt.after);
                  setMoving(null);
                  setDropAt(null);
                }}
                className={`absolute inset-x-0 top-0 z-10 cursor-grab rounded-xl active:cursor-grabbing ${
                  selected.has(placed.key)
                    ? "border-4 border-blue-500 bg-blue-500/15"
                    : "border-2 border-dashed border-neutral-400/70 hover:bg-white/20"
                } ${hidden.has(placed.key) ? "bg-white/75" : ""} ${moving?.includes(placed.key) ? "opacity-50" : ""}`}
                style={{ bottom: gap }}
              >
                <span className="absolute top-2 left-2 rounded-full bg-neutral-900/80 px-2 py-0.5 text-[11px] text-white">
                  {hidden.has(placed.key) ? "Hidden · " : ""}
                  {placed.project.title}
                </span>
                {selected.has(placed.key) && (
                  <span className="absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full bg-blue-500 text-sm text-white">✓</span>
                )}
                {dropAt?.key === placed.key && (
                  <span className={`absolute inset-y-0 w-1.5 rounded-full bg-blue-500 ${dropAt.after ? "-right-4" : "-left-4"}`} />
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ---------- project modal ---------- */

function ProjectModal({ project, onClose }: { project: Project; onClose: () => void }) {
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    opener.current = document.activeElement as HTMLElement | null;
    setCursorLabel(null);
    const onKey = (e: KeyboardEvent) => {
      // A lightbox opened from inside the modal handles its own Esc.
      if (e.key === "Escape" && document.querySelectorAll('[aria-modal="true"]').length === 1) onClose();
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      opener.current?.focus({ preventScroll: true });
    };
  }, [onClose]);

  const { Media, slides } = project;
  const titleId = `${project.id}-modal-title`;

  return createPortal(
    <div
      onClick={onClose}
      className="fixed inset-0 z-[80] overflow-y-auto bg-black/25 backdrop-blur-md animate-[intro-fade_0.25s_ease-out]"
    >
      <div className="min-h-full flex items-start justify-center px-4 py-10 sm:px-10 sm:py-16">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-5xl min-h-[min(860px,calc(100vh-8rem))] flex flex-col rounded-2xl bg-white p-6 sm:p-12 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.35)] modal-pop-in"
        >
          <button
            type="button"
            onClick={onClose}
            autoFocus
            aria-label="Close"
            className="absolute top-4 right-4 sm:top-6 sm:right-6 w-10 h-10 flex items-center justify-center rounded-full text-neutral-500 transition-colors hover:text-neutral-900 hover:bg-neutral-100"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden>
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
          <div className="pr-10">
            <ProjectHeader project={project} titleId={titleId} />
          </div>
          <div className="mt-8 flex-1 flex flex-col justify-center">
            {slides ? <Carousel slides={slides} /> : <Media />}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

/* ---------- page ---------- */

type View = "gallery" | "single";

function ViewToggle({ view, onChange }: { view: View; onChange: (v: View) => void }) {
  const options: { value: View; label: string; icon: ReactNode }[] = [
    {
      value: "gallery",
      label: "Gallery",
      icon: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <rect x="3" y="3" width="8" height="11" rx="1.5" />
          <rect x="13" y="3" width="8" height="7" rx="1.5" />
          <rect x="3" y="16" width="8" height="5" rx="1.5" />
          <rect x="13" y="12" width="8" height="9" rx="1.5" />
        </svg>
      ),
    },
    {
      value: "single",
      label: "Single",
      icon: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <rect x="3" y="3" width="18" height="8" rx="1.5" />
          <rect x="3" y="13" width="18" height="8" rx="1.5" />
        </svg>
      ),
    },
  ];
  return (
    <div role="radiogroup" aria-label="Layout" className="inline-flex rounded-full border border-neutral-300 bg-white p-1 text-sm">
      {options.map((o) => {
        const active = view === o.value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 transition-colors ${
              active ? "bg-neutral-900 text-white" : "text-neutral-500 hover:text-neutral-900"
            }`}
          >
            {o.icon}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

// A black "Filter" button; clicking it slides the tag pills out to its right.
// While closed it shows the active tag, so a filtered view never looks unfiltered.
function TagFilter({ active, onChange }: { active: Tag | null; onChange: (t: Tag | null) => void }) {
  const [open, setOpen] = useState(false);
  const options: (Tag | null)[] = [null, ...TAGS];
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="tag-filter-options"
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-1.5 rounded-full border border-neutral-900 bg-neutral-900 px-3.5 py-1 text-sm text-white transition-colors hover:bg-neutral-700"
      >
        Filter
        {!open && active && <span className="text-white/60">· {active}</span>}
      </button>
      {open && (
        <div id="tag-filter-options" role="radiogroup" aria-label="Filter by tag" className="flex flex-wrap gap-2">
          {options.map((tag, i) => {
            const selected = active === tag;
            return (
              <button
                key={tag ?? "all"}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onChange(tag)}
                style={{ animation: `tag-pill-in 0.3s cubic-bezier(0.16, 1, 0.3, 1) ${i * 35}ms backwards` }}
                className={`rounded-full border px-3.5 py-1 text-sm transition-colors ${
                  selected
                    ? "border-neutral-900 bg-white text-neutral-900"
                    : "border-neutral-300 bg-white text-neutral-600 hover:border-neutral-500 hover:text-neutral-900"
                }`}
              >
                {tag ?? "All"}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function CreativePage() {
  const [view, setView] = useState<View>("gallery");
  const [tag, setTag] = useState<Tag | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  const list = useMemo(() => (tag ? projects.filter((p) => p.tags.includes(tag)) : projects), [tag]);
  const openProject = projects.find((p) => p.id === openId) ?? null;
  const closeModal = useCallback(() => setOpenId(null), []);

  const [order, setOrder] = useState(SAVED_ORDER);
  const [hidden, setHidden] = useState(() => new Set(SAVED_HIDDEN));
  const [selected, setSelected] = useState<Set<string>>(() => new Set());
  const [arranging, setArranging] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const moveTilesTo = useCallback((moving: string[], to: string, after: boolean) => {
    setOrder((o) => moveTiles(o, moving, to, after));
    setSaveState("idle");
  }, []);
  const toggleSelected = useCallback((key: string) => {
    setSelected((s) => {
      const next = new Set(s);
      if (!next.delete(key)) next.add(key);
      return next;
    });
  }, []);
  const anySelectedHidden = [...selected].some((k) => hidden.has(k));
  const setSelectedHidden = useCallback(
    (hide: boolean) => {
      setHidden((h) => {
        const next = new Set(h);
        selected.forEach((k) => (hide ? next.add(k) : next.delete(k)));
        return next;
      });
      setSelected(new Set());
      setSaveState("idle");
    },
    [selected],
  );
  const stopArranging = () => {
    setArranging(false);
    setSelected(new Set());
  };
  const saveLayout = async () => {
    setSaveState("saving");
    const res = await fetch("/api/gallery-layout", {
      method: "POST",
      body: JSON.stringify({ order, hidden: [...hidden] }),
    }).catch(() => null);
    setSaveState(res?.ok ? "saved" : "error");
    if (res?.ok) stopArranging();
  };

  // Delete/Backspace hides the selection, Esc clears it
  useEffect(() => {
    if (!arranging) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === "Delete" || e.key === "Backspace") && selected.size > 0) {
        e.preventDefault();
        setSelectedHidden(true);
      } else if (e.key === "Escape") setSelected(new Set());
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [arranging, selected, setSelectedHidden]);

  return (
    <main className="relative isolate flex-1 px-6 sm:px-10 lg:px-[240px] py-10">
      <div
        aria-hidden
        className="dot-field -z-10"
        style={{ ["--dot-fade" as string]: "linear-gradient(to bottom, transparent, black 240px, black calc(100% - 240px), transparent)" }}
      />

      <header className="intro-slide-up mt-6 mb-10">
        <h1 className="sr-only">Creative work</h1>
        <p className="text-base text-neutral-500 max-w-md text-pretty">
          Things I make for fun, for class, and for the orgs I&apos;m part of. Click into any piece for the story behind
          it, plus the code, playable demo or trailer wherever there is one.
        </p>
      </header>

      <div
        className="intro-fade-up flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-14 border-b border-neutral-200"
        style={{ animationDelay: "0.3s" }}
      >
        <TagFilter active={tag} onChange={setTag} />
        <div className="shrink-0 self-end sm:self-auto">
          <ViewToggle view={view} onChange={setView} />
        </div>
      </div>

      {view === "gallery" ? (
        <Gallery key={tag ?? "all"} list={list} onOpen={setOpenId} order={order}
          hidden={hidden}
          selected={selected}
          arranging={arranging}
          onMove={moveTilesTo}
          onSelect={toggleSelected}
        />
      ) : (
        <div key={tag ?? "all"}>
          {list.filter((p) => p.tiles.some((_, k) => !hidden.has(`${p.id}-${k}`))).map((project) => {
            const { Media } = project;
            return (
              <section key={project.id} id={project.id} className="gallery-tile-in mb-28 last:mb-0 scroll-mt-24">
                <ProjectHeader project={project} />
                <div className="mt-2 min-h-[640px] flex flex-col justify-center">
                  <Media />
                </div>
              </section>
            );
          })}
        </div>
      )}

      {openProject && <ProjectModal project={openProject} onClose={closeModal} />}

      {CAN_ARRANGE && view === "gallery" && (
        <div data-cursor-plain className="fixed bottom-6 left-1/2 z-[70] -translate-x-1/2 flex items-center gap-2 rounded-full bg-neutral-900 p-1.5 text-sm text-white shadow-xl">
          <span className="px-3 text-neutral-400">dev only</span>
          {arranging ? (
            <>
              <button type="button" onClick={saveLayout} className="rounded-full bg-white px-4 py-1.5 text-neutral-900">
                {saveState === "saving" ? "Saving…" : "Save"}
              </button>
              {selected.size > 0 ? (
                <>
                  <button
                    type="button"
                    onClick={() => setSelectedHidden(!anySelectedHidden)}
                    className="rounded-full bg-red-500 px-3 py-1.5 hover:bg-red-600"
                  >
                    {anySelectedHidden ? "Unhide" : "Hide"} {selected.size}
                  </button>
                  <button type="button" onClick={() => setSelected(new Set())} className="rounded-full px-3 py-1.5 hover:bg-white/10">
                    Deselect
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setOrder([]);
                    setSaveState("idle");
                  }}
                  className="rounded-full px-3 py-1.5 hover:bg-white/10"
                >
                  Reset order
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setOrder(SAVED_ORDER);
                  setHidden(new Set(SAVED_HIDDEN));
                  stopArranging();
                }}
                className="rounded-full px-3 py-1.5 hover:bg-white/10"
              >
                Cancel
              </button>
            </>
          ) : (
            <button type="button" onClick={() => setArranging(true)} className="rounded-full bg-white px-4 py-1.5 text-neutral-900">
              Arrange tiles
            </button>
          )}
          {saveState === "saved" && !arranging && <span className="pr-3 text-green-400">Saved</span>}
          {saveState === "error" && <span className="pr-3 text-red-400">Save failed</span>}
        </div>
      )}
    </main>
  );
}

import Image from "next/image";
import AboutIntro from "@/components/AboutIntro";

type Photo = { src: string | null; ratio: number; caption: string; hidden?: boolean };

const generatePhotos: Photo[] = [
  { src: "/images/about/generate-1.jpg", ratio: 278.92 / 179.36, caption: "The Cinecircle Team!" },
  { src: "/images/about/generate-2.jpg", ratio: 281.92 / 182.04, caption: "Me explaining my design process" },
  { src: "/images/about/generate-3.jpg", ratio: 270.11 / 175.03, caption: "Our team out on retreat!" },
  { src: "/images/about/generate-4.jpg", ratio: 197.91 / 198.84, caption: "Silly slack meetings" },
  { src: "/images/about/generate-5.jpg", ratio: 173.44 / 223.34, caption: "Morale drinks" },
];

const ktpPhotos: Photo[] = [
  { src: "/images/about/ktp-1.jpg", ratio: 198 / 243, caption: "I have twins!" },
  { src: "/images/about/ktp-2.jpg", ratio: 270 / 175, caption: "We got new letters!!" },
  { src: "/images/about/ktp-3.jpg", ratio: 214.92 / 216.12, caption: "A very professional pic" },
  { src: "/images/about/ktp-4.jpg", ratio: 281.92 / 182.04, caption: "Tabling for our club" },
  { src: "/images/about/ktp-5.jpg", ratio: 198 / 243, caption: "Relaxing retreat" },
];

// The last two are hidden for now; drop `hidden` to show them again
const notionPhotos: Photo[] = [
  { src: "/images/about/notion-1.webp", ratio: 1024 / 1365, caption: "So many Notion mugs" },
  { src: "/images/about/notion-2.webp", ratio: 1024 / 1365, caption: "Making the best of 2026" },
  { src: "/images/about/notion-3.webp", ratio: 1024 / 768, caption: "Cupcakes and swag" },
  { src: "/images/about/notion-4.png", ratio: 957 / 1644, caption: "Hosting the Build-a-Thon", hidden: true },
  { src: "/images/about/notion-5.png", ratio: 1392 / 1130, caption: "Noodle with Notion: 418 went!", hidden: true },
];

// Below md the row scrolls sideways; from md up each frame flex-grows by its aspect ratio,
// so the row fills the width exactly with every photo at the same height.
const rotations = ["-rotate-3", "rotate-2", "-rotate-1", "rotate-3", "-rotate-2"];

function Community({
  name,
  logo,
  photos,
  className = "",
  bareLogo = false,
  children,
}: {
  name: string;
  logo: React.ReactNode;
  /** Logos with their own shape (like Notion's cube) skip the circular crop */
  bareLogo?: boolean;
  photos: Photo[];
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <div className="grid grid-cols-1 md:grid-cols-[1fr_360px] gap-6 items-start mb-6">
        <div className="flex items-center gap-3">
          <div className={`relative shrink-0 ${bareLogo ? "w-14 h-14" : "w-12 h-12 rounded-full overflow-hidden"}`}>
            {logo}
          </div>
          <span className="font-sans text-2xl font-normal">{name}</span>
        </div>
        <p className="text-sm text-neutral-600 leading-relaxed">{children}</p>
      </div>
      <div className="flex gap-6 pb-4 overflow-x-auto md:overflow-visible">
        {/* Hidden photos keep their slot from md up (invisible), so the rest stay the size they'd be in a full row */}
        {photos.map((photo, i) => (
          <div
            key={photo.src ?? `placeholder-${i}`}
            aria-hidden={photo.hidden || undefined}
            className={`${photo.hidden ? "max-md:hidden md:invisible " : ""}group relative shrink-0 h-48 sm:h-56 md:h-auto md:shrink md:min-w-0 md:[flex:var(--r)_1_0%] bg-white p-2 pb-6 rounded-sm shadow-md ${rotations[i % rotations.length]}`}
            style={{ aspectRatio: photo.ratio, "--r": photo.ratio } as React.CSSProperties}
          >
            {photo.src ? (
              <div className="relative w-full h-full rounded-[2px] overflow-hidden">
                <Image src={photo.src} alt={`${name} memory`} fill className="object-cover" />
              </div>
            ) : (
              <div aria-hidden className="w-full h-full rounded-[2px] bg-neutral-100" />
            )}
            {photo.caption && (
              <p className="absolute bottom-0.5 inset-x-0 h-5 flex items-center justify-center px-2 text-xs text-neutral-500 text-center truncate opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                {photo.caption}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AboutPage() {
  return (
    <main className="flex-1 px-10 md:px-20 lg:px-32 pt-14 pb-10">
      <div className="min-w-0">
        <AboutIntro />

        <section id="communities" className="intro-slide-up" style={{ animationDelay: "0.9s" }}>
          <h2 className="font-serif text-3xl mb-10">Communities</h2>

          <Community
            name="Generate"
            logo={<Image src="/images/about/logo-generate.png" alt="Generate" fill className="object-cover" />}
            photos={generatePhotos}
            className="mb-8"
          >
            This is where I first got into design, where I learned Figma for the first time and truly
            understood the fundamentals of how to create good user experiences. I&apos;ve met some of my
            closest friends here!
          </Community>

          <Community
            name="Kappa Theta Pi"
            logo={<Image src="/images/about/logo-ktp.png" alt="Kappa Theta Pi" fill className="object-cover" />}
            photos={ktpPhotos}
            className="mt-16"
          >
            I&apos;ve been in KTP since my sophomore year and have been active as VP Marketing, Design
            Lead, and more! I&apos;ve grown so much from KTP, and am so happy to be giving back as a mentor
            and instructor now.
          </Community>

          <Community
            name="Notion"
            logo={
              <Image src="/images/about/logo-notion.webp" alt="Notion" fill sizes="56px" className="object-contain" />
            }
            photos={notionPhotos}
            bareLogo
            className="mt-16"
          >
            As a Notion Campus Leader, I bring Notion to students on campus through events and workshops
            that help them get organized and make the most of it, with plenty of mugs, stickers, and
            cupcakes along the way!
          </Community>
        </section>
      </div>
    </main>
  );
}

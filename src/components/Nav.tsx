"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export const navLinks = [
  { href: "/", label: "home" },
  { href: "/#projects", label: "projects" },
  { href: "/about", label: "about" },
  { href: "/creative", label: "creative" },
  // Blog is hidden for now (see src/app/blog/layout.tsx). To bring it back, restore:
  // { href: "/blog", label: "blog" },
];

export function scrollToTop() {
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
}

export const PROJECTS_ID = "projects";

// Nav/footer clicks. "projects" smooth-scrolls to the projects on the home page;
// from any other page it opens home at the top and the home page glides down (see page.tsx).
export function useNavClick() {
  const pathname = usePathname();
  const router = useRouter();
  return (href: string) => (e: React.MouseEvent) => {
    if (!href.includes("#")) {
      scrollToTop();
      return;
    }
    e.preventDefault();
    if (pathname === "/") {
      document.getElementById(PROJECTS_ID)?.scrollIntoView({ behavior: "smooth", block: "start" });
      history.replaceState(null, "", href);
    } else {
      scrollToTop();
      router.push(href, { scroll: false });
    }
  };
}

// Hover: the sans word blurs away as the script version blurs into focus in the same spot.
// Both are stacked in one grid cell so the nav doesn't shift when the font changes.
const DISSOLVE =
  "col-start-1 row-start-1 transition-[opacity,filter,scale] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none";

export function HoverLabel({
  text,
  scriptClassName = "text-olive",
}: {
  text: string;
  scriptClassName?: string;
}) {
  return (
    <span className="inline-grid place-items-center">
      <span
        aria-hidden
        className={`${DISSOLVE} group-hover:opacity-0 group-hover:blur-[3px] group-hover:scale-95`}
      >
        {text}
      </span>
      <span
        aria-hidden
        className={`${DISSOLVE} font-script font-normal text-[1.3em] leading-none ${scriptClassName} opacity-0 blur-[3px] scale-105 group-hover:opacity-100 group-hover:blur-none group-hover:scale-100`}
      >
        {text}
      </span>
    </span>
  );
}

const LINK_DELAYS = ["0.5s", "0.56s", "0.62s", "0.68s", "0.74s"];

// Pages with no site nav or footer at all (the local blog editor and the
// application page for The Avenue have their own layouts).
const CHROMELESS = ["/blog/write", "/the-avenue"];
export const isChromeless = (pathname: string) => CHROMELESS.includes(pathname);

// Pages where the nav stays visible instead of hiding on scroll down.
const ALWAYS_SHOWN = ["/about"];

function isActive(href: string, pathname: string, onProjects: boolean) {
  if (href === "/") return pathname === "/" && !onProjects;
  if (href.includes("#")) return pathname === "/" && onProjects;
  return pathname === href || pathname.startsWith(`${href}/`);
}

// A plain full-width bar with a hairline underneath. It tucks away while you scroll down,
// comes back as soon as you scroll up, and steps aside over the footer (which has its own
// navigation). Every link looks the same; only hovering turns it script.
export default function Nav() {
  const [hidden, setHidden] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [onProjects, setOnProjects] = useState(false);
  const lastY = useRef(0);
  const pathname = usePathname();
  const navClick = useNavClick();
  const alwaysShown = ALWAYS_SHOWN.includes(pathname);

  useEffect(() => {
    lastY.current = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const goingDown = y > lastY.current;
      const footer = document.querySelector("footer");
      const overFooter = footer ? footer.getBoundingClientRect().top < window.innerHeight * 0.6 : false;
      const nextHidden = overFooter || (!alwaysShown && goingDown && y > 96);
      setHidden(nextHidden);
      document.documentElement.style.setProperty("--sidebar-top", nextHidden ? "2.5rem" : "6rem");
      lastY.current = y;
      const section = pathname === "/" ? document.getElementById(PROJECTS_ID) : null;
      const r = section?.getBoundingClientRect();
      setOnProjects(Boolean(r && r.top < window.innerHeight * 0.5 && r.bottom > window.innerHeight * 0.5));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [alwaysShown, pathname]);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 300);
    return () => clearTimeout(t);
  }, []);

  if (isChromeless(pathname)) return null;

  return (
    <header
      className={[
        "fixed top-0 inset-x-0 z-50 w-full px-10 py-6 flex items-center justify-end",
        "bg-white/70 backdrop-blur-[6px] border-b border-neutral-200/80",
        "transition-[transform,opacity] duration-400 ease-out",
        !mounted ? "-translate-y-full opacity-0" : hidden ? "-translate-y-full opacity-100" : "translate-y-0 opacity-100",
      ].join(" ")}
    >
      <nav className="flex items-center gap-6 sm:gap-10 text-base text-neutral-500">
        {navLinks.map((link, i) => {
          const active = isActive(link.href, pathname, onProjects);
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={navClick(link.href)}
              scroll={false}
              aria-label={link.label}
              aria-current={active ? "page" : undefined}
              className="group intro-fade-up"
              style={{ animationDelay: LINK_DELAYS[i] }}
            >
              <HoverLabel text={link.label} />
            </Link>
          );
        })}
      </nav>
    </header>
  );
}

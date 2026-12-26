"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export const navLinks = [
  { href: "/", label: "home" },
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

// Hover just darkens the word; the colour is passed in so the footer can use its own.
export function HoverLabel({
  text,
  hoverClassName = "group-hover:text-neutral-900",
}: {
  text: string;
  hoverClassName?: string;
}) {
  return (
    <span aria-hidden className={`transition-colors duration-200 ${hoverClassName}`}>
      {text}
    </span>
  );
}

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

// One word rolling through its clipped slot: "in" sits in place, "up" has rolled out the top,
// "down" waits below. The order staggers a row of words into a wave.
function roll(state: "in" | "up" | "down", order: number): React.CSSProperties {
  return {
    transform: state === "in" ? "translateY(0)" : state === "up" ? "translateY(-120%)" : "translateY(120%)",
    opacity: state === "in" ? 1 : 0,
    transition: `transform 520ms ${EASE} ${order * 55}ms, opacity 360ms ease ${order * 55}ms`,
  };
}

// The breadcrumb's second half: the nav label for nav pages, otherwise the page's path
// ("/kappa-theta-pi" -> "kappa theta pi"). Null on the home page, which keeps the plain links.
function crumbLabel(pathname: string): string | null {
  if (pathname === "/") return null;
  const link = navLinks.find((l) => l.href !== "/" && (pathname === l.href || pathname.startsWith(`${l.href}/`)));
  if (link) return link.label;
  return pathname.split("/").filter(Boolean)[0]?.replace(/-/g, " ") ?? null;
}

const LINK_DELAYS = ["0.5s", "0.56s", "0.62s", "0.68s", "0.74s"];

// Pages with no site nav or footer at all (the local blog editor and the
// application page for The Avenue have their own layouts).
const CHROMELESS = ["/blog/write", "/the-avenue"];
export const isChromeless = (pathname: string) => CHROMELESS.includes(pathname);

// Pages where the nav stays visible instead of hiding on scroll down.
const ALWAYS_SHOWN = ["/about"];

function isActive(href: string, pathname: string, onProjects: boolean) {
  if (href === "/") return pathname === "/";
  if (href.includes("#")) return pathname === "/" && onProjects;
  return pathname === href || pathname.startsWith(`${href}/`);
}

// A plain full-width bar with a hairline underneath. It tucks away while you scroll down,
// comes back as soon as you scroll up, and steps aside over the footer (which has its own
// navigation). On the home page it's the plain links; elsewhere they fold into a breadcrumb.
export default function Nav() {
  const [hidden, setHidden] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [onProjects, setOnProjects] = useState(false);
  const lastY = useRef(0);
  const pathname = usePathname();
  const navClick = useNavClick();
  const alwaysShown = ALWAYS_SHOWN.includes(pathname);

  // Off the home page the links fold away into a breadcrumb pill ("୨୧ rowen about"): each
  // word rolls up out of its slot while the crumb rolls up into view. Hovering the pill (or
  // tapping the page name) rolls the full links back out. Keyed to the path, so it folds up
  // again on every page change.
  const crumb = crumbLabel(pathname);
  const [expandedFor, setExpandedFor] = useState<string | null>(null);
  const leaveTimer = useRef(0);
  const collapsed = crumb !== null && expandedFor !== pathname;
  const expand = () => {
    clearTimeout(leaveTimer.current);
    setExpandedFor(pathname);
  };
  const collapseSoon = () => {
    clearTimeout(leaveTimer.current);
    leaveTimer.current = window.setTimeout(() => setExpandedFor(null), 180);
  };

  useEffect(() => {
    lastY.current = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const goingDown = y > lastY.current;
      const footer = document.querySelector("footer");
      // Measured from the page end rather than the footer's box: on the home page the footer is
      // pinned to the viewport bottom (under Featured Projects) the whole time.
      const footerTop = footer ? document.documentElement.scrollHeight - footer.offsetHeight - y : Infinity;
      const overFooter = footerTop < window.innerHeight * 0.6;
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
      <nav
        className="relative text-base text-neutral-500"
        onPointerEnter={(e) => e.pointerType === "mouse" && crumb !== null && expand()}
        onPointerLeave={(e) => e.pointerType === "mouse" && collapseSoon()}
      >
        <div className="flex items-center gap-6 sm:gap-10">
          {navLinks.map((link, i) => {
            const active = isActive(link.href, pathname, onProjects);
            return (
              <span key={link.href} className="intro-fade-up inline-flex overflow-hidden py-1" style={{ animationDelay: LINK_DELAYS[i] }}>
                <Link
                  href={link.href}
                  onClick={navClick(link.href)}
                  scroll={false}
                  aria-label={link.label}
                  aria-current={active ? "page" : undefined}
                  tabIndex={collapsed ? -1 : undefined}
                  className="group inline-block"
                  style={{
                    ...roll(collapsed ? "up" : "in", collapsed ? i : navLinks.length - 1 - i),
                    pointerEvents: collapsed ? "none" : undefined,
                  }}
                >
                  <HoverLabel text={link.label} />
                </Link>
              </span>
            );
          })}
        </div>

        {crumb !== null && (
          <div
            aria-hidden={!collapsed}
            className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center gap-2 whitespace-nowrap rounded-full bg-neutral-100 pl-3.5 pr-2 py-1 origin-right"
            style={{
              opacity: collapsed ? 1 : 0,
              scale: collapsed ? "1" : "0.6 1",
              pointerEvents: collapsed ? undefined : "none",
              transition: `opacity 300ms ease ${collapsed ? 0 : 120}ms, scale 500ms ${EASE} ${collapsed ? 0 : 80}ms`,
            }}
          >
            <span className="inline-flex overflow-hidden py-0.5">
              <Link
                href="/"
                onClick={navClick("/")}
                scroll={false}
                tabIndex={collapsed ? undefined : -1}
                className="group inline-flex items-center gap-1.5 text-neutral-900"
                style={roll(collapsed ? "in" : "down", 0)}
              >
                <span aria-hidden className="text-olive text-sm">୨୧</span>
                <HoverLabel text="rowen" />
              </Link>
            </span>
            {/* The current page; tapping it opens the full links on touch screens. */}
            <button
              type="button"
              onClick={() => (collapsed ? expand() : setExpandedFor(null))}
              aria-label={collapsed ? `${crumb}: show all pages` : "Hide pages"}
              tabIndex={collapsed ? undefined : -1}
              className="inline-flex overflow-hidden py-0.5 pr-1.5"
            >
              <span className="inline-block text-neutral-500" aria-current="page" style={roll(collapsed ? "in" : "down", 1)}>
                {crumb}
              </span>
            </button>
          </div>
        )}
      </nav>
    </header>
  );
}

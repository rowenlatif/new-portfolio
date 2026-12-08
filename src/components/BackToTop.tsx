"use client";

import { useEffect, useState } from "react";

// Sticky "Take me to the top" in the custom cursor's style: EB Garamond,
// a white outline and the same soft drop shadow. It
// fades in once the reader is well past the hero, and out again over the footer.

const SHOW_AFTER_PX = 700;

export default function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      // Hide once the footer rises up to where the button sits
      const footer = document.querySelector("footer");
      const overFooter = footer ? footer.getBoundingClientRect().top < window.innerHeight - 24 : false;
      setVisible(window.scrollY > SHOW_AFTER_PX && !overFooter);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  function toTop() {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  }

  return (
    <button
      type="button"
      onClick={toTop}
      aria-label="Take me to the top"
      tabIndex={visible ? 0 : -1}
      className={`group fixed bottom-6 right-6 sm:bottom-8 sm:right-10 z-[60] transition-[opacity,translate] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3 pointer-events-none"
      }`}
      style={{ filter: "drop-shadow(0 4px 10px rgba(0, 0, 0, 0.18))" }}
    >
      <span
        aria-hidden
        className="inline-block font-serif-medium font-medium text-[22px] sm:text-[24px] leading-none text-black whitespace-nowrap"
        style={{ WebkitTextStroke: "6px white", paintOrder: "stroke fill" }}
      >
        Take me to the top{" "}
        <span className="inline-block transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-translate-y-1.5">
          ↑
        </span>
      </span>
    </button>
  );
}

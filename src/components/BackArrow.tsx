import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

/**
 * A case study's way back to the work: over the title, and from there on it
 * stays under the header all the way down, over the scenes too. It takes after
 * what's behind it: a white key on the white page, and a quiet pane of glass
 * with a light arrow on anything marked `data-ground="dark"` (the sky, the
 * charcoal). Put it first in the page's column. Where there's a margin for the
 * contents list it sits there instead, and takes no room in the column.
 */
export default function BackArrow() {
  const ref = useRef<HTMLAnchorElement>(null);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    let frame = 0;
    const check = () => {
      frame = 0;
      if (!ref.current) return;
      const own = ref.current.getBoundingClientRect();
      const middle = own.top + own.height / 2;
      setDark(
        [...document.querySelectorAll('[data-ground="dark"]')].some((el) => {
          const box = el.getBoundingClientRect();
          return box.top <= middle && box.bottom >= middle;
        }),
      );
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <Link
      ref={ref}
      to="/"
      aria-label="Back to all work"
      className={`sticky top-[calc(var(--header-h)+12px)] z-20 mb-5 flex size-9 items-center justify-center rounded-full transition-[background-color,color,box-shadow] duration-300 min-[1360px]:-mb-9 min-[1360px]:-ml-52 ${
        dark
          ? "bg-white/10 text-white/75 backdrop-blur-md hover:bg-white/20 hover:text-white"
          : "bg-white text-gray-500 shadow-[0_4px_16px_rgba(0,0,0,0.08)] hover:text-[var(--site-accent)]"
      }`}
    >
      <svg viewBox="0 0 16 16" className="block size-4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M13 8H3.2M7.2 3.8 3 8l4.2 4.2" />
      </svg>
    </Link>
  );
}

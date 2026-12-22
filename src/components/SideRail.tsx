import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Link } from "react-router-dom";
import type { RailItem } from "../lib/sceneNav";

/**
 * A case study's left edge: the way back to the work, and under it the page's
 * contents, the names of its scroll scenes among them. Both stay under the
 * header all the way down, over the scenes too, and take after what's behind
 * them: dark on the white page, light on anything marked `data-ground="dark"`
 * (the sky, the charcoal). The list needs a margin beside the column: on a
 * narrower window there's only the arrow, and the scenes carry their names
 * over the phone (SceneCaption). Put it first in the page's column.
 */

/** Where a scene is `p` of the way through, as a scroll position. */
function sceneY(track: HTMLElement, p: number, lead: number) {
  const stage = track.querySelector<HTMLElement>(".sticky");
  if (!stage) return 0;
  const pin = Math.max(0, parseFloat(getComputedStyle(stage).top) || 0);
  const early = lead * window.innerHeight;
  const top = track.getBoundingClientRect().top + window.scrollY;
  return top - pin - early + p * (track.offsetHeight - stage.offsetHeight + early);
}

/** From where to where on the page an item is the current one. */
function range({ id, scene }: RailItem): [number, number] | null {
  const el = document.getElementById(scene?.track ?? id);
  if (!el) return null;
  const box = el.getBoundingClientRect();
  const top = box.top + window.scrollY;
  if (!scene) return [top - 120, Infinity];
  return [
    scene.from === undefined ? top - window.innerHeight * 0.4 : sceneY(el, scene.from, scene.lead),
    scene.inside ? top + box.height - window.innerHeight * 0.4 : Infinity,
  ];
}

export default function SideRail({
  items,
  wide = false,
}: {
  items: RailItem[];
  /** The page has pictures wider than its column: the list waits for more margin. */
  wide?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    let frame = 0;
    const check = () => {
      frame = 0;
      if (!ref.current) return;
      const grounds = [...document.querySelectorAll('[data-ground="dark"]')].map((el) => el.getBoundingClientRect());
      const marks = [...ref.current.querySelectorAll<HTMLElement>("a")].map((el) => {
        const box = el.getBoundingClientRect();
        const middle = box.top + box.height / 2;
        return { el, dark: grounds.some((g) => g.top <= middle && g.bottom >= middle) };
      });
      for (const { el, dark } of marks) el.dataset.on = dark ? "dark" : "light";

      const y = window.scrollY + 2;
      if (window.innerHeight + y >= document.documentElement.scrollHeight) {
        setActive(items[items.length - 1]?.id);
        return;
      }
      let current = items[0]?.id;
      for (const item of items) {
        const r = range(item);
        if (r && r[0] <= y && y < r[1]) current = item.id;
      }
      setActive(current);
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
  }, [items]);

  const go = (e: MouseEvent, { scene }: RailItem) => {
    const track = scene && document.getElementById(scene.track);
    if (!track) return; // a section: the link's own jump
    e.preventDefault();
    window.scrollTo({ top: sceneY(track, scene.at, scene.lead) + 1 });
  };

  return (
    // At the window's edge, whatever the column's width; takes no room in the
    // column once there's a margin for it.
    <div
      ref={ref}
      className="sticky top-[calc(var(--header-h)+12px)] z-20 mb-5 ml-[calc(50%-50vw+16px)] size-9 min-[1200px]:-mb-9"
    >
      <Link
        to="/"
        aria-label="Back to all work"
        className="flex size-9 items-center justify-center rounded-full bg-white text-gray-500 shadow-[0_4px_16px_rgba(0,0,0,0.08)] transition-[background-color,color,box-shadow] duration-300 hover:text-[var(--site-accent)] data-[on=dark]:bg-white/10 data-[on=dark]:text-white/75 data-[on=dark]:shadow-none data-[on=dark]:backdrop-blur-md data-[on=dark]:hover:bg-white/20 data-[on=dark]:hover:text-white"
      >
        <svg viewBox="0 0 16 16" className="block size-4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M13 8H3.2M7.2 3.8 3 8l4.2 4.2" />
        </svg>
      </Link>
      {items.length > 1 && (
        <nav
          aria-label="On this page"
          className={`absolute top-full left-0 hidden w-[calc((100vw-896px)/2-32px)] max-w-[180px] pt-6 ${
            wide ? "min-[1360px]:block" : "min-[1200px]:block"
          }`}
        >
          <ul className="flex flex-col gap-3">
            {items.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  onClick={(e) => go(e, item)}
                  aria-current={active === item.id ? "location" : undefined}
                  className={`block font-geist-mono text-[12px] leading-[16px] tracking-wide uppercase transition-colors duration-300 hover:text-[var(--site-accent)] data-[on=dark]:hover:text-white ${
                    active === item.id
                      ? "font-medium text-black data-[on=dark]:text-white"
                      : "text-gray-400 data-[on=dark]:text-white/50"
                  }`}
                >
                  {item.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}

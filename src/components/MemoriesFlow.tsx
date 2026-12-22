import { useCallback, useRef, useState } from "react";
import { useScrollProgress } from "../lib/useScrollProgress";
import SceneCaption from "./SceneCaption";

/**
 * The Neuroscience App case study's Memories scene, right after a memory is
 * logged (MemoryFlow). It plays on scroll, and backwards on the way up:
 *
 * 1. The app's menu on its own, large, on black: its rows come up one by one,
 *    then Memories is tapped.
 * 2. The menu shrinks into its place in the phone, and the Memories screen
 *    slides in over it; the cards rise one after another.
 * 3. The grid scrolls to its end under the header.
 * 4. Collections is tapped: the grid slides off and the same memories come up
 *    grouped, by neurotransmitter, by person, by place.
 *
 * Cut from Niia's frames (Production UI: "Memories - All", "Collections -
 * All", "Unselected Tabs") into memories/, 393pt wide like the phone. The
 * header is the Memories one throughout: the Collections frame still has
 * "Team" as its title.
 */
const DIR = "/projects/ios-app/memories";
const PT = 100 / 393;
const cq = (pt: number) => `${pt * PT}cqw`;
const SCREEN_PT = 852;

/** The menu: four 301×48 rows. Where it sits in the phone, and how much larger it starts. */
const MENU = { x: 24, y: 128, w: 301, row: 48 };
const ROWS = 4;
const PICKED = ROWS - 1; // Memories
const BIG = 2; // less on a narrow window, where it fills 90% of the width
const MENU_CENTRE = { x: MENU.x + MENU.w / 2, y: MENU.y + (ROWS * MENU.row) / 2 };

/** The Memories grid: two columns of 168pt cards (each picture has 1pt around it). */
const GRID_TOP = 206;
const CLIP = 198; // where the grid goes under the header
const MEMORIES = Array.from({ length: 8 }, (_, i) => ({
  src: `memory-${i + 1}`,
  x: 23 + (i % 2) * 176,
  y: GRID_TOP - 1 + Math.floor(i / 2) * 176,
  w: 170,
}));
const GRID_SCROLL = GRID_TOP + 4 * 176 + 16 - SCREEN_PT;

/** Collections: each group's title, then what's in it. */
const TOP = 158.75;
const GROUPS = [
  [
    { src: "title-nts", x: 0, y: TOP - 2, w: 393 },
    { src: "nt-1", x: 23, y: TOP + 23, w: 170 },
    { src: "nt-2", x: 199, y: TOP + 23, w: 170 },
    { src: "nt-3", x: 375, y: TOP + 23, w: 18 },
  ],
  [
    { src: "title-people", x: 0, y: TOP + 212, w: 393 },
    { src: "person-1", x: 20, y: TOP + 239, w: 112 },
    { src: "person-2", x: 140, y: TOP + 239, w: 112 },
    { src: "person-3", x: 260, y: TOP + 239, w: 112 },
  ],
  [
    { src: "title-places", x: 0, y: TOP + 388, w: 393 },
    { src: "place-1", x: 23, y: TOP + 415, w: 170 },
    { src: "place-2", x: 199, y: TOP + 415, w: 170 },
  ],
];
/** The tabs' underline, under All and under Collections. */
const UNDERLINE = { all: { x: 24, w: 25 }, collections: { x: 73, w: 94 }, y: 139.5 };

type Phase = "menu" | "pick" | "screen" | "tab" | "nts" | "people" | "places";
const ORDER: Phase[] = ["menu", "pick", "screen", "tab", "nts", "people", "places"];
/** Where each shot starts, as part of the whole scroll. */
const STARTS = [0, 0.17, 0.33, 0.61, 0.66, 0.76, 0.86];
/** These follow the scroll itself. */
// The rows come up as soon as the menu enters the window.
const rowIn = (i: number) => [i * 0.014, 0.035 + i * 0.014];
const SHRINK = [0.22, 0.32];
const GRID_MOVE = [0.46, 0.6];

const span = (p: number, [a, b]: number[]) => Math.min(1, Math.max(0, (p - a) / (b - a)));
const smooth = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const sine = (t: number) => (1 - Math.cos(Math.PI * t)) / 2;

/** iOS's own push curve, and the soft rise the other scenes' photos use. */
const ZOOM = "cubic-bezier(0.32, 0.72, 0, 1)";
const RISE = "linear(0, .073, .22, .38, .525, .645, .74, .812, .866, .905, .934, .954, .968, .978, .985, .99, .993, .995, .997, .998, 1)";
const SHOW = "cubic-bezier(.22, 1, .36, 1)";
const rise = (shown: boolean, delay: number) => ({
  opacity: shown ? 1 : 0,
  transform: shown ? "none" : "translateY(6cqw) scale(0.97)",
  transition: `transform 1000ms ${RISE} ${shown ? delay : 0}ms, opacity 600ms ${SHOW} ${shown ? delay : 0}ms`,
});
const STAGGER = 80;

export default function MemoriesFlow({ label }: { label: string }) {
  const [phase, setPhase] = useState<Phase>("menu");
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const status = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const rows = useRef<(HTMLImageElement | null)[]>([]);
  const pill = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);

  const onProgress = useCallback((p: number) => {
    let i = STARTS.length - 1;
    while (p < STARTS[i]) i--;
    setPhase(ORDER[i]);

    rows.current.forEach((el, k) => {
      if (!el) return;
      const t = span(p, rowIn(k));
      el.style.opacity = String(t);
      el.style.translate = `0 ${(1 - smooth(t)) * 5}cqw`;
    });
    if (pill.current) pill.current.style.opacity = String(span(p, rowIn(0)));

    // The menu, from the middle of the phone and large, into its place.
    const z = 1 - smooth(span(p, SHRINK));
    const big = frame.current
      ? Math.min(BIG, (window.innerWidth * 0.9) / (frame.current.clientWidth * (MENU.w / 393)))
      : BIG;
    if (menu.current)
      menu.current.style.transform = `translate(${cq((393 / 2 - MENU_CENTRE.x) * z)}, ${cq((SCREEN_PT / 2 - MENU_CENTRE.y) * z)}) scale(${1 + (big - 1) * z})`;
    if (frame.current) {
      frame.current.style.boxShadow = `0 0 0 1px rgba(255, 255, 255, ${0.1 * (1 - z)})`;
      // Large, the menu is wider than the phone; in place, the phone clips it.
      frame.current.style.overflow = z > 0 ? "visible" : "hidden";
    }
    if (status.current) status.current.style.opacity = String(1 - z);

    if (grid.current) grid.current.style.transform = `translateY(${cq(-GRID_SCROLL * sine(span(p, GRID_MOVE)))})`;
  }, []);
  useScrollProgress(track, stage, onProgress, 0.5);

  const at = (p: Phase) => ORDER.indexOf(phase) >= ORDER.indexOf(p);
  const open = at("screen");
  const grouped = at("nts");
  const line = grouped ? UNDERLINE.collections : UNDERLINE.all;

  const tap = (x: number, y: number, on: boolean) => (
    <span
      className="pointer-events-none absolute rounded-full bg-white"
      style={{
        left: cq(x),
        top: cq(y),
        width: "14cqw",
        height: "14cqw",
        translate: "-50% -50%",
        opacity: 0,
        animation: on ? "memory-tap 600ms ease-out" : "none",
      }}
    />
  );
  const piece = (c: { src: string; x: number; y: number; w: number }, shown: boolean, delay: number) => (
    <img
      key={c.src}
      src={`${DIR}/${c.src}.webp`}
      alt=""
      className="absolute max-w-none"
      style={{ left: cq(c.x), top: cq(c.y), width: cq(c.w), ...rise(shown, delay) }}
    />
  );

  return (
    <div ref={track} role="img" aria-label={label} // Pulled up over the sky's end: the menu stands in the middle of a stage as
      // tall as the phone, and the empty half above it would be a black gap.
      className="mt-[calc(230px-var(--phone-h)/1.8)] h-[540vh] md:h-[420vh]">
      <div
        ref={stage}
        className="sticky flex h-[calc(var(--phone-h)/0.9)] w-full items-center justify-center"
        style={{ top: "calc((100svh - var(--phone-h) / 0.9) / 2)" }}
      >
        {/* Only once the Memories screen is in. */}
        <SceneCaption text="Memories" show={open} />
        <div
          ref={frame}
          className="relative h-[90%] rounded-[28px]"
          style={{ aspectRatio: "393 / 852", containerType: "inline-size" }}
        >
          {/* The menu, with the status bar over it once it's in the phone. */}
          <div
            className="absolute inset-0"
            style={{
              transform: open ? "translateX(-30%)" : "none",
              opacity: open ? 0.4 : 1,
              transition: `transform 650ms ${ZOOM}, opacity 650ms ease`,
            }}
          >
            <div
              ref={status}
              className="absolute inset-x-0 top-0 opacity-0"
              style={{ height: cq(52), backgroundImage: `url(${DIR}/header.webp)`, backgroundSize: "100% auto" }}
            />
            <div
              ref={menu}
              className="absolute"
              style={{ left: cq(MENU.x), top: cq(MENU.y), width: cq(MENU.w), height: cq(ROWS * MENU.row) }}
            >
              {/* The selected row's pill: from Coaching to Memories on the tap. */}
              <div
                ref={pill}
                className="absolute inset-x-0 top-0 bg-[#212528]"
                style={{
                  height: cq(MENU.row),
                  borderRadius: cq(12),
                  transform: at("pick") ? `translateY(${PICKED * 100}%)` : "none",
                  transition: `transform 500ms ${ZOOM}`,
                }}
              />
              {Array.from({ length: ROWS }, (_, i) => (
                <img
                  key={i}
                  ref={(el) => {
                    rows.current[i] = el;
                  }}
                  src={`${DIR}/menu-${i + 1}.webp`}
                  alt=""
                  className="absolute left-0 max-w-none"
                  style={{ top: cq(i * MENU.row), width: cq(140) }}
                />
              ))}
              {tap(76, (PICKED + 0.5) * MENU.row, phase === "pick")}
            </div>
          </div>

          {/* The Memories screen, pushed in from the right. */}
          <div className="absolute inset-0 overflow-hidden rounded-[28px]">
          <div
            className="absolute inset-0 overflow-hidden bg-[#121517]"
            style={{ transform: open ? "none" : "translateX(101%)", transition: `transform 650ms ${ZOOM}` }}
          >
            {/* All: the toolbar and the grid, off to the left once grouped. */}
            <div
              className="absolute inset-0"
              style={{
                transform: grouped ? "translateX(-100%)" : "none",
                transition: `transform 600ms ${ZOOM}`,
              }}
            >
              <img src={`${DIR}/toolbar.webp`} alt="" className="absolute left-0 w-full" style={{ top: cq(160) }} />
              <div
                className="absolute inset-x-0 bottom-0 overflow-hidden"
                style={{ top: cq(CLIP), maskImage: `linear-gradient(transparent, #000 ${cq(8)})` }}
              >
                <div ref={grid} className="absolute inset-x-0" style={{ top: cq(-CLIP) }}>
                  {MEMORIES.map((m, i) => piece(m, open, 200 + i * STAGGER))}
                </div>
              </div>
            </div>

            {/* Collections: a group at a time, each title and then its cards. */}
            {GROUPS.map((g, k) => {
              const shown = at((["nts", "people", "places"] as const)[k]);
              return g.map((c, i) => piece(c, shown, (k === 0 ? 150 : 0) + i * STAGGER));
            })}

            {/* The header and the tabs stay put. */}
            <img src={`${DIR}/header.webp`} alt="" className="absolute top-0 left-0 w-full" />
            {["tabs-all", "tabs-collections"].map((t, i) => (
              <img
                key={t}
                src={`${DIR}/${t}.webp`}
                alt=""
                className="absolute left-0 w-full"
                style={{ top: cq(116), opacity: i && !grouped ? 0 : 1, transition: "opacity 300ms ease" }}
              />
            ))}
            <div
              className="absolute left-0 origin-left bg-white"
              style={{
                top: cq(UNDERLINE.y),
                height: cq(1.7),
                width: cq(line.w),
                transform: `translateX(${cq(line.x)})`,
                transition: `transform 500ms ${ZOOM}, width 500ms ${ZOOM}`,
              }}
            />
            {tap(120, 125, phase === "tab")}
          </div>
          </div>
        </div>
      </div>
    </div>
  );
}

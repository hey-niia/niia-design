import { useCallback, useRef, useState } from "react";
import { cq, rise, SCREEN_PT, sine, span, STAGGER, ZOOM } from "../lib/appScreen";
import MenuScene from "./MenuScene";
import ScreenTap from "./ScreenTap";

/**
 * The Neuroscience App case study's Memories scene, right after a memory is
 * logged (MemoryFlow). It plays on scroll, and backwards on the way up:
 *
 * 1. The app's menu, where Memories is tapped (MenuScene).
 * 2. The Memories screen slides in; the cards rise one after another.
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

type Phase = "all" | "tab" | "nts" | "people" | "places";
const ORDER: Phase[] = ["all", "tab", "nts", "people", "places"];
/** Where each shot starts, as part of the whole scroll. */
const STARTS = [0, 0.61, 0.66, 0.76, 0.86];
/** This one follows the scroll itself. */
const GRID_MOVE = [0.46, 0.6];

export default function MemoriesFlow({ label }: { label: string }) {
  const [phase, setPhase] = useState<Phase>("all");
  const grid = useRef<HTMLDivElement>(null);

  const onProgress = useCallback((p: number) => {
    let i = STARTS.length - 1;
    while (p < STARTS[i]) i--;
    setPhase(ORDER[i]);

    if (grid.current) grid.current.style.transform = `translateY(${cq(-GRID_SCROLL * sine(span(p, GRID_MOVE)))})`;
  }, []);

  const at = (p: Phase) => ORDER.indexOf(phase) >= ORDER.indexOf(p);
  const grouped = at("nts");
  const line = grouped ? UNDERLINE.collections : UNDERLINE.all;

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
    <MenuScene
      label={label}
      from="Coaching"
      to="Memories"
      onProgress={onProgress}
      // Pulled up over the sky's end: the menu stands in the middle of a stage as
      // tall as the phone, and the empty half above it would be a black gap.
      className="mt-[calc(230px-var(--phone-h)/1.8)] h-[540vh] md:h-[420vh]"
    >
      {(open) => (
        <>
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
          <ScreenTap x={120} y={125} on={phase === "tab"} />
        </>
      )}
    </MenuScene>
  );
}

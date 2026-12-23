import { Fragment, useCallback, useRef, useState } from "react";
import { cq, rise, SCREEN_PT, sine, span, STAGGER, ZOOM } from "../lib/appScreen";
import MenuScene from "./MenuScene";
import PlacesMap from "./PlacesMap";
import ScreenTap from "./ScreenTap";

/**
 * The Neuroscience App case study's Memories scene, right after a memory is
 * logged (MemoryFlow). It plays on scroll, and backwards on the way up:
 *
 * 1. The app's menu, where Memories is tapped (MenuScene).
 * 2. The Memories screen slides in; the cards rise one after another.
 * 3. The grid scrolls to its end under the header.
 * 4. Collections is tapped: the grid slides off, and the three ways the
 *    memories are grouped come up by name, large and alone, without the
 *    phone: neurotransmitters, people, places. The phone comes back as the
 *    names go to their places as titles, then the groups fill in one after
 *    another, each on its own stretch of the scroll, and the screen rests
 *    before it goes; places are photos on a map (PlacesMap).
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

/** Collections: each group's title (where it is, and its size), then its cards. */
const TOP = 158.75;
const GROUPS = [
  {
    title: { src: "title-nts", y: TOP, w: 146, chevron: false },
    cards: [
      { src: "nt-1", x: 23, y: TOP + 23, w: 170 },
      { src: "nt-2", x: 199, y: TOP + 23, w: 170 },
      { src: "nt-3", x: 375, y: TOP + 23, w: 18 },
    ],
  },
  {
    title: { src: "title-people", y: TOP + 214, w: 51, chevron: true },
    cards: [
      { src: "person-1", x: 20, y: TOP + 239, w: 112 },
      { src: "person-2", x: 140, y: TOP + 239, w: 112 },
      { src: "person-3", x: 260, y: TOP + 239, w: 112 },
    ],
  },
  {
    title: { src: "title-places", y: TOP + 390, w: 51, chevron: true },
    cards: [], // a map instead: PlacesMap
  },
];
const MAP_TOP = TOP + 416;
/** How long each group waits once it's its turn: the first for the names to
 *  get out of the way. */
const GROUP_DELAY = [450, 150, 0];
/** The names on their own, before they are titles: large, one under another,
 *  in the middle of where the phone was. */
const NAMES = { x: 43, y: 350, gap: 64, scale: 2.1 };
/** The tabs' underline, under All and under Collections. */
const UNDERLINE = { all: { x: 24, w: 25 }, collections: { x: 73, w: 94 }, y: 139.5 };

type Phase = "all" | "tab" | "names" | "nts" | "people" | "places";
const ORDER: Phase[] = ["all", "tab", "names", "nts", "people", "places"];
/** The shot each of GROUPS fills in at. */
const TURN: Phase[] = ["nts", "people", "places"];
/** Where each shot starts, as part of the whole scroll. */
const STARTS = [0, 0.545, 0.591, 0.715, 0.765, 0.815];
/** This one follows the scroll itself. */
const GRID_MOVE = [0.411, 0.535];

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
  const grouped = at("names");
  const placed = at("nts");
  const alone = grouped && !placed;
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
      pace={0.892}
      onProgress={onProgress}
      bare={alone}
      // Pulled up over the sky's end: the menu stands in the middle of a stage as
      // tall as the phone, and the empty half above it would be a black gap.
      className="mt-[calc(230px+30vh-var(--phone-h)/1.8)] h-[601vh] md:h-[465vh]"
    >
      {(open) => (
        <>
          {/* All: the toolbar and the grid, off to the left once grouped. */}
          <div
            className="absolute inset-0"
            style={{
              transform: grouped ? "translateX(-100%)" : "none",
              // Gone before the phone's edge is, so nothing is cut at an edge that isn't there.
              opacity: grouped ? 0 : 1,
              transition: `transform 600ms ${ZOOM}, opacity 300ms ease`,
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

          {/* Collections: the names first, then their cards. */}
          {GROUPS.map(({ title, cards }, k) => (
            <Fragment key={title.src}>
              <div
                className="absolute origin-top-left"
                style={{
                  left: cq(24),
                  top: cq(title.y),
                  transform: placed
                    ? "none"
                    : `translate(${cq(NAMES.x - 24)}, ${cq(NAMES.y + k * NAMES.gap - title.y)}) scale(${NAMES.scale})`,
                  transition: `transform 800ms ${ZOOM}`,
                }}
              >
                <img
                  src={`${DIR}/${title.src}.svg`}
                  alt=""
                  className="block max-w-none"
                  style={{ width: cq(title.w), ...rise(grouped, 250 + k * 180) }}
                />
                {title.chevron && (
                  <img
                    src={`${DIR}/chevron.svg`}
                    alt=""
                    className="absolute max-w-none"
                    style={{ left: cq(55), top: cq(-2), width: cq(20), opacity: placed ? 1 : 0, transition: "opacity 300ms ease 400ms" }}
                  />
                )}
              </div>
              {/* The cards wait for the names to get out of their way. */}
              {cards.map((c, i) => piece(c, at(TURN[k]), GROUP_DELAY[k] + i * STAGGER))}
            </Fragment>
          ))}

          <PlacesMap top={MAP_TOP} shown={at("places")} delay={GROUP_DELAY[2]} />

          {/* The header and the tabs stay put, and go with the phone. */}
          <div className="absolute inset-0" style={{ opacity: alone ? 0 : 1, transition: "opacity 450ms ease" }}>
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
          </div>
          <ScreenTap x={120} y={125} on={phase === "tab"} />
        </>
      )}
    </MenuScene>
  );
}

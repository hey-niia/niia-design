import { useCallback, useRef, useState } from "react";
import { smooth, span } from "../lib/appScreen";
import { useScrollProgress } from "../lib/useScrollProgress";
import CommentCursor, { type Comment } from "./CommentCursor";
import SceneCaption from "./SceneCaption";

/**
 * Opens Process: the app's old home screen in a phone that stays put, and
 * Niia's cursor going over it with comments on what's wrong. The page's scroll
 * takes the screen from one problem to the next; at each it rests, the cursor
 * glides over and its comment opens. Scrolling back undoes it. The status bar
 * and the tab bar stay where they are, as in the app.
 */
const SRC = "/projects/ios-app/before-today.webp";
/** The picture, and in it the status bar and the tab bar, in px. */
const SHOT = { w: 1170, h: 4812, status: 140, tabs: 246 };
/** How much of the picture's height the phone shows. */
const VIEW = (SHOT.w * 852) / 393;
const ROOM = SHOT.h - VIEW;

/** Each stop: where the scroll starts for it, how far down the screen is then
 *  (0 to 1), and the spot in the picture the cursor points at, in px. */
const STOPS = [
  { from: 0.02, screen: 0, x: 750, y: 1290, text: "The biggest thing on the screen is a score. Nothing says what it measures or how to move it." },
  { from: 0.22, screen: 0.3, x: 880, y: 1850, text: "Dopamine, oxytocin, serotonin: offered as suggestions, explained nowhere." },
  { from: 0.41, screen: 0.55, x: 900, y: 2440, text: "Why photos? Nothing links them to wellbeing, so it reads as a photo album." },
  { from: 0.6, screen: 0.93, x: 715, y: 3335, text: "A fourth ask on one screen, and still no reason to do it." },
  { from: 0.79, screen: 1, x: 915, y: 4650, text: "Progress is split four ways: Today, Stats, Memories and You.", above: true },
];
/** How much of the scroll the screen takes to get from one stop to the next. */
const MOVE = 0.05;
/** The first comment comes while the phone is still arriving (in window heights). */
const LEAD = 0.2;

const COMMENTS: Comment[] = STOPS.map((s) => ({
  x: s.x / SHOT.w,
  y: (s.y - s.screen * ROOM) / VIEW,
  text: s.text,
  above: s.above,
}));

export default function OldHomeScreen() {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLImageElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(-1);

  const update = useCallback((p: number) => {
    let k = STOPS.length - 1;
    while (k >= 0 && p < STOPS[k].from) k--;
    setActive(k);
    const to = STOPS[Math.max(0, k)];
    const was = STOPS[Math.max(0, k - 1)].screen;
    const at = was + (to.screen - was) * smooth(span(p, [to.from, to.from + MOVE]));
    if (screen.current) screen.current.style.transform = `translateY(${(-at * ROOM * 100) / SHOT.h}%)`;
    // At the end the picture's own tab bar is in the same place.
    if (tabs.current) tabs.current.style.opacity = at < 1 ? "1" : "0";
  }, []);
  useScrollProgress(track, stage, update, LEAD);

  return (
    <div ref={track} id="scene-old-home" className="h-[calc(var(--phone-h)/0.9+280vh)] md:h-[calc(var(--phone-h)/0.9+240vh)]">
      <div
        ref={stage}
        className="sticky flex h-[calc(var(--phone-h)/0.9)] w-full items-center justify-center"
        style={{ top: "calc((100svh + var(--header-h) - var(--phone-h) / 0.9) / 2 + var(--scene-drop))" }}
      >
        {/* Only until the first comment. */}
        <SceneCaption text="The old home screen" show={active < 0} />
        <div className="relative h-[90%] overflow-clip rounded-[28px] bg-[#121416]" style={{ aspectRatio: "393 / 852" }}>
          <img
            ref={screen}
            src={SRC}
            alt="The old home screen at full length: score ring, neurotransmitter suggestions, today's photos, an add-a-past-memory prompt, and a five-item tab bar"
            className="block w-full max-w-none will-change-transform"
            style={{ aspectRatio: `${SHOT.w} / ${SHOT.h}` }}
          />
          <div
            className="absolute inset-x-0 top-0 bg-[#121416]"
            style={{ aspectRatio: `${SHOT.w} / ${SHOT.status}`, backgroundImage: `url(${SRC})`, backgroundSize: "100% auto" }}
          />
          <div
            ref={tabs}
            className="absolute inset-x-0 bottom-0 bg-[#121416] transition-opacity duration-200"
            style={{ aspectRatio: `${SHOT.w} / ${SHOT.tabs}`, backgroundImage: `url(${SRC})`, backgroundSize: "100% auto", backgroundPosition: "bottom", boxShadow: "0 2px 0 #121416" }}
          />
          <div className="absolute inset-0 rounded-[28px]" style={{ boxShadow: "inset 0 0 0 1px rgba(255, 255, 255, 0.1)" }} />
        </div>
        <CommentCursor
          name="Niia"
          comments={COMMENTS}
          active={active}
          frame={{ w: "var(--phone-w)", h: "var(--phone-h)" }}
        />
      </div>
    </div>
  );
}

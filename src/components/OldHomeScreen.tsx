import { useCallback, useRef } from "react";
import { span } from "../lib/appScreen";
import { useScrollProgress } from "../lib/useScrollProgress";
import AnnotatedImage, { type Pin } from "./AnnotatedImage";
import SceneCaption from "./SceneCaption";

/**
 * Opens Process: the app's old home screen in a phone that stays put while
 * the page's scroll moves the screen inside it, its numbered markers along
 * with it. The status bar and the tab bar stay where they are, as in the app.
 */
const SRC = "/projects/ios-app/before-today.webp";
/** The picture, and in it the status bar and the tab bar, in px. */
const SHOT = { w: 1170, h: 4812, status: 140, tabs: 246 };
/** The part of the scroll that moves the screen: it rests a little at both ends. */
const MOVE = [0.08, 0.86];

// Marker positions are the real Figma layer offsets, as a percentage of frame
// height: node 12568:31610 in the iOS (Copy) file. Don't eyeball these if the
// screenshot is ever re-exported.
const PINS: Pin[] = [
  {
    x: 93,
    y: 25.9,
    title: "Unexplained hero metric",
    body: "A composite score is the biggest thing on the screen, and nothing says what it measures or how to move it.",
  },
  {
    x: 93,
    y: 34.3,
    title: "Undefined jargon",
    body: "Dopamine, oxytocin and serotonin are offered as suggestions and defined nowhere. The science that makes the product credible reads as noise here.",
  },
  {
    x: 93,
    y: 42.1,
    title: "Unclear relevance",
    body: "Today's photos appear with no stated link to wellbeing. Skim the onboarding and the app reads as a photo album.",
  },
  {
    x: 93,
    y: 67.7,
    title: "A fourth competing ask",
    body: "“Add a past memory” — still no reason given, on a screen that has already asked three times.",
  },
  {
    x: 93,
    y: 96,
    title: "Progress split four ways",
    body: "Today, Stats, Memories and You each hold a fragment of the same picture.",
  },
];

export default function OldHomeScreen() {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const phone = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const tabs = useRef<HTMLDivElement>(null);

  const update = useCallback((p: number) => {
    if (!phone.current || !screen.current || !tabs.current) return;
    const t = span(p, MOVE);
    const room = (phone.current.clientWidth * SHOT.h) / SHOT.w - phone.current.clientHeight;
    screen.current.style.transform = `translateY(${-t * room}px)`;
    // At the end the picture's own tab bar is in the same place, with its marker.
    tabs.current.style.opacity = t < 1 ? "1" : "0";
  }, []);
  useScrollProgress(track, stage, update, 0);

  return (
    <div ref={track} className="h-[calc(var(--phone-h)/0.9+var(--phone-w)*2.6+20vh)]">
      <div
        ref={stage}
        className="sticky flex h-[calc(var(--phone-h)/0.9)] w-full items-center justify-center"
        style={{ top: "calc((100svh + var(--header-h) - var(--phone-h) / 0.9) / 2)" }}
      >
        <SceneCaption text="The old home screen · tap a marker" />
        <div ref={phone} className="relative h-[90%] overflow-clip rounded-[28px] bg-[#121416]" style={{ aspectRatio: "393 / 852" }}>
          <div ref={screen} className="will-change-transform">
            <AnnotatedImage
              src={SRC}
              alt="The old home screen at full length: score ring, neurotransmitter suggestions, today's photos, an add-a-past-memory prompt, and a five-item tab bar"
              pins={PINS}
              showList={false}
              within={phone}
            />
          </div>
          <div
            className="pointer-events-none absolute inset-x-0 top-0 bg-[#121416]"
            style={{ aspectRatio: `${SHOT.w} / ${SHOT.status}`, backgroundImage: `url(${SRC})`, backgroundSize: "100% auto" }}
          />
          <div
            ref={tabs}
            className="pointer-events-none absolute inset-x-0 bottom-0 bg-[#121416] transition-opacity duration-200"
            style={{ aspectRatio: `${SHOT.w} / ${SHOT.tabs}`, backgroundImage: `url(${SRC})`, backgroundSize: "100% auto", backgroundPosition: "bottom", boxShadow: "0 2px 0 #121416" }}
          />
          <div className="pointer-events-none absolute inset-0 rounded-[28px]" style={{ boxShadow: "inset 0 0 0 1px rgba(255, 255, 255, 0.1)" }} />
        </div>
      </div>
    </div>
  );
}

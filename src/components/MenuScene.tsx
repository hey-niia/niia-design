import { useCallback, useRef, useState, type ReactNode } from "react";
import { cq, SCREEN_PT, smooth, span, ZOOM } from "../lib/appScreen";
import { useScrollProgress } from "../lib/useScrollProgress";
import SceneCaption from "./SceneCaption";
import ScreenTap from "./ScreenTap";

/**
 * How the app's scroll scenes open (MemoriesFlow, TeamFlow, YouScreenBuild). The app's menu on
 * its own, large, on black: its rows come up one by one, one is tapped, then
 * the menu shrinks into its place in the phone and that row's screen
 * (`children`) slides in over it. It plays on scroll, and backwards on the
 * way up. In a `direct` scene (YouScreenBuild) there is no phone: the menu
 * leaves as it is, large, and `children` take its place.
 */
const DIR = "/projects/ios-app/memories";

/** The menu: four 301×48 rows. Where it sits in the phone, and how much larger it starts. */
const MENU = { x: 24, y: 128, w: 301, row: 48 };
const ROWS = ["Coaching", "You", "Team", "Memories"] as const;
type Row = (typeof ROWS)[number];
const BIG = 2; // less on a narrow window, where it fills 90% of the width
const CENTRE = { x: MENU.x + MENU.w / 2, y: MENU.y + (ROWS.length * MENU.row) / 2 };

/** When each step comes, as part of the whole scroll in a scene of `pace` 1. */
// The rows come up as soon as the menu enters the window.
const rowIn = (i: number) => [i * 0.014, 0.035 + i * 0.014];
const PICK = 0.17;
const SHRINK = [0.22, 0.32];
const OPEN = 0.33;
const LEAVE = [0.22, 0.28]; // instead of SHRINK, in a `direct` scene

export default function MenuScene({
  label,
  from,
  to,
  name = to,
  pace = 1,
  onProgress,
  bare = false,
  direct = false,
  className,
  children,
}: {
  label: string;
  /** The row that is selected at first, and the one that gets tapped. */
  from: Row;
  to: Row;
  /** The caption, where the row's own name wouldn't say enough. */
  name?: string;
  /** Below 1 in a scene with more to scroll through, so the menu takes as long as elsewhere. */
  pace?: number;
  /** 0 to 1 over the whole scene. Keep it stable (useCallback). */
  onProgress: (p: number) => void;
  /** The phone goes: only what `children` still shows is left. */
  bare?: boolean;
  /** No phone and no slide: `children` are always there, and bring themselves in. */
  direct?: boolean;
  /** The track's height, and its pull up over what comes before. */
  className: string;
  /** The screen. `open` is true once it slides in. */
  children: (open: boolean) => ReactNode;
}) {
  const [step, setStep] = useState<"menu" | "pick" | "open">("menu");
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const edge = useRef<HTMLDivElement>(null);
  const status = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const rows = useRef<(HTMLImageElement | null)[]>([]);
  const pill = useRef<HTMLDivElement>(null);

  const update = useCallback((whole: number) => {
    onProgress(whole);
    const p = whole / pace;
    setStep(p < PICK ? "menu" : p < OPEN ? "pick" : "open");

    rows.current.forEach((el, k) => {
      if (!el) return;
      const t = span(p, rowIn(k));
      el.style.opacity = String(t);
      el.style.translate = `0 ${(1 - smooth(t)) * 5}cqw`;
    });
    if (pill.current) pill.current.style.opacity = String(span(p, rowIn(0)));

    // The menu, from the middle of the phone and large, into its place.
    const z = direct ? 1 : 1 - smooth(span(p, SHRINK));
    const gone = direct ? span(p, LEAVE) : 0;
    const big = frame.current
      ? Math.min(BIG, (window.innerWidth * 0.9) / (frame.current.clientWidth * (MENU.w / 393)))
      : BIG;
    if (menu.current) {
      menu.current.style.transform = `translate(${cq((393 / 2 - CENTRE.x) * z)}, ${cq((SCREEN_PT / 2 - CENTRE.y) * z - 60 * gone ** 2)}) scale(${1 + (big - 1) * z})`;
      menu.current.style.opacity = String(1 - gone);
    }
    if (edge.current) edge.current.style.opacity = String(1 - z);
    // Large, the menu is wider than the phone; in place, the phone clips it.
    if (frame.current) frame.current.style.overflow = z > 0 ? "visible" : "hidden";
    if (status.current) status.current.style.opacity = String(1 - z);
  }, [onProgress, pace, direct]);
  useScrollProgress(track, stage, update, 0.5);

  const open = step === "open";
  const pushed = open && !direct;
  const row = ROWS.indexOf(step === "menu" ? from : to);

  return (
    <div ref={track} id={`scene-${to.toLowerCase()}`} role="img" aria-label={label} className={className}>
      <div
        ref={stage}
        className="sticky flex h-[calc(var(--phone-h)/0.9)] w-full items-center justify-center"
        style={{ top: "calc((100svh + var(--stage-top) - var(--phone-h) / 0.9) / 2)" }}
      >
        {/* Only once the screen is in. */}
        <SceneCaption text={name} show={pushed} />
        <div
          ref={frame}
          className="relative h-[90%] rounded-[28px]"
          style={{ aspectRatio: "393 / 852", containerType: "inline-size" }}
        >
          {/* The menu, with the status bar over it once it's in the phone. */}
          <div
            className="absolute inset-0"
            style={{
              transform: pushed ? "translateX(-30%)" : "none",
              opacity: pushed ? 0.4 : 1,
              // Gone once it's covered, or it shows as a hairline at the phone's edge.
              visibility: open ? "hidden" : "visible",
              transition: `transform 650ms ${ZOOM}, opacity 650ms ease, visibility 0s ${open ? 650 : 0}ms`,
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
              style={{ left: cq(MENU.x), top: cq(MENU.y), width: cq(MENU.w), height: cq(ROWS.length * MENU.row) }}
            >
              {/* The selected row's pill: to the tapped row. */}
              <div
                ref={pill}
                className="absolute inset-x-0 top-0 bg-[#212528]"
                style={{
                  height: cq(MENU.row),
                  borderRadius: cq(12),
                  transform: `translateY(${row * 100}%)`,
                  transition: `transform 500ms ${ZOOM}`,
                }}
              />
              {ROWS.map((name, i) => (
                <img
                  key={name}
                  ref={(el) => {
                    rows.current[i] = el;
                  }}
                  src={`${DIR}/menu-${i + 1}.webp`}
                  alt=""
                  className="absolute left-0 max-w-none"
                  style={{ top: cq(i * MENU.row), width: cq(140) }}
                />
              ))}
              <ScreenTap x={76} y={(ROWS.indexOf(to) + 0.5) * MENU.row} on={step === "pick"} />
            </div>
          </div>

          {/* The screen, pushed in from the right. */}
          <div className="absolute inset-0 rounded-[28px]" style={{ overflow: direct ? "visible" : "hidden" }}>
            <div
              className="absolute inset-0"
              style={{
                overflow: direct ? "visible" : "hidden",
                backgroundColor: bare || direct ? "rgba(18, 21, 23, 0)" : "rgb(18, 21, 23)",
                transform: open || direct ? "none" : "translateX(101%)",
                transition: `transform 650ms ${ZOOM}, background-color 450ms ease`,
              }}
            >
              {children(open)}
            </div>
          </div>

          {/* The phone's edge. */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{ opacity: bare ? 0 : 1, transition: "opacity 450ms ease" }}
          >
            <div
              ref={edge}
              className="absolute inset-0 rounded-[28px] opacity-0"
              style={{ boxShadow: "inset 0 0 0 1px rgba(255, 255, 255, 0.1)" }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

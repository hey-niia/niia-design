import { useCallback, useEffect, useRef, useState } from "react";
import { NTS } from "../data/neurotransmitters";
import { useScrollProgress } from "../lib/useScrollProgress";
import SceneCaption from "./SceneCaption";

/**
 * The Neuroscience App case study's Results animation: logging a memory, in
 * five shots over the app's sky, from Niia's storyboard.
 *
 * 1. Only the Message field, on its own: a memory is typed. Then
 *    the camera pulls back and the rest of the Coaching screen appears
 *    around it, with the coach's greeting. The field stays larger than the
 *    phone, in front of it.
 * 2. A tap on the photo icon in the field.
 * 3. The photo sheet comes up over the field, as large, and the pictures
 *    whoosh in, one after another.
 * 4. One is picked: it grows, settles, and flies up into the chat as your
 *    message, with the typed text under it and the coach's reply after.
 * 5. The rest of the screen fades away and only the header's bars stay, in
 *    the middle of the frame: Oxytocin's bar slowly fills and glows. Then the
 *    whole screen comes back, and with it two cards under the reply, one
 *    after the other: more about Oxytocin, and your progress.
 *
 * It plays as you scroll: the sky stays put and fills the window while the
 * page scrolls through it, each stretch of scroll moves the story on a shot
 * (the typing follows the scroll letter by letter), and scrolling back plays
 * it backwards. Moves between shots overshoot and settle, so each action
 * lands with a bounce.
 *
 * The phone is the still chat-empty.webp (923×2000: cover-screen.webp with
 * nothing in the chat and no header bars); everything that moves
 * is drawn over it in the app's colours. Positions inside the phone are in
 * cqw (1cqw = 1% of the phone's width), so the whole phone scales as one.
 * The photos are cut from the app's Moment ideas sheet (memory-photos/).
 */
const MESSAGE = "Had dinner with old friends tonight";
const GREETING = "Hi Niia, how are you doing today?";
const REPLY =
  "Close friends, a long table, a lot of laughing: that's an oxytocin moment. It's the signal behind trust and belonging.";

const PHOTOS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
/** The one that gets picked: friends at dinner. */
const PICK = 3;

// The photo sheet and its 3×3 grid, in cqw.
// Lower, so the sheet ends just under the grid; the grid sits 17cqw into it
// for air under "Moment ideas" (the phone is 216.8cqw tall).
const SHEET_TOP = 104;
const TILE = 27.6;
const GAP = 2.6;
const GRID = { left: 6, top: SHEET_TOP + 17 };
const tileAt = (i: number) => ({
  left: GRID.left + (i % 3) * (TILE + GAP),
  top: GRID.top + Math.floor(i / 3) * (TILE + GAP),
  width: TILE,
});
/** The field and the sheet, larger than the phone: up to this much, or as
 *  wide as the window lets them. Both grow around the field's own middle, so
 *  they end at the same line under the phone. */
const POP = 1.25;
const PHONE_H = 216.7;
const FIELD_MID = 0.9275 * PHONE_H;
/** How far down the enlarged sheet sits, its bottom edge on the field's. */
const drop = (pop: number) => (PHONE_H - FIELD_MID) * (pop - 1);
/** A tile of the enlarged sheet, in the phone's own units. */
const poppedTile = (i: number, pop: number) => {
  const t = tileAt(i);
  return { left: 50 + (t.left - 50) * pop, top: PHONE_H + (t.top - PHONE_H) * pop + drop(pop), width: t.width * pop };
};
// Where the picked photo lands in the chat, as your message.
const BUBBLE = { left: 50, top: 44, width: 42 };
// The two cards under the coach's reply, sized and spaced as in the "first
// message" frame (Production UI, 393pt wide); the second runs off the edge.
const CARDS = ["oxytocin", "progress"].map((name, i) => ({
  name,
  left: (24 + i * 206) / 3.93,
  top: 127,
  width: 194 / 3.93,
}));

// The header's bars, measured on cover-screen.webp (923px wide, so px / 9.23
// = cqw): six tracks 127px wide every 136px from x 58, bars at y 245–263,
// labels from y 298. How full each is comes from the same screen.
const HEADER = {
  top: 24,
  height: 13,
  firstX: 58,
  stepX: 136,
  barW: 13.8,
  barTop: 26.5 - 24,
  barH: 1.9,
  labelTop: 32.3 - 24,
};

type Phase =
  | "type" // close on the field, typing
  | "pull" // camera pulls back
  | "tap" // tap on the photo icon
  | "sheet" // sheet rises, photos whoosh in
  | "pick" // picked photo grows and settles
  | "fly" // sheet drops, photo flies into the chat
  | "reply" // the coach answers
  | "header" // camera moves to the header
  | "fill" // Oxytocin's bar fills
  | "out" // camera pulls back to the whole screen, two cards come up under the reply
  | "cards"; // the second one lands
const ORDER: Phase[] = ["type", "pull", "tap", "sheet", "pick", "fly", "reply", "header", "fill", "out", "cards"];
const HOLD: Record<Phase, number> = {
  type: 500, // after the last letter
  pull: 1150,
  tap: 450,
  sheet: 2000, // room for the photos to settle
  pick: 600,
  fly: 850,
  reply: 1700,
  header: 150, // no wait: Oxytocin starts rising while the camera lands
  fill: 1900, // as long as the bar takes to rise and pump
  out: 1000,
  cards: 1100,
};
const TYPE_MS = 55;
// How much of the scroll each shot gets, in the same units as the old timed
// version: typing takes as long as it did, every other shot its hold.
const TYPING = 700 + MESSAGE.length * TYPE_MS;
const SPANS = ORDER.map((p) => (p === "type" ? TYPING + HOLD.type : HOLD[p]));
const TOTAL = SPANS.reduce((a, b) => a + b, 0);

const EASE = "cubic-bezier(0.65, 0, 0.35, 1)";
/** Overshoots a little and settles: every move between shots lands with a bounce. */
const SPRING = "cubic-bezier(0.34, 1.4, 0.64, 1)";
const SPRING_BIG = "cubic-bezier(0.34, 1.6, 0.64, 1)";
/** How the sheet's photos come in, as the You screen's sections do (after
 *  mi.nds.et's Tomo screens): up a little from below, quick to show, long
 *  soft settle, no overshoot. */
const RISE = "linear(0, .073, .22, .38, .525, .645, .74, .812, .866, .905, .934, .954, .968, .978, .985, .99, .993, .995, .997, .998, 1)";
const SHOW = "cubic-bezier(.22, 1, .36, 1)";
const BELOW = "translateY(4cqw) scale(0.97)";
const IN = (delay: number) => `transform 1100ms ${RISE} ${delay}ms, opacity 700ms ${SHOW} ${delay}ms`;
const STAGGER = 90;

export default function MemoryFlow({
  label,
  fadeOut = false,
}: {
  label: string;
  /** The sky sinks into #121416 at the bottom, to run on into a dark block. */
  fadeOut?: boolean;
}) {
  const [phase, setPhase] = useState<Phase>("type");
  const [chars, setChars] = useState(0);
  const [fit, setFit] = useState(2.6);
  const [pop, setPop] = useState(POP);
  const [stageH, setStageH] = useState(600);
  const track = useRef<HTMLDivElement>(null);
  const pinned = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const phone = useRef<HTMLDivElement>(null);

  // The scroll picks the shot, and how much of the message is typed.
  const onProgress = useCallback((p: number) => {
    let t = p * TOTAL;
    let i = 0;
    while (i < ORDER.length - 1 && t >= SPANS[i]) t -= SPANS[i++];
    setPhase(ORDER[i]);
    setChars(i > 0 ? MESSAGE.length : Math.max(0, Math.min(MESSAGE.length, Math.ceil((t - 700) / TYPE_MS))));
  }, []);
  useScrollProgress(track, pinned, onProgress, 0);

  // How far the camera can move in and still keep the phone's width in frame.
  useEffect(() => {
    const measure = () => {
      if (stage.current && phone.current) {
        setStageH(stage.current.clientHeight);
        setFit(Math.min(2.6, (stage.current.clientWidth * 0.9) / phone.current.offsetWidth));
        setPop(Math.min(POP, (stage.current.clientWidth - 16) / phone.current.offsetWidth));
      }
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);


  const at = (p: Phase) => ORDER.indexOf(phase) >= ORDER.indexOf(p);
  const sheetUp = at("sheet") && !at("fly");
  const sent = at("fly");
  // The field in front of the phone, larger; the sheet then covers it.
  const popped = at("pull") && !sent;

  // The camera: on the field, the whole phone, or the header. On the field,
  // the phone also moves up so the field sits in the middle of the frame:
  // the field's centre (92.75% down the phone) starts 7% + 0.9275 × 86% of
  // the frame's height down.
  const alone = phase === "type";
  // Only the header's bars on screen.
  const bare = phase === "header" || phase === "fill";
  const camera =
    alone
      ? { scale: fit, origin: "50% 92.75%", shift: -(0.07 + 0.9275 * 0.86 - 0.5) * stageH }
      : bare
        ? // The bars' centre is 14.1% down the phone; bring it to the middle.
          { scale: fit, origin: "50% 14.1%", shift: (0.5 - (0.07 + 0.141 * 0.86)) * stageH }
        : { scale: 1, origin: at("out") ? "50% 14.1%" : "50% 92.75%", shift: 0 };

  // What's drawn on the screen goes with it. Hidden at once on the cut back
  // to the field, so the last loop's chat doesn't fade out behind it.
  const layer = {
    opacity: alone || bare ? 0 : 1,
    // In step with the still behind it.
    transition: alone ? "none" : bare ? "opacity 350ms ease" : "opacity 500ms ease 120ms",
  };

  const pickRect = sent ? BUBBLE : poppedTile(PICK, pop);

  return (
    // Tall, so there's scroll to play it through; the sky inside is held
    // full-window while that scroll goes by.
    <div ref={track} role="img" aria-label={label} className="relative h-[589vh] md:h-[428vh]">
    {/* Over the seam where the sky ends: at a fractional position its last row
        of pixels let the sky through as a hairline. */}
    {fadeOut && <div className="absolute inset-x-0 -bottom-[2px] z-10 h-[4px] bg-[#121416]" />}
    <div
      ref={pinned}
      className="sticky top-0 h-[100lvh] w-full overflow-hidden"
      // The app's own sky, dimmed enough for the bars' white labels.
      style={{
        backgroundImage: `${
          fadeOut
            ? // Solid for the last few pixels, so no sky shows through on the
            // bottom row at a fractional position.
            // Late, so the sky shows most of the window.
            "linear-gradient(rgba(18, 20, 22, 0) 64%, rgba(18, 20, 22, 0.04) 70%, rgba(18, 20, 22, 0.11) 76%, rgba(18, 20, 22, 0.22) 81%, rgba(18, 20, 22, 0.37) 86%, rgba(18, 20, 22, 0.55) 90.5%, rgba(18, 20, 22, 0.74) 94.5%, rgba(18, 20, 22, 0.9) 97%, #121416 98.6%), "
            : ""
        }linear-gradient(rgba(12, 14, 24, 0.22), rgba(12, 14, 24, 0.22)), url(/projects/ios-app/cover-bg.webp)`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* Only once the camera is back on the whole phone, not on the field or the bars. */}
      <SceneCaption text="Primary action" show={!alone && !bare} />
      {/* The frame the camera works in, in the middle of the window. */}
      <div ref={stage} className="absolute inset-x-0 top-1/2 h-[calc(var(--phone-h)/0.86)] -translate-y-1/2">
      <div className="absolute inset-0 flex items-center justify-center">
        <div
          ref={phone}
          className="relative h-[86%] rounded-[28px]"
          style={{
            aspectRatio: "923 / 2000",
            containerType: "inline-size",
            transform: `translateY(${camera.shift}px) scale(${camera.scale})`,
            transformOrigin: camera.origin,
            boxShadow: alone || bare ? "none" : "0 24px 60px rgba(0,0,0,0.35)",
            // The jump back to the field at the start of a loop is a cut.
            transition: alone
              ? "none"
              : `transform 950ms ${SPRING}, box-shadow ${bare ? 300 : 600}ms ease ${bare ? 0 : 300}ms`,
          }}
        >
          {/* Everything but the field, which appears as the camera pulls back. */}
          <img
            src="/projects/ios-app/chat-empty.webp"
            alt=""
            className="block size-full rounded-[28px]"
            style={{
              opacity: alone || bare ? 0 : 1,
              transition: alone ? "none" : bare ? "opacity 350ms ease" : "opacity 500ms ease 120ms",
            }}
          />
          {/* Inside the screen only. */}
          <div
            className="absolute inset-0 overflow-hidden rounded-[28px]"
            style={layer}
          >
          {/* 1: the coach's greeting; it goes up and off for your message. */}
          <p
            className="absolute text-white"
            style={{
              left: "6cqw",
              right: "8cqw",
              top: `${BUBBLE.top}cqw`,
              fontFamily: "Geist, sans-serif",
              fontSize: "3.9cqw",
              lineHeight: 1.45,
              opacity: alone || sent ? 0 : 1,
              transform: alone ? BELOW : sent ? "translateY(-8cqw)" : "none",
              transition: alone ? "none" : sent ? `transform 400ms ${EASE}, opacity 250ms ease` : IN(450),
            }}
          >
            {GREETING}
          </p>
          {/* 4: your message, and the coach's reply. */}
          <p
            className="absolute rounded-[3cqw] bg-[#2a2e33] text-white "
            style={{
              right: "8cqw",
              top: `${BUBBLE.top + BUBBLE.width + 3}cqw`,
              padding: "2.4cqw 3.6cqw",
              fontFamily: "Geist, sans-serif",
              fontSize: "3.9cqw",
              lineHeight: 1.3,
              opacity: sent ? 1 : 0,
              transform: sent ? "none" : "translateY(8cqw) scale(0.6)",
              transformOrigin: "100% 0%",
              transition: sent ? `transform 500ms ${SPRING_BIG} 350ms, opacity 150ms ease 350ms` : "none",
            }}
          >
            {MESSAGE}
          </p>
          <p
            className="absolute text-white"
            style={{
              left: "6cqw",
              right: "8cqw",
              top: `${BUBBLE.top + BUBBLE.width + 18}cqw`,
              fontFamily: "Geist, sans-serif",
              fontSize: "3.9cqw",
              lineHeight: 1.45,
              opacity: at("reply") ? 1 : 0,
              transform: at("reply") ? "none" : "translateY(8cqw) scale(0.85)",
              transformOrigin: "0% 0%",
              transition: at("reply") ? `transform 550ms ${SPRING}, opacity 200ms ease` : "none",
            }}
          >
            {REPLY}
          </p>
          {CARDS.map((c, i) => (
            <img
              key={c.name}
              src={`/projects/ios-app/chat-cards/${c.name}.webp`}
              alt=""
              className="absolute max-w-none"
              style={{
                left: `${c.left}cqw`,
                top: `${c.top}cqw`,
                width: `${c.width}cqw`,
                opacity: at("out") ? 1 : 0,
                transform: at("out") ? "none" : BELOW,
                // Oxytocin's comes in with the screen itself.
                transition: IN(at("out") ? 200 + i * 450 : 0),
              }}
            />
          ))}
          </div>

          <div
            className="absolute inset-0 overflow-hidden rounded-[28px]"
            style={layer}
          >
          {/* While the sheet is up, the rest of the screen sits under a scrim. */}
          <div
            className="pointer-events-none absolute inset-0 bg-black"
            style={{ opacity: sheetUp ? 0.55 : 0, transition: `opacity ${sheetUp ? 400 : 300}ms ease` }}
          />
          </div>

          {/* The field, with what's typed in it: in front of the phone and larger
              than it, until the message is sent. */}
          <div
            className="absolute inset-0"
            style={{
              transform: `scale(${popped ? pop : 1})`,
              transformOrigin: "50% 92.75%",
              filter: popped ? "drop-shadow(0 12px 28px rgba(0, 0, 0, 0.45))" : "none",
              transition: alone ? "none" : `transform ${popped ? 950 : 500}ms ${popped ? SPRING : EASE}`,
            }}
          >
          {/* The field on its own: the same picture, cut to the field. */}
          <img
            src="/projects/ios-app/chat-empty.webp"
            alt=""
            className="absolute inset-0 block size-full"
            style={{
              clipPath: alone || popped ? "inset(85.5% 0 0 0 round 6cqw 6cqw 6cqw 6cqw)" : "inset(85.5% 0 0 0 round 6cqw 6cqw 28px 28px)",
              opacity: alone || popped ? 1 : 0,
              // Back in the screen it's one with the still, and can go.
              transition: alone || popped ? "none" : bare ? "opacity 200ms ease" : `clip-path 350ms ${EASE}, opacity 0ms linear 800ms`,
              transformOrigin: "50% 92.75%",
              animation: alone ? "memory-pop 550ms ease-out" : "none",
            }}
          />

          {/* 1: what you type replaces the placeholder, until it's sent. */}
          {chars > 0 && !sent && (
            <div
              className="absolute right-[20%] text-white"
              style={{
                top: "89.3%",
                left: "6.1%",
                transform: "translateY(-50%)",
                background: "#212528",
                // Regular weight and the screen's own off-white, as in the design.
                fontFamily: "Geist, sans-serif",
                fontWeight: 400,
                color: "#e4e6e8",
                WebkitFontSmoothing: "antialiased",
                fontSize: "3.9cqw",
                lineHeight: 1.3,
                whiteSpace: "nowrap",
                overflow: "hidden",
              }}
            >
              {MESSAGE.slice(0, chars)}
            </div>
          )}

          {/* 2: the tap on the photo icon. */}
          <span
            className="absolute rounded-full bg-white"
            style={{
              left: "10.7%",
              top: "94.8%",
              width: "12cqw",
              height: "12cqw",
              translate: "-50% -50%",
              opacity: 0,
              animation: phase === "tap" ? "memory-tap 600ms ease-out" : "none",
            }}
          />

          </div>

          <div className="absolute inset-0" style={layer}>
          {/* 3: the photo sheet, as large as the field it covers. Solid all
              the way: up from under the window, and back down there. */}
          <div
            className="absolute inset-0"
            style={{
              visibility: sheetUp ? "visible" : "hidden",
              transform: `translateY(${drop(pop) + (sheetUp ? 0 : 210)}cqw) scale(${pop})`,
              transformOrigin: "50% 100%",
              transition: sheetUp ? `transform 700ms ${RISE}` : `transform 500ms ${EASE}, visibility 0s 500ms`,
            }}
          >
            <div
              className="absolute inset-x-0 bottom-0 rounded-[6cqw] bg-[#1b1d20] shadow-[0_12px_40px_rgba(0,0,0,0.5)]"
              style={{ top: `${SHEET_TOP}cqw` }}
            >
              <div className="mx-auto mt-[2.4cqw] h-[1.2cqw] w-[10cqw] rounded-full bg-white/25" />
              <p className="mt-[3.6cqw] text-center text-white" style={{ fontFamily: "Geist, sans-serif", fontSize: "4.2cqw" }}>
                Moment ideas
              </p>
            </div>
            {PHOTOS.map((n, i) => {
              if (i === PICK) return null;
              const r = tileAt(i);
              return (
                <img
                  key={n}
                  src={`/projects/ios-app/memory-photos/photo-${n}.webp`}
                  alt=""
                  className="absolute rounded-[2.4cqw]"
                  style={{
                    left: `${r.left}cqw`,
                    top: `${r.top}cqw`,
                    width: `${r.width}cqw`,
                    opacity: sheetUp ? 1 : 0,
                    // Up into place, each a beat after the last.
                    transform: sheetUp ? "none" : BELOW,
                    // Down with the sheet, not before it.
                    transition: sheetUp ? IN(250 + i * STAGGER) : "opacity 0s 500ms, transform 0s 500ms",
                  }}
                />
              );
            })}
          </div>

          {/* 4: the picked photo: in the grid, then pressed, then into the chat. */}
          <img
            src={`/projects/ios-app/memory-photos/photo-${PICK + 1}.webp`}
            alt=""
            className="absolute rounded-[2.4cqw]"
            style={{
              left: `${pickRect.left}cqw`,
              top: `${pickRect.top}cqw`,
              width: `${pickRect.width}cqw`,
              zIndex: 2,
              opacity: at("sheet") ? 1 : 0,
              transform:
                !at("sheet") && !sent
                  ? BELOW
                  : "none",
              animation: phase === "pick" ? "memory-pick 600ms ease-in-out" : "none",
              transition: sent
                ? `left 700ms ${SPRING}, top 700ms ${SPRING}, width 700ms ${SPRING}`
                : at("sheet")
                  ? IN(250 + PICK * STAGGER)
                  : "opacity 120ms ease",
            }}
          />
          </div>
          {/* 5: the header's six neurotransmitter bars, drawn here and not in
              the still, so they stay on their own when the screen fades, with
              nothing behind them; Oxytocin's fills slowly and glows. */}
          <div
            className="absolute inset-x-0"
            style={{
              top: `${HEADER.top}cqw`,
              height: `${HEADER.height}cqw`,
              // On the field alone there are no bars yet.
              opacity: alone ? 0 : 1,
              // Under the sheet's scrim too (it sits over the screen layer).
              filter: sheetUp ? "brightness(0.45)" : "none",
              transition: alone
                ? "none"
                : `opacity 500ms ease 120ms, filter ${sheetUp ? 400 : 300}ms ease`,
            }}
          >
            {NTS.map((nt, i) => {
              const left = (HEADER.firstX + i * HEADER.stepX) / 9.23;
              const oxy = nt.label === "Oxy";
              // Once it has risen it stays full, through the end of the scene.
              const fill = oxy && at("fill") ? 1 : nt.fill;
              return (
                <div
                  key={nt.label}
                  className="absolute inset-0"
                  style={{
                    // Only Oxytocin moves: it pumps once when it's full.
                    transformOrigin: `${left + HEADER.barW / 2}cqw 50%`,
                    animation:
                      oxy && phase === "fill" ? "memory-pump 650ms ease-out 1150ms" : "none",
                  }}
                >
                  <div
                    className="absolute overflow-visible rounded-full"
                    style={{
                      background: bare ? "rgba(255, 255, 255, 0.22)" : "#2a2e33",
                      transition: "background 350ms ease",
                      left: `${left}cqw`,
                      top: `${HEADER.barTop}cqw`,
                      width: `${HEADER.barW}cqw`,
                      height: `${HEADER.barH}cqw`,
                    }}
                  >
                    <div
                      className="h-full rounded-full"
                      style={{
                        background: nt.color,
                        width: `${fill * 100}%`,
                        // A slow, even rise that eases in and out, with a soft
                        // glow that swells while it fills and settles.
                        transition: oxy && phase === "fill" ? "width 1300ms cubic-bezier(0.3, 0.4, 0.2, 1)" : "none",
                        animation: oxy && phase === "fill" ? "memory-glow 2200ms ease-in-out both" : "none",
                      }}
                    />
                  </div>
                  <p
                    className="absolute text-center"
                    style={{
                      left: `${left}cqw`,
                      width: `${HEADER.barW}cqw`,
                      top: `${HEADER.labelTop}cqw`,
                      fontFamily: "'Geist Mono', monospace",
                      fontSize: "3.3cqw",
                      lineHeight: 1,
                      color: bare ? "#ffffff" : oxy && at("header") ? "#e8eaec" : "#a3a8ae",
                      transition: "color 350ms ease",
                    }}
                  >
                    {nt.label}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      </div>
    </div>
    </div>
  );
}

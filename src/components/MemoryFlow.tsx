import { useCallback, useEffect, useRef, useState } from "react";
import { NTS } from "../data/neurotransmitters";
import { useScrollProgress } from "../lib/useScrollProgress";
import SceneCaption from "./SceneCaption";

/**
 * The Neuroscience App case study's Results animation: logging a memory, in
 * six shots over the app's sky, from Niia's storyboard.
 *
 * 1. Only the Message field, on its own: a memory is typed.
 * 2. A tap on the photo icon in it, still close up.
 * 3. The photo sheet comes up over the field, still with no phone around it.
 *    The pictures whoosh in, one after another.
 * 4. One is picked: it grows, settles, and drops into the field, which grows
 *    to hold it above the text (as in Production UI's "photo attached"). The
 *    send button turns white.
 * 5. The field goes down into its place in the phone, which comes in from
 *    above behind it: the Coaching screen, with the coach's greeting. Only on
 *    the whole screen is send tapped: the photo and the text go up into the
 *    chat, where the greeting makes way for them, and then the coach replies.
 * 6. The rest of the screen fades away and only the header's bars stay, in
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
// Lower, so the sheet ends just under the grid; the grid sits 14cqw into it,
// under its header (the phone is 216.8cqw tall).
const SHEET_TOP = 107;
const TILE = 27.6;
const GAP = 2.6;
const GRID = { left: 6, top: SHEET_TOP + 14 };
const tileAt = (i: number) => ({
  left: GRID.left + (i % 3) * (TILE + GAP),
  top: GRID.top + Math.floor(i / 3) * (TILE + GAP),
  width: TILE,
});
const PHONE_H = 216.7;
/** The middle of the field: what the camera turns around. */
const FIELD_MID = 0.9275 * PHONE_H;
/** The field's top, and how much higher it gets with a photo in it. */
const FIELD_TOP = 0.855 * PHONE_H;
const GROW = 34;
/** The picked photo in the field, above the text (24pt in, 112pt wide). */
const ATTACHED = { left: 6.1, top: FIELD_TOP - GROW + 6.1, width: 28.5 };
/** The send button, a hair larger than the grey one in the still. */
const SEND = { x: 89.34, y: 204.95, size: 9.8 };
/** How much larger than in the phone the sheet is, where the window has room. */
const SHEET_ZOOM = 1.7;
// The coach's greeting. Your message takes its place: the picked photo lands there.
const GREETING_TOP = 44;
const BUBBLE = { left: 50, top: GREETING_TOP + 1, width: 42 };
// The two cards under the coach's reply, sized and spaced as in the "first
// message" frame (Production UI, 393pt wide); the second runs off the edge.
const CARDS = ["oxytocin", "progress"].map((name, i) => ({
  name,
  left: (24 + i * 206) / 3.93,
  top: 128,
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
  | "tap" // tap on the photo icon, still close
  | "sheet" // the sheet rises over the field, photos whoosh in
  | "pick" // picked photo grows and settles
  | "attach" // sheet drops, the photo lands in the field
  | "land" // the field goes down into its place in the phone, which comes in behind it
  | "send" // tap on the send button, on the whole screen
  | "sent" // the photo and the text go up into the chat, the field empties
  | "reply" // the coach answers
  | "header" // camera moves to the header
  | "fill" // Oxytocin's bar fills
  | "out" // camera pulls back to the whole screen, two cards come up under the reply
  | "cards"; // the second one lands
const ORDER: Phase[] = ["type", "tap", "sheet", "pick", "attach", "land", "send", "sent", "reply", "header", "fill", "out", "cards"];
const HOLD: Record<Phase, number> = {
  type: 250, // after the last letter
  tap: 700,
  sheet: 2200, // room for the photos to settle
  pick: 600,
  attach: 1400,
  land: 1500,
  send: 700,
  sent: 1500,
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
/** How the sheet's photos come in, as the You screen's sections do (after
 *  mi.nds.et's Tomo screens): up a little from below, quick to show, long
 *  soft settle, no overshoot. */
const RISE = "linear(0, .073, .22, .38, .525, .645, .74, .812, .866, .905, .934, .954, .968, .978, .985, .99, .993, .995, .997, .998, 1)";
const SHOW = "cubic-bezier(.22, 1, .36, 1)";
const BELOW = "translateY(4cqw) scale(0.97)";
const IN = (delay: number) => `transform 1100ms ${RISE} ${delay}ms, opacity 700ms ${SHOW} ${delay}ms`;
const STAGGER = 90;
/** How long the sent photo takes from the field to its place in the chat, in ms. */
const ARRIVE = 700;

/** How far the sky runs on under the window. */
const TAIL = "40vh";
/** Its way into the charcoal behind it, as a mask: an S-curve, slow at both
 *  ends, from the phone's foot down. A mask rather than charcoal painted over
 *  it, which let a hairline of sky through on the bottom edge. */
const FADE = `linear-gradient(${Array.from({ length: 17 }, (_, i) => {
  const t = i / 16;
  return `rgba(0, 0, 0, ${(1 - t * t * t * (t * (t * 6 - 15) + 10)).toFixed(3)}) ${(62 + t * 36).toFixed(1)}%`;
}).join(", ")})`;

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
  /** The frame and the phone in it, in px. */
  const [size, setSize] = useState({ w: 400, h: 600, phone: 300 });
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

  useEffect(() => {
    const measure = () => {
      if (stage.current && phone.current) {
        setSize({ w: stage.current.clientWidth, h: stage.current.clientHeight, phone: phone.current.offsetWidth });
      }
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);


  const at = (p: Phase) => ORDER.indexOf(phase) >= ORDER.indexOf(p);
  const sheetUp = at("sheet") && !at("attach");
  const sent = at("sent");
  const landed = at("land");
  /** The photo is in the field, not sent yet. */
  const attached = at("attach") && !sent;
  // No phone: the field on its own, or the sheet over it.
  const alone = !landed;
  // Only the header's bars on screen.
  const bare = phase === "header" || phase === "fill";

  // How far the camera can move in and still keep the phone's width in frame.
  const fit = Math.min(2.6, (size.w * 0.9) / size.phone);
  const unit = size.phone / 100; // 1cqw in px
  // On the field, with a photo or without, or the sheet: `y` (cqw down the
  // phone) comes to the middle of the frame. The phone starts 7% down it.
  const closeUp = (scale: number, y: number) => ({
    scale,
    shift: 0.43 * size.h - (FIELD_MID + (y - FIELD_MID) * scale) * unit,
  });
  // Landed, it's the phone's own field: same frame, no zoom.
  const near = landed
    ? { scale: 1, shift: 0 }
    : sheetUp
    ? closeUp(
        Math.min(SHEET_ZOOM, (size.w - 16) / size.phone, (0.92 * size.h) / ((PHONE_H - SHEET_TOP) * unit)),
        (SHEET_TOP + PHONE_H) / 2,
      )
    : attached
      ? closeUp(Math.min(fit, (0.8 * size.h) / ((PHONE_H - FIELD_TOP + GROW) * unit)), (FIELD_TOP - GROW + PHONE_H) / 2)
      : closeUp(fit, FIELD_MID);
  // The phone's own camera: whole, or close on the header's bars, whose
  // centre is 14.1% down it.
  const far = bare ? { scale: fit, shift: (0.5 - (0.07 + 0.141 * 0.86)) * size.h } : { scale: 1, shift: 0 };

  // What's drawn on the screen goes with it.
  const layer = {
    opacity: bare ? 0 : 1,
    // In step with the still behind it.
    transition: bare ? "opacity 350ms ease" : "opacity 500ms ease 120ms",
  };

  // How your message comes into the chat: up from the field, with a bounce.
  const landing = (delay: number) => ({
    opacity: sent ? 1 : 0,
    transform: sent ? "none" : "translateY(14cqw) scale(0.6)",
    transformOrigin: "100% 100%",
    transition: sent ? `transform 550ms ${SPRING} ${delay}ms, opacity 150ms ease ${delay}ms` : "none",
  });
  const pickRect = sent ? BUBBLE : attached ? ATTACHED : tileAt(PICK);

  return (
    // Tall, so there's scroll to play it through; the sky inside is held
    // full-window while that scroll goes by.
    <div ref={track} id="scene-coaching" role="img" aria-label={label} className="relative h-[704vh] md:h-[506vh]">
    <div
      ref={pinned}
      className="sticky top-0 h-[100lvh] w-full"
      // Cut at the window, except for the sky's end below it.
      style={{ clipPath: fadeOut ? `inset(0 0 -${TAIL} 0)` : "inset(0)" }}
    >
      {/* The app's own sky, dimmed enough for the bars' white labels. It runs on
          under the window and goes dark there, so the phone and its message
          field stay on clear sky, and the fade has room to be a slow one:
          it comes up as the scene leaves, and it's black by the next scene's menu. */}
      <div
        className="absolute inset-x-0 top-0"
        style={{
          bottom: fadeOut ? `-${TAIL}` : 0,
          backgroundImage: `linear-gradient(rgba(12, 14, 24, 0.22), rgba(12, 14, 24, 0.22)), url(/projects/ios-app/cover-bg.webp)`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          ...(fadeOut && { maskImage: FADE, WebkitMaskImage: FADE }),
        }}
      />
      <SceneCaption text="Primary action" />
      {/* The frame the camera works in, in the middle of the window under the header. */}
      <div ref={stage} className="absolute inset-x-0 top-[calc(50%+var(--stage-top)/2)] h-[calc(var(--phone-h)/0.86)] -translate-y-1/2">
      <div className="absolute inset-0 flex items-center justify-center">
        <div
          ref={phone}
          className="relative h-[86%] rounded-[28px]"
          style={{
            aspectRatio: "923 / 2000",
            containerType: "inline-size",
            // Above the window until the field lands; solid all the way down.
            transform: alone ? "translateY(-100vh)" : `translateY(${far.shift}px) scale(${far.scale})`,
            transformOrigin: "50% 14.1%",
            visibility: alone ? "hidden" : "visible",
            boxShadow: bare ? "none" : "0 24px 60px rgba(0,0,0,0.35)",
            transition: `transform ${alone ? `500ms ${EASE}` : phase === "land" ? `950ms ${RISE}` : `950ms ${SPRING}`}, box-shadow ${bare ? 300 : 600}ms ease ${bare ? 0 : 300}ms, visibility 0s ${alone ? 500 : 0}ms`,
          }}
        >
          {/* The screen. */}
          <img
            src="/projects/ios-app/chat-empty.webp"
            alt=""
            className="block size-full rounded-[28px]"
            style={{
              opacity: bare ? 0 : 1,
              transition: bare ? "opacity 350ms ease" : "opacity 500ms ease 120ms",
            }}
          />
          {/* Inside the screen only. */}
          <div
            className="absolute inset-0 overflow-hidden rounded-[28px]"
            style={layer}
          >
          {/* 5: the coach's greeting, there as the phone comes in, and off up
              the chat as your message arrives. */}
          <p
            className="absolute text-white"
            style={{
              left: "6cqw",
              right: "8cqw",
              top: `${GREETING_TOP}cqw`,
              fontFamily: "Geist, sans-serif",
              fontSize: "3.9cqw",
              lineHeight: 1.45,
              opacity: sent ? 0 : 1,
              transform: sent ? "translateY(-6cqw)" : "none",
              transition: `transform 450ms ${EASE}, opacity 300ms ease`,
            }}
          >
            {GREETING}
          </p>
          {/* No field of its own until the message is sent: the one coming down
              is it. */}
          <div className="absolute inset-x-0 bottom-0 bg-[#121416]" style={{ top: `${FIELD_TOP - 1}cqw`, visibility: sent ? "hidden" : "visible" }} />
          {/* Your message, its photo handed over from the field once it's here;
              then the coach's reply. */}
          <img
            src={`/projects/ios-app/memory-photos/photo-${PICK + 1}.webp`}
            alt=""
            className="absolute rounded-[2.4cqw]"
            style={{ left: `${BUBBLE.left}cqw`, top: `${BUBBLE.top}cqw`, width: `${BUBBLE.width}cqw`, opacity: sent ? 1 : 0, transition: sent ? `opacity 0ms linear ${ARRIVE}ms` : "none" }}
          />
          <p
            className="absolute rounded-[3cqw] bg-[#2a2e33] text-white "
            style={{
              right: "8cqw",
              top: `${BUBBLE.top + BUBBLE.width + 3}cqw`,
              padding: "2.4cqw 3.6cqw",
              fontFamily: "Geist, sans-serif",
              fontSize: "3.9cqw",
              lineHeight: 1.3,
              ...landing(200),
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

          {/* 6: the header's six neurotransmitter bars, drawn here and not in
              the still, so they stay on their own when the screen fades, with
              nothing behind them; Oxytocin's fills slowly and glows. */}
          <div
            className="absolute inset-x-0"
            style={{
              top: `${HEADER.top}cqw`,
              height: `${HEADER.height}cqw`,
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
      {/* The same frame, close up: the field and the sheet, with no phone; then
          the field lands in the phone, and once it's sent the phone's own takes over. */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div
          className="relative h-[86%]"
          style={{
            aspectRatio: "923 / 2000",
            containerType: "inline-size",
            transform: `translateY(${near.shift}px) scale(${near.scale})`,
            transformOrigin: "50% 92.75%",
            visibility: sent ? "hidden" : "visible",
            transition: `transform 950ms ${landed ? RISE : SPRING}, visibility 0s ${sent ? ARRIVE + 50 : 0}ms`,
          }}
        >
          {/* The field, with what's typed in it. */}
          <div className="absolute inset-0">
          {/* Its ground, which grows up to make room for the photo. */}
          <div
            className="absolute inset-x-0 bottom-0 bg-[#212528]"
            style={{
              borderRadius: landed ? "6cqw 6cqw 28px 28px" : "6cqw",
              height: `${PHONE_H - FIELD_TOP + (attached ? GROW : 0)}cqw`,
              opacity: attached ? 1 : 0,
              transition: `height 600ms ${attached ? `${RISE} 100ms` : EASE}, opacity 0ms linear ${attached ? 0 : 600}ms`,
            }}
          />
          {/* The field on its own: the same picture, cut to the field. */}
          <img
            src="/projects/ios-app/chat-empty.webp"
            alt=""
            className="absolute inset-0 block size-full"
            style={{
              // With a photo in it, only what's inside: the ground is the field.
              clipPath: attached ? "inset(88% 2% 2% 2%)" : `inset(85.5% 0 0 0 round ${landed ? "6cqw 6cqw 28px 28px" : "6cqw"})`,
              transformOrigin: "50% 92.75%",
              animation: phase === "type" && chars === 0 ? "memory-pop 550ms ease-out" : "none",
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

          {/* With a photo in it: the icon dims, and the send button is on. */}
          <div
            className="absolute bg-[#212528]"
            style={{ left: "7.6cqw", top: "202cqw", width: "6.4cqw", height: "5.6cqw", opacity: attached ? 0.72 : 0, transition: "opacity 300ms ease" }}
          />
          <svg
            viewBox="0 0 85 85"
            className="absolute"
            style={{
              left: `${SEND.x - SEND.size / 2}cqw`,
              top: `${SEND.y - SEND.size / 2}cqw`,
              width: `${SEND.size}cqw`,
              opacity: attached ? 1 : 0,
              transition: `opacity 300ms ease ${attached ? 500 : 0}ms`,
              animation: phase === "send" ? "memory-press 450ms ease-out" : "none",
            }}
          >
            <circle cx="42.5" cy="42.5" r="42.5" fill="#f8f9fa" />
            <path d="M42.5 58V28.5M30 40.5L42.5 28L55 40.5" fill="none" stroke="#121517" strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>

          {/* The taps: on the photo icon, then on send. */}
          <span
            className="absolute rounded-full bg-white"
            style={{
              left: `${SEND.x}cqw`,
              top: `${SEND.y}cqw`,
              width: "14cqw",
              height: "14cqw",
              translate: "-50% -50%",
              opacity: 0,
              animation: phase === "send" ? "memory-tap 600ms ease-out" : "none",
            }}
          />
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

          {/* 3: the photo sheet, over the field. Solid all the way: up from
              under the window, and back down there. */}
          <div
            className="absolute inset-0"
            style={{
              visibility: sheetUp ? "visible" : "hidden",
              transform: sheetUp ? "none" : "translateY(210cqw)",
              transition: sheetUp ? `transform 700ms ${RISE}` : `transform 500ms ${EASE}, visibility 0s 500ms`,
            }}
          >
            <div
              className="absolute inset-x-0 bottom-0 rounded-[6cqw] bg-[#141618] shadow-[0_12px_40px_rgba(0,0,0,0.5)]"
              style={{ top: `${SHEET_TOP}cqw` }}
            >
              <img src="/projects/ios-app/memory-photos/sheet-header.webp" alt="" className="absolute top-0 left-0 w-full max-w-none" />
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

          {/* 4: the picked photo: in the grid, then pressed, then into the
              field, and from there up into the chat. */}
          <div
            className="absolute"
            style={{
              left: `${pickRect.left}cqw`,
              top: `${pickRect.top}cqw`,
              width: `${pickRect.width}cqw`,
              zIndex: 2,
              opacity: at("sheet") ? 1 : 0,
              transform: at("sheet") ? "none" : BELOW,
              animation: phase === "pick" ? "memory-pick 600ms ease-in-out" : "none",
              transition: at("attach")
                ? `left 700ms ${SPRING}, top 700ms ${SPRING}, width 700ms ${SPRING}`
                : at("sheet")
                  ? IN(250 + PICK * STAGGER)
                  : "opacity 120ms ease",
            }}
          >
            <img src={`/projects/ios-app/memory-photos/photo-${PICK + 1}.webp`} alt="" className="block w-full rounded-[2.4cqw]" />
            <svg
              viewBox="0 0 8 8"
              className="absolute"
              style={{ right: "2.1cqw", top: "2.1cqw", width: "1.9cqw", opacity: attached ? 1 : 0, transition: `opacity 250ms ease ${attached ? 500 : 0}ms` }}
            >
              <path d="M.6 .6L7.4 7.4M7.4 .6L.6 7.4" stroke="#f8f9fa" strokeWidth="1" strokeLinecap="round" />
            </svg>
          </div>
        </div>
      </div>
      </div>
    </div>
    </div>
  );
}

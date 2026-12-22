import { useCallback, useRef, useState } from "react";
import { NTS } from "../data/neurotransmitters";
import { useScrollProgress } from "../lib/useScrollProgress";
import SceneCaption from "./SceneCaption";

/**
 * The Neuroscience App case study's progress animation: in the coach chat,
 * the "You are making huge progress!" card is tapped and opens into the
 * Levels screen, the way iOS zooms a tapped card into the screen it opens.
 * It plays on scroll, and goes on from there: on the Levels screen Total
 * Memories ticks over from 349 to 350 and its bar lights up, the screen
 * scrolls to its end, then All Levels slides in with the full list and the
 * levels gather into a stack behind the current one. Scrolling back plays it
 * all in reverse.
 *
 * All Levels is drawn from the two Figma frames (Production UI, "List of
 * levels"), exported at 2x: level-flow/all-levels-collapsed.webp and
 * all-levels-expanded.webp, 393pt wide like the phone. Each level card is
 * a crop of the expanded frame, moved between its place in the stack and
 * its place in the list.
 *
 * The chat is flow/coach-base.webp (786 × 1704) with the coach's message
 * drawn over it and the card cut from ds-chat-cards.webp
 * (level-flow/progress-card.webp). The Levels screen is level-flow/levels-page.webp,
 * which has the same proportions. Positions are in cqw (1cqw = 1% of the
 * phone's width), so the phone scales as one.
 */
const CARD = { left: 6, top: 72, width: 49.5, height: 49.5 * (273 / 389), radius: 4.4 };
/** Next to it in the chat's row of cards, running off the edge: Share as
 *  joyalties (level-flow/joyalties-card.webp, cut from ds-chat-cards.webp). */
const JOY = { ...CARD, left: CARD.left + CARD.width + 2 };
/** The opening, before the old timeline: the two cards alone and larger,
 *  centred on the phone, coming in one after the other; then they shrink
 *  into their places and the rest of the chat fades in around them. */
// Progress starts counting while the phone is still coming up (about 0.08
// in), so the cards come in with it and shrink once it's held.
// One card, then the other, once the phone is held.
// The first comes up with the phone, so the screen is never empty for long.
const INTRO = 0.24; // the old timeline runs over the rest
const CARDS_IN = [[0, 0.06], [0.06, 0.12]];
const SHRINK = [0.14, 0.2];
const CHAT_IN = [0.18, 0.24];
const BIG = 1.25;
const PAIR = { x: (CARD.left + JOY.left + JOY.width) / 2, y: CARD.top + CARD.height / 2 };
const span = (p: number, [a, b]: number[]) => Math.min(1, Math.max(0, (p - a) / (b - a)));
const smooth = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const PHONE_H = 100 * (1704 / 786); // the phone's height in cqw
/** The Levels screen, shrunk into the card: how much, and how much of it shows. */
const SMALL = CARD.width / 100;
const SHOWN = CARD.height / SMALL; // in the screen's own cqw

type Phase = "chat" | "tap" | "open" | "count" | "all" | "stack";
const ORDER: Phase[] = ["chat", "tap", "open", "count", "all", "stack"];
/** Where each shot starts, as part of the whole scroll. */
const STARTS = [0, 0.085, 0.13, 0.2, 0.4, 0.52];
/** The Levels screen scrolls over this stretch, to its end. */
const PAGE_SCROLL = [0.25, 0.37];
/** Then the stacked list scrolls until every open level has piled up on top. */
const STACK_SCROLL = [0.56, 0.97];
/** How much lower than the collapsed frame the stack sits (clear of the header's fade). */
const DROP = 22;

// All Levels, in the frames' points (393 wide): 1pt = 100/393 cqw.
const PT = 100 / 393;
const cq = (pt: number) => `${pt * PT}cqw`;
const HEADER_PT = 108; // status bar and "All Levels", fixed on top
const SCREEN_PT = 852; // the phone's height
const PAGE_PT = 3298 / 3; // the Levels screen's full height (levels-page.webp is 3x)
/** Total Memories on the Levels screen: its count's last two digits, and its bar. */
const COUNT = { x: 53, y: 485, w: 18, h: 15 };
const BAR = { x: 45, y: 509, w: 300, h: 3 };
/** The eight level cards in the expanded list. */
const LIST = [0, 288, 554, 842, 1130, 1418, 1696, 1984].map((y, i) => ({
  x: 24,
  y: 128 + y,
  w: i >= 6 ? 342 : 345,
  h: [272, 250, 272, 272, 272, 262, 272, 250][i],
}));
const CURRENT = 3; // Level 4, Practitioner
/** In the collapsed frame: the current card, and the locked ones under it.
    Stacked, it all sits DROP lower than the frame, so the cards peeking out
    behind the current one clear the header's fade. */
const STACK = { x: 26, y: 146 + DROP };
const LOCKED = [292, 530, 768, 1006].map((y) => ({ x: 26, y: 146 + y, w: 342, h: 218 }));
/** Stacked, Levels 5-6 stay open under the current card, 20pt apart; from
    Level 7 on they're locked (drawn from the collapsed frame). */
const FIRST_LOCKED = 6;
// Locked cards show LOCKED_H of themselves (above Catalyst's own bar, at
// 207pt, which Safari let peek through at a deeper cut), 20pt apart.
const LOCKED_H = 206;
const LOCKED_GAP = 12;
const BELOW = [438, 730, 1012, 1012 + LOCKED_H + LOCKED_GAP].map((y) => y + DROP);
/** Expert, on top of the pile, gives up its foot (the bar) to Virtuoso coming
 *  up under it, never less than this much of it showing, so the locked levels
 *  never ride over it. */
const EXPERT_MIN = 198; // above its own bar (which starts just under 208)
const lockedAt = (i: number) => LOCKED[i - CURRENT - 1];
/** iOS's own zoom curve: quick off the mark, long soft landing. */
const ZOOM = "cubic-bezier(0.32, 0.72, 0, 1)";
/** Stacked, each card's place before the list scrolls: those done so far
 *  behind the current one, a little higher and smaller; the rest below. */
const FROM = LIST.map((c, i) => {
  const behind = CURRENT - i;
  return i < CURRENT
    ? { x: STACK.x, y: STACK.y - behind * 12, s: 1 - behind * 0.05 }
    : i === CURRENT
      ? { x: STACK.x, y: STACK.y, s: 1 }
      : { x: i >= FIRST_LOCKED ? lockedAt(i).x : c.x, y: BELOW[i - CURRENT - 1], s: 1 };
});
/** As the stacked list scrolls, a card reaching the stack's top stops there
 *  and the next one slides up over it; those under it step back like the
 *  done levels do (12pt up, 5% smaller, 15% darker each), and fade past
 *  three deep. `pile(s)` is every card's look with the list `s`pt along. */
const PITCH = 292; // a card and its gap
const LIST_Y = LIST.map((_, i) => (i <= CURRENT ? STACK.y : BELOW[i - CURRENT - 1]));
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
function pile(s: number) {
  const raw = LIST_Y.map((y) => y - s);
  return raw.map((r, i) => {
    let depth = 0;
    // A card slid over by a later open one steps back; the locked ones never
    // ride over anything.
    for (let j = i + 1; j < FIRST_LOCKED; j++) depth += clamp01((STACK.y + PITCH - raw[j]) / PITCH);
    const d = Math.min(depth, 3);
    return { top: Math.max(r, STACK.y) - 12 * d, scale: 1 - 0.05 * d, bright: 1 - 0.15 * d, opacity: clamp01(4 - depth) };
  });
}
const PILE0 = pile(0);
// Until the last open level (Expert) is on top, and on until Catalyst is
// whole on screen: Expert shortens from the bottom as Virtuoso comes up,
// keeping their gap, down to EXPERT_MIN.
const PILE_END = Math.max(
  LIST_Y[FIRST_LOCKED - 1] - STACK.y,
  LIST_Y[FIRST_LOCKED] - STACK.y - EXPERT_MIN - LOCKED_GAP,
);
/** How much of Expert shows with the list `s`pt along. */
const expertShown = (s: number) =>
  Math.min(LIST[FIRST_LOCKED - 1].h, Math.max(EXPERT_MIN, LIST_Y[FIRST_LOCKED] - s - LOCKED_GAP - STACK.y));
// final-level.webp without the "What you're training" card (cut out, 980px).
const LEVELS = "/projects/ios-app/level-flow/levels-page.webp";


export default function LevelTransition({ label }: { label: string }) {
  const [phase, setPhase] = useState<Phase>("chat");
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const frame = useRef<HTMLDivElement>(null);
  const opening = useRef<HTMLDivElement>(null);
  const openers = useRef<(HTMLImageElement | null)[]>([]);
  const chatCards = useRef<(HTMLImageElement | null)[]>([]);
  const chatRest = useRef<(HTMLElement | null)[]>([]);

  const onProgress = useCallback((whole: number) => {
    // The opening.
    const z = smooth(span(whole, SHRINK));
    const a = span(whole, CHAT_IN);
    if (opening.current) {
      opening.current.style.visibility = z < 1 ? "visible" : "hidden";
      const group = opening.current.firstElementChild as HTMLElement;
      group.style.transform = `translate(${(50 - PAIR.x) * (1 - z)}cqw, ${(PHONE_H / 2 - PAIR.y) * (1 - z)}cqw) scale(${1 + (BIG - 1) * (1 - z)})`;
      openers.current.forEach((el, k) => {
        if (!el) return;
        const t = span(whole, CARDS_IN[k]);
        el.style.opacity = String(t);
        el.style.translate = `0 ${(1 - smooth(t)) * 6}cqw`;
      });
    }
    chatCards.current.forEach((el) => el && (el.style.visibility = z < 1 ? "hidden" : "visible"));
    chatRest.current.forEach((el) => el && (el.style.opacity = String(a)));
    if (frame.current) frame.current.style.boxShadow = `0 0 0 1px rgba(255, 255, 255, ${0.08 * a})`;

    const p = Math.max(0, (whole - INTRO) / (1 - INTRO));
    let i = STARTS.length - 1;
    while (p < STARTS[i]) i--;
    setPhase(ORDER[i]);
    // The Levels screen's own scroll follows the page's, point for point.
    const t = Math.min(1, Math.max(0, (p - PAGE_SCROLL[0]) / (PAGE_SCROLL[1] - PAGE_SCROLL[0])));
    if (page.current) page.current.style.transform = `translateY(${-t * (PAGE_PT - SCREEN_PT) * PT}cqw)`;
    const u = Math.min(1, Math.max(0, (p - STACK_SCROLL[0]) / (STACK_SCROLL[1] - STACK_SCROLL[0])));
    // Each card's move on top of its stacked place (none at u = 0).
    // Far enough that every card, Catalyst last, ends on the pile.
    const now = pile(u * PILE_END);
    now.forEach((n, i) => {
      const el = cards.current[i];
      if (!el) return;
      const o = PILE0[i];
      el.style.transform = `translateY(${cq(n.top - o.top)}) scale(${n.scale / o.scale})`;
      el.style.filter = n.bright === o.bright ? "none" : `brightness(${n.bright / o.bright})`;
      el.style.opacity = String(n.opacity);
      // Expert's foot is cut back from the bottom as Virtuoso arrives, and
      // the pile behind it is cut at the same line, so none of it shows below.
      if (i < FIRST_LOCKED) {
        const c = LIST[i];
        const off = FROM[i].y - c.y; // the card sits this far from its box
        const bottom = STACK.y + expertShown(u * PILE_END); // where Expert now ends
        const k = n.scale / o.scale; // this wrapper's own scale
        const local = (bottom - n.top) / k; // how much of the card to keep, before that scale
        el.style.clipPath =
          local < c.h * o.scale - 0.5
            ? `inset(${cq(off - 40)} -8px ${cq(c.h - off - local)} -8px round 0 0 ${cq(20 / k)} ${cq(20 / k)})`
            : "none";
      }
    });
  }, []);
  useScrollProgress(track, stage, onProgress);

  const at = (p: Phase) => ORDER.indexOf(phase) >= ORDER.indexOf(p);
  const open = at("open");
  const pushed = at("all"); // All Levels has slid in over Levels
  const counted = at("count"); // Total Memories has reached 350
  const spread = !at("stack"); // the list, before it gathers into the stack

  return (
    <div ref={track} role="img" aria-label={label} className="h-[650vh] md:h-[480vh]">
    <div
      ref={stage}
      className="sticky flex h-[calc(var(--phone-h)/0.9)] w-full items-center justify-center"
      style={{ top: "calc((100svh - var(--phone-h) / 0.9) / 2)" }}
    >
      {/* Only once the Levels screen has opened. */}
      <SceneCaption text="Gamification and levels" show={open} />
      {/* The opening's two cards, outside the phone so they can be larger
          than it; they hand over to the chat's own once in place. */}
      <div
        ref={opening}
        className="pointer-events-none absolute top-1/2 left-1/2 z-10 h-[90%] -translate-x-1/2 -translate-y-1/2"
        style={{ aspectRatio: "786 / 1704", containerType: "inline-size" }}
      >
        <div className="absolute inset-0" style={{ transformOrigin: `${PAIR.x}cqw ${PAIR.y}cqw` }}>
          {["progress-card", "joyalties-card"].map((name, k) => {
            const c = k ? JOY : CARD;
            return (
              <img
                key={name}
                ref={(el) => {
                  openers.current[k] = el;
                }}
                src={`/projects/ios-app/level-flow/${name}.webp`}
                alt=""
                className="absolute"
                style={{ left: `${c.left}cqw`, top: `${c.top}cqw`, width: `${c.width}cqw`, borderRadius: `${c.radius}cqw`, opacity: 0 }}
              />
            );
          })}
        </div>
      </div>
      <div
        ref={frame}
        className="relative h-[90%] overflow-hidden rounded-[28px]"
        style={{ aspectRatio: "786 / 1704", containerType: "inline-size" }}
      >
        <img
          ref={(el) => {
            chatRest.current[0] = el;
          }}
          src="/projects/ios-app/flow/coach-base.webp"
          alt=""
          className="absolute inset-0 size-full"
        />

        {/* The header's bars, as on the final Coaching screen (MemoryFlow),
            over the older row of dots in coach-base. */}
        {/* Solid from the start, over coach-base's old dots; the bars on it fade in. */}
        <div className="absolute inset-x-0 bg-[#121416]" style={{ top: "24cqw", height: "15cqw" }} />
        <div
          ref={(el) => {
            chatRest.current[1] = el;
          }}
          className="absolute inset-x-0"
          style={{ top: "24cqw", height: "15cqw" }}
        >
          {NTS.map((nt, i) => {
            const left = (58 + i * 136) / 9.23;
            return (
              <div key={nt.label}>
                <div
                  className="absolute overflow-hidden rounded-full bg-[#2a2e33]"
                  style={{ left: `${left}cqw`, top: "3cqw", width: "13.8cqw", height: "1.9cqw" }}
                >
                  <div className="h-full rounded-full" style={{ background: nt.color, width: `${nt.fill * 100}%` }} />
                </div>
                <p
                  className="absolute text-center text-[#a3a8ae]"
                  style={{
                    left: `${left}cqw`,
                    width: "13.8cqw",
                    top: "8.8cqw",
                    fontFamily: "'Geist Mono', monospace",
                    fontSize: "3.3cqw",
                    lineHeight: 1,
                  }}
                >
                  {nt.label}
                </p>
              </div>
            );
          })}
        </div>

        {/* The coach's message, in the app's own type. */}
        <p
          ref={(el) => {
            chatRest.current[2] = el;
          }}
          className="absolute text-[#e4e6e8]"
          style={{
            left: "6cqw",
            right: "7cqw",
            // Right under the header, where a reply starts.
            top: "44cqw",
            fontFamily: "Geist, sans-serif",
            fontSize: "4.1cqw",
            lineHeight: 1.45,
            WebkitFontSmoothing: "antialiased",
          }}
        >
          Three memories and two <b className="font-semibold text-white">Workouts</b> this week — choose any
          to attach, then tell me what made it good. Or just share a small good thing from yesterday or
          today.
        </p>

        {/* Share as joyalties, beside it, running off the edge. */}
        <img
          ref={(el) => {
            chatCards.current[1] = el;
          }}
          src="/projects/ios-app/level-flow/joyalties-card.webp"
          alt=""
          className="absolute"
          style={{
            left: `${JOY.left}cqw`,
            top: `${JOY.top}cqw`,
            width: `${JOY.width}cqw`,
            borderRadius: `${JOY.radius}cqw`,
            opacity: open ? 0 : 1,
            transition: `opacity ${open ? "120ms ease" : "200ms ease 550ms"}`,
          }}
        />
        {/* The card, pressed when tapped. */}
        <img
          ref={(el) => {
            chatCards.current[0] = el;
          }}
          src="/projects/ios-app/level-flow/progress-card.webp"
          alt=""
          className="absolute"
          style={{
            left: `${CARD.left}cqw`,
            top: `${CARD.top}cqw`,
            width: `${CARD.width}cqw`,
            borderRadius: `${CARD.radius}cqw`,
            transform: phase === "tap" ? "scale(0.96)" : "none",
            opacity: open ? 0 : 1,
            // Gone fast as the screen opens; back only once it has closed.
            transition: `transform 220ms ease, opacity ${open ? "120ms ease" : "200ms ease 550ms"}`,
          }}
        />
        <span
          className="absolute rounded-full bg-white"
          style={{
            left: `${CARD.left + CARD.width / 2}cqw`,
            top: `${CARD.top + CARD.height * 0.84}cqw`,
            width: "14cqw",
            height: "14cqw",
            translate: "-50% -50%",
            opacity: 0,
            animation: phase === "tap" ? "memory-tap 600ms ease-out" : "none",
          }}
        />

        {/* The Levels screen: shrunk into the card, then opened to the full
            screen, and back. */}
        <div
          className="absolute inset-x-0 top-0 origin-top-left"
          style={{
            height: `${PHONE_H}cqw`,
            transform: pushed
              ? "translateX(-30%)"
              : open
                ? "none"
                : `translate(${CARD.left}cqw, ${CARD.top}cqw) scale(${SMALL})`,
            clipPath: open
              ? "inset(0 0 0 0 round 28px)"
              : `inset(0 0 ${PHONE_H - SHOWN}cqw 0 round ${CARD.radius / SMALL}cqw)`,
            opacity: open ? 1 : 0,
            filter: pushed ? "brightness(0.5)" : "none",
            transition: open
              ? `transform 800ms ${ZOOM}, clip-path 800ms ${ZOOM}, opacity 160ms ease, filter 600ms ease`
              : `transform 750ms ${ZOOM}, clip-path 750ms ${ZOOM}, opacity 200ms ease 550ms`,
          }}
        >
          <div
            ref={page}
            className="absolute inset-x-0 top-0"
            style={{
              height: cq(PAGE_PT),
              backgroundImage: `url(${LEVELS})`,
              backgroundSize: "100% auto",
            }}
          >
            {/* Total Memories: the count's last two digits roll from 49 to 50.
                Both are cut from this screen's own type (the 4 from 45/65, the
                9 from 9/35), in level-flow/total-memories-count.webp. */}
            <div
              className="absolute overflow-hidden"
              style={{ left: cq(COUNT.x), top: cq(COUNT.y), width: cq(COUNT.w), height: cq(COUNT.h) }}
            >
              <img
                src="/projects/ios-app/level-flow/total-memories-count.webp"
                alt=""
                className="block w-full"
                style={{
                  transform: counted ? "translateY(-50%)" : "none",
                  transition: `transform 500ms ${ZOOM} 250ms`,
                }}
              />
            </div>
            {/* Its bar: one short of full and unlit, then filled and glowing. */}
            <div
              className="absolute"
              style={{
                left: cq(BAR.x - 12),
                top: cq(BAR.y - 11),
                width: cq(BAR.w + 24),
                height: cq(BAR.h + 24),
                // The card's own colours across this row, without the glow.
                background:
                  "linear-gradient(90deg, rgb(37,51,62) 2%, rgb(32,44,56) 21%, rgb(29,39,47) 41%, rgb(30,38,44) 62%, rgb(35,41,46) 82%, rgb(37,44,46) 98%)",
                opacity: counted ? 0 : 1,
                transition: `opacity 600ms ease ${counted ? "500ms" : "0ms"}`,
                maskImage: `linear-gradient(90deg, transparent, #000 ${cq(6)}, #000 calc(100% - ${cq(6)}), transparent)`,
              }}
            >
              <div
                className="absolute overflow-hidden rounded-full bg-[#495157]"
                style={{ left: cq(12), top: cq(11), width: cq(BAR.w), height: cq(BAR.h) }}
              >
                <div
                  className="h-full rounded-full bg-[#2673b9]"
                  style={{
                    width: counted ? "100%" : `${(349 / 350) * 100}%`,
                    transition: `width 400ms ease ${counted ? "250ms" : "0ms"}`,
                  }}
                />
              </div>
            </div>
            {/* A light running along the bar as it fills. */}
            <div
              className="absolute overflow-hidden rounded-full"
              style={{ left: cq(BAR.x), top: cq(BAR.y), width: cq(BAR.w), height: cq(BAR.h) }}
            >
              <div
                className="absolute inset-y-0 w-1/4"
                style={{
                  background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.9), transparent)",
                  transform: counted ? "translateX(400%)" : "translateX(-100%)",
                  transition: counted ? `transform 900ms ease-in-out 300ms` : "none",
                }}
              />
            </div>
            {/* Big Five Personality Test: a line of copy where the
                screenshot has a blurred placeholder. */}
            <div
              className="absolute"
              style={{
                left: cq(36),
                top: cq(1279 - 980 / 3),
                width: cq(274),
                height: cq(48),
                background:
                  "linear-gradient(90deg, rgb(35,38,39), rgb(32,36,37) 17%, rgb(30,32,33) 36%, rgb(26,28,30) 54%, rgb(28,30,31) 72%, rgb(32,36,37) 90%, rgb(35,37,38))",
                maskImage: `linear-gradient(90deg, transparent, #000 ${cq(4)}, #000 calc(100% - ${cq(4)}), transparent)`,
              }}
            />
            <p
              className="absolute text-[#a3a8ae]"
              style={{
                left: cq(45),
                top: cq(1291 - 980 / 3),
                width: cq(255),
                fontFamily: "Geist, sans-serif",
                fontSize: cq(13),
                lineHeight: 19 / 13,
                WebkitFontSmoothing: "antialiased",
              }}
            >
              Map the five traits behind how you feel, connect and grow.
            </p>
          </div>
          {/* The status bar and the nav row (back, share; 75-90pt down)
              stay put while the screen scrolls under them. */}
          <div
            className="absolute inset-x-0 top-0"
            style={{
              height: cq(114),
              backgroundImage: `url(${LEVELS})`,
              backgroundSize: "100% auto",
              maskImage: `linear-gradient(#000 ${cq(100)}, transparent)`,
            }}
          />
        </div>

        {/* All Levels, pushed in from the right like an iOS screen. */}
        <div
          className="absolute inset-0 overflow-hidden bg-[#121517]"
          style={{
            transform: pushed ? "none" : "translateX(100%)",
            transition: `transform 650ms ${ZOOM}`,
          }}
        >
          <div className="absolute inset-x-0 top-0">
            {LIST.map((c, i) => {
              const behind = CURRENT - i;
              const from = FROM[i];
              const style = (src: string, sx: number, sy: number, w: number, h: number) => ({
                left: cq(sx),
                top: cq(sy),
                width: cq(w),
                height: cq(h),
                backgroundImage: `url(/projects/ios-app/level-flow/${src})`,
                backgroundSize: "100cqw auto",
                backgroundPosition: `${cq(-sx)} ${cq(-sy)}`,
                borderRadius: cq(20),
              });
              return (
                // Outer: the scroll's pile-up, set straight from the scroll.
                // Inner: the card, gathering into the stack on its own spring.
                <div
                  key={i}
                  ref={(el) => {
                    cards.current[i] = el;
                  }}
                  className="absolute"
                  style={{
                    left: cq(c.x),
                    top: cq(c.y),
                    width: cq(c.w),
                    height: cq(c.h),
                    // Later cards slide over earlier ones.
                    zIndex: 10 + i,
                    transformOrigin: `calc(50% + ${cq(from.x - c.x)}) ${cq(from.y - c.y)}`,
                  }}
                >
                <div
                  className="absolute"
                  style={{
                    ...style("all-levels-expanded.webp", c.x, c.y, c.w, c.h),
                    left: 0,
                    top: 0,
                    transformOrigin: "50% 0",
                    transform: spread
                      ? "none"
                      : `translate(${cq(from.x - c.x)}, ${cq(from.y - c.y)}) scale(${from.s})`,
                    filter: !spread && i < CURRENT ? `brightness(${1 - behind * 0.15})` : "none",
                    // A locked card is shorter: show only that much until it opens.
                    clipPath:
                      i >= FIRST_LOCKED && !spread
                        ? `inset(0 0 ${cq(c.h - LOCKED_H)} 0 round ${cq(20)})`
                        : `inset(0 0 0 0 round ${cq(20)})`,
                    transition: `transform 900ms ${ZOOM} ${i * 30}ms, filter 600ms ease, clip-path 700ms ${ZOOM} 150ms`,
                  }}
                >
                  {/* A level still locked, as the collapsed list shows it. */}
                  {i >= FIRST_LOCKED && (
                    <div
                      className="absolute inset-0"
                      style={{
                        ...style("all-levels-collapsed.webp", lockedAt(i).x, lockedAt(i).y, c.w, lockedAt(i).h),
                        left: 0,
                        top: 0,
                        width: "100%",
                        // Down to the card's foot, so no row of the open card's
                        // bar shows at the clip's edge (Catalyst's sits high).
                        height: "100%",
                        opacity: spread ? 0 : 1,
                        transition: "opacity 500ms ease 200ms",
                      }}
                    />
                  )}
                </div>
                </div>
              );
            })}
          </div>
          {/* The status bar and the title stay put on top. */}
          <div
            className="absolute inset-x-0 top-0"
            style={{
              // With a soft edge, so cards fade away under it.
              height: cq(HEADER_PT + 20),
              backgroundImage: "url(/projects/ios-app/level-flow/all-levels-expanded.webp)",
              backgroundSize: "100cqw auto",
              maskImage: `linear-gradient(#000 ${cq(HEADER_PT)}, transparent)`,
            }}
          />
        </div>
      </div>
    </div>
    </div>
  );
}

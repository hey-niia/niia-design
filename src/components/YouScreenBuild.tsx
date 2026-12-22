import { useCallback, useRef, useState } from "react";
import { SKILLS } from "../data/skills";
import { useScrollProgress } from "../lib/useScrollProgress";
import SkillDeck, { SkillCardFace } from "./SkillCards";

/**
 * One scroll scene, held in the middle of the window while the page scrolls:
 *
 * 1. The empty phone rises and the You screen's sections fly in from the
 *    sides, one after another, and settle into place.
 * 2. The screen scrolls on: past Joyalties comes the first skill card,
 *    Endurance, as part of the screen, and stops near the bottom of it, the
 *    way a real page ends.
 * 3. The card grows to the phones' width and moves to the middle, while the phone
 *    grows with it and fades: the camera moves into the card.
 * 4. The rest of the deck: each stretch of scroll brings the next card up
 *    over the last (SkillDeck).
 *
 * Scrolling back plays it all in reverse. Every piece of the screen is the
 * same picture (you-page.webp, 1179 × 4863) clipped to its section, so in
 * place they line up exactly. The scene sits on #121416, the screen's own
 * colour, so what little shows around a card has no edge.
 */
const W = 1179;
const FULL = 4863; // the whole page in the picture
const H = 2556; // what the phone shows of it
const HEADER = 300; // status bar and title, there from the start

/** Section edges in the picture's pixels, and where each flies in from:
 *  x and y in % of the phone, r in degrees. `label`: it starts with text
 *  above its card, which a round top corner would cut into. */
const PIECES = [
  { top: 300, bottom: 580, left: 66, right: 1113, x: -80, y: 6, r: -8, label: true },
  { top: 600, bottom: 1015, left: 70, right: 1109, x: 85, y: 10, r: 9, label: true },
  { top: 1031, bottom: 1333, left: 70, right: 580, x: -95, y: 14, r: -14 },
  { top: 1031, bottom: 1333, left: 599, right: 1109, x: 95, y: 14, r: 14 },
  { top: 1420, bottom: 2191, left: 70, right: 1109, x: -90, y: 18, r: -9, label: true },
  // Joyalties, whole: what falls below the screen shows once it scrolls.
  { top: 2207, bottom: 2961, left: 70, right: 1109, x: 0, y: 40, r: 5 },
];
/** Where the first skill card sits on the screen, under Joyalties. */
const CARD = { top: 3001, left: 70, width: 1039 };

/** The cards' own corners, 62px in the picture. */
const RX = `${(62 / W) * 100}%`;
const RY = `${(62 / FULL) * 100}%`;
const ROUND = `${RX} / ${RY}`;
const ROUND_BOTTOM = `0 0 ${RX} ${RX} / 0 0 ${RY} ${RY}`;
const ROUND_TOP = `${RX} ${RX} 0 0 / ${RY} ${RY} 0 0`;

/** A section's outline. Until the screen starts to scroll, nothing shows
 *  below the screen's bottom edge (`cut`). */
function outline(piece: (typeof PIECES)[number], cut: boolean) {
  const bottom = cut ? Math.min(piece.bottom, H) : piece.bottom;
  const round = piece.label ? ROUND_BOTTOM : bottom < piece.bottom ? ROUND_TOP : ROUND;
  return `inset(${(piece.top / FULL) * 100}% ${100 - (piece.right / W) * 100}% ${100 - (bottom / FULL) * 100}% ${(piece.left / W) * 100}% round ${round})`;
}

// The scene's stretches, as parts of the whole scroll (0 to 1).
const BUILT = 0.36; // sections all in
const SCROLL = [0.38, 0.56]; // the screen scrolls to the card
const ZOOM = [0.58, 0.68]; // into the card
const DEAL = [0.7, 1]; // the other five cards
// Within the build: when each section starts, and how long it takes.
const FIRST = 0.14;
const STEP = 0.12;
const SPAN = 0.22;

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const part = (p: number, [a, b]: number[]) => clamp((p - a) / (b - a));
/** Goes slightly past the end and comes back, like the other animations. */
const backOut = (t: number) => 1 + 2.3 * (t - 1) ** 3 + 1.3 * (t - 1) ** 2;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

const picture = {
  backgroundImage: "url(/projects/ios-app/you-page.webp)",
  backgroundSize: "100% auto",
} as const;

export default function YouScreenBuild({ label }: { label: string }) {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const phone = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const pieces = useRef<(HTMLDivElement | null)[]>([]);
  const copy = useRef<HTMLDivElement>(null);
  const deck = useRef<HTMLDivElement>(null);
  const fade = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);

  const draw = useCallback((p: number) => {
    if (!phone.current || !screen.current || !copy.current || !deck.current || !fade.current) return;
    const card = deck.current.querySelector("ul");
    if (!card) return;
    const f = phone.current.offsetWidth / W; // window px per picture px
    const cardW = card.offsetWidth;
    const cardH = (card.firstElementChild as HTMLElement).offsetHeight;
    const small = (CARD.width * f) / cardW; // the card's size on the phone
    // Its size in the deck: as wide as the phone, its 380px design scaled.
    const full = phone.current.offsetWidth / cardW;

    // 1: the build.
    const built = p / BUILT;
    PIECES.forEach((piece, i) => {
      const el = pieces.current[i];
      if (!el) return;
      const t = clamp((built - FIRST - i * STEP) / SPAN);
      const away = 1 - backOut(t);
      el.style.opacity = String(clamp(t * 3));
      el.style.clipPath = outline(piece, p < BUILT);
      el.style.transform = `translate(${away * piece.x}%, ${(away * piece.y * H) / FULL}%) rotate(${away * piece.r}deg) scale(${1 - away * 0.2})`;
    });

    // 2: the screen scrolls until the card's bottom is just above the
    // screen's, with the same gap the sections keep between them.
    const cardTall = (cardH * small) / f; // in picture px
    const far = Math.max(0, CARD.top + cardTall + 50 - H);
    // How far below the middle of the phone the card's centre ends up.
    const offset = (CARD.top + cardTall / 2 - far - H / 2) * f;
    const scrolled = easeInOut(part(p, SCROLL)) * far;
    screen.current.style.transform = `translateY(${-scrolled * f}px)`;
    // Inside the screen, under the title, once everything has landed.
    screen.current.style.clipPath =
      p >= BUILT
        ? `inset(${((HEADER + scrolled) / FULL) * 100}% 0 ${100 - ((H + scrolled) / FULL) * 100}% 0 round 0 0 32px 32px)`
        : "none";
    // The same size as the deck's cards, scaled down to the screen.
    copy.current.style.width = `${cardW}px`;
    copy.current.style.height = `${cardH}px`;
    copy.current.style.transform = `scale(${small})`;
    // What scrolls under the title fades out into it, as in the app.
    fade.current.style.opacity = String(clamp(scrolled / 120));

    // 3: into the card. The phone grows as much as the card does, and fades.
    const zoom = easeInOut(part(p, ZOOM));
    const rise = 1 - backOut(clamp(built / 0.18));
    const grow = 1 + zoom * (full / small - 1);
    // Grows around the card, and moves the card up to the middle.
    phone.current.style.transformOrigin = `50% ${((CARD.top + cardTall / 2 - far) / H) * 100}%`;
    phone.current.style.transform = `translateY(calc(${rise * 22}% - ${zoom * offset}px)) scale(${(1 - rise * 0.12) * grow})`;
    phone.current.style.opacity = String(1 - clamp((zoom - 0.15) / 0.6));
    const handed = p >= ZOOM[0];
    copy.current.style.visibility = handed ? "hidden" : "visible";
    deck.current.style.opacity = handed ? "1" : "0";
    deck.current.style.transform = `translateY(${(1 - zoom) * offset}px) scale(${small + zoom * (full - small)})`;

    // 4: the deck.
    setCurrent(
      p < DEAL[0] ? 0 : Math.min(SKILLS.length - 1, 1 + Math.floor(part(p, DEAL) * (SKILLS.length - 1))),
    );
  }, []);
  useScrollProgress(track, stage, draw);

  return (
    // The stage is taller than the last card: let what follows come up into
    // its empty lower part, so the gap under the deck is an ordinary one.
    <div
      ref={track}
      role="img"
      aria-label={label}
      className="mb-[calc(150px-var(--phone-h)/0.92/2)] h-[560vh]"
    >
      <div
        ref={stage}
        className="sticky flex h-[calc(var(--phone-h)/0.92)] items-center justify-center"
        style={{ top: "calc((100svh - var(--phone-h) / 0.92) / 2)" }}
      >
        <div
          ref={phone}
          className="relative h-[92%] rounded-[32px] bg-[#121416] shadow-[0_0_0_1px_rgba(255,255,255,0.1)]"
          style={{ aspectRatio: `${W} / ${H}` }}
        >
          {/* The screen's content: the whole page, moved up as it scrolls. */}
          <div
            ref={screen}
            className="absolute inset-x-0 top-0 will-change-transform"
            style={{ aspectRatio: `${W} / ${FULL}` }}
          >
            {PIECES.map((piece, i) => (
              <div
                key={i}
                ref={(el) => {
                  pieces.current[i] = el;
                }}
                className="absolute inset-0 will-change-transform"
                style={{
                  ...picture,
                  opacity: 0,
                  clipPath: outline(piece, true),
                  transformOrigin: `${((piece.left + piece.right) / 2 / W) * 100}% ${((piece.top + piece.bottom) / 2 / FULL) * 100}%`,
                }}
              />
            ))}
            {/* The first skill card, as part of the screen. */}
            <div
              ref={copy}
              className="skill-card absolute origin-top-left"
              // Moved by the scroll, so no spring of its own.
              style={{ transition: "none", left: `${(CARD.left / W) * 100}%`, top: `${(CARD.top / FULL) * 100}%` }}
            >
              <SkillCardFace skill={SKILLS[0]} />
            </div>
          </div>
          <div
            ref={fade}
            className="pointer-events-none absolute inset-x-0 opacity-0"
            style={{
              top: `${(HEADER / H) * 100}%`,
              height: "9%",
              background: "linear-gradient(#121416, rgba(18, 20, 22, 0))",
            }}
          />
          {/* The status bar and the title stay put on top. */}
          <div
            className="absolute inset-0 rounded-[32px]"
            style={{ ...picture, clipPath: `inset(0 0 ${100 - (HEADER / H) * 100}% 0 round 32px 32px 0 0)` }}
          />
        </div>
        <SkillDeck ref={deck} current={current} />
      </div>
    </div>
  );
}

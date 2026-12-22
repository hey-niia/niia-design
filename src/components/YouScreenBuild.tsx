import { useCallback, useRef, useState } from "react";
import { SKILLS } from "../data/skills";
import { useScrollProgress } from "../lib/useScrollProgress";
import MenuScene from "./MenuScene";
import SceneCaption from "./SceneCaption";
import SkillDeck, { CASCADE_GAP, SkillCardFace } from "./SkillCards";

/**
 * One scroll scene, held in the middle of the window while the page scrolls:
 *
 * With `menu`, the app's menu comes first (MenuScene): You is tapped, the
 * screen slides in with only its title and the Level 3 card, and the card
 * grows out of it as the phone fades away. Then, or right away without it:
 *
 * 0. It opens on the Level 3 card alone, larger than the phone, its bar
 *    filling from 0 to 67%; then it shrinks into its place on the screen and
 *    the phone fades in around it.
 * 1. The You screen's other sections appear in place,
 *    one after another: each rises a little from below as it fades in, and
 *    settles on a soft spring (after mi.nds.et's Tomo screens).
 * 2. The screen scrolls on: past Molecular Balance comes the first skill card,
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

/** Section edges in the picture's pixels. (x, y and r, where each once
 *  flew in from, are no longer used: they now appear in place.) `label`: it
 *  starts with text above its card, which a round top corner would cut into. */
const PIECES = [
  { top: 300, bottom: 580, left: 66, right: 1113, x: -80, y: 6, r: -8, label: true },
  // "Your progress": just the label; its card opens the scene (LEVEL_CARD).
  { top: 600, bottom: 686, left: 70, right: 1109, x: 85, y: 10, r: 9, label: true },
  { top: 1031, bottom: 1333, left: 70, right: 580, x: -95, y: 14, r: -14 },
  { top: 1031, bottom: 1333, left: 599, right: 1109, x: 95, y: 14, r: 14 },
  { top: 1420, bottom: 2191, left: 70, right: 1109, x: -90, y: 18, r: -9, label: true },
];
/** The Level 3 card, and its bar of 37 pills (the 33rd is the bright one
 *  at 67%), in the picture's pixels; the 67% label's box. */
const LEVEL_CARD = { top: 688, bottom: 1016, left: 70, right: 1109 };
const BAR = { left: 134, pitch: 21, width: 15, top: 898, height: 34, count: 37, front: 32 };
const LABEL = { left: 950, right: 1045, top: 894, bottom: 938 };
const CARD_MID = (LEVEL_CARD.top + LEVEL_CARD.bottom) / 2;
const BIG = 1.3; // how much larger than in place it opens
/** The pills' colours in the picture: teal, lightening towards the front. */
const TEAL = [13, 129, 118];
const LIGHT = [169, 178, 180];
const GREY = "rgb(94, 98, 99)";
const pct = (n: number, of: number) => `${(n / of) * 100}%`;
/** Where the first skill card sits on the screen: under Molecular Balance,
 *  where Joyalties was (left out), with the gap the card had under it. */
const CARD = { top: 2191 + 40, left: 70, width: 1039 };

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
// No stretch of scroll where nothing moves: the screen starts to scroll as
// soon as the last section is in (its spring's tail runs under that).
const FILL = [0.02, 0.12]; // the level card's bar fills
const SHRINK = [0.12, 0.21]; // the card shrinks into place
const FRAME = [0.13, 0.21]; // the phone fades in around it
const BUILD = 0.19; // the other sections start
const BUILT = 0.38; // sections all settled
// Without Joyalties the screen only has ~150px to go: a short stretch, or
// the scroll feels stuck.
const SCROLL = [0.33, 0.39]; // the screen scrolls to the card
const ZOOM = [0.4, 0.5]; // into the card
const DEAL = [0.51, 0.86]; // the other five cards, into a cascade
const GATHER = [0.88, 1]; // the cascade draws together into a pile
// Within the build: when each section starts, and how long it takes.
const FIRST = 0.04;
const STEP = 0.132; // five sections, then the skill card, settling as the build ends
const SPAN = 0.3;

// With the menu first, as parts of that longer scroll.
const MENU_PACE = 0.576; // the menu takes as long as in Memories and Team
const LIFT = [0.237, 0.285]; // the card grows out of the screen
const START = [LIFT[1], 1]; // everything above

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const part = (p: number, [a, b]: number[]) => clamp((p - a) / (b - a));
/** mi.nds.et's spring: quick off, long settle, no overshoot (their
 *  --ease-spring, sampled every 5%). */
const SPRING = [0, 0.073, 0.22, 0.38, 0.525, 0.645, 0.74, 0.812, 0.866, 0.905, 0.934, 0.954, 0.968, 0.978, 0.985, 0.99, 0.993, 0.995, 0.997, 0.998, 1];
const spring = (t: number) => {
  const x = clamp(t) * (SPRING.length - 1);
  const i = Math.min(SPRING.length - 2, Math.floor(x));
  return SPRING[i] + (SPRING[i + 1] - SPRING[i]) * (x - i);
};
const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

const picture = {
  backgroundImage: "url(/projects/ios-app/you-page.webp)",
  backgroundSize: "100% auto",
} as const;

export default function YouScreenBuild({ label, menu = false }: { label: string; menu?: boolean }) {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const phone = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const pieces = useRef<(HTMLDivElement | null)[]>([]);
  const copy = useRef<HTMLDivElement>(null);
  const deck = useRef<HTMLDivElement>(null);
  const fade = useRef<HTMLDivElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const pills = useRef<(HTMLDivElement | null)[]>([]);
  const count = useRef<HTMLSpanElement>(null);
  const header = useRef<HTMLDivElement>(null);
  const [dealt, setDealt] = useState(0);
  const [gathered, setGathered] = useState(0);
  // The caption: the You screen, then (from the zoom into the card) the deck.
  // 0 on the screen, 1 zooming into the card, 2 on the deck.
  const [onDeck, setOnDeck] = useState(0);
  // …and only once the level card is in place and the phone has come in.
  const [framed, setFramed] = useState(false);

  // How far the card is out of the screen the menu opened; without it, all the way.
  const lifted = useRef(1);
  const [loose, setLoose] = useState(false);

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

    // 0: the level card, alone and larger, its bar filling; then into place.
    if (intro.current && bar.current && count.current && header.current) {
      const f = easeInOut(part(p, FILL));
      const front = f * BAR.front;
      const lit = Math.round(front);
      pills.current.forEach((el, k) => {
        if (!el) return;
        const on = f > 0 && k <= lit;
        const t = lit ? clamp((k / lit - 0.45) / 0.55) : 0;
        el.style.background = !on
          ? GREY
          : k === lit
            ? "#f4f8f8"
            : `rgb(${TEAL.map((c, j) => Math.round(c + (LIGHT[j] - c) * t)).join(",")})`;
        el.style.boxShadow = on && k === lit ? "0 0 0.6cqw 0.15cqw rgba(255,255,255,0.75)" : "none";
      });
      count.current.textContent = `${Math.round(f * 67)}%`;
      // Done filling: the picture's own bar takes over.
      bar.current.style.opacity = f < 1 ? "1" : "0";
      const z = Math.max(1 - easeInOut(lifted.current), easeInOut(part(p, SHRINK)));
      intro.current.style.transform = `translateY(${((H / 2 - CARD_MID) * (1 - z) / FULL) * 100}%) scale(${1 + (BIG - 1) * (1 - z)})`;
      const framing = part(p, FRAME);
      const a = Math.max(1 - lifted.current, framing);
      phone.current.style.backgroundColor = `rgba(18, 20, 22, ${a})`;
      phone.current.style.boxShadow = `0 0 0 1px rgba(255, 255, 255, ${0.1 * framing})`; // until it lifts, MenuScene draws the edge
      header.current.style.opacity = String(a);
      setFramed(framing >= 1);
    }

    // 1: the build.
    const built = (p - BUILD) / (BUILT - BUILD);
    PIECES.forEach((piece, i) => {
      const el = pieces.current[i];
      if (!el) return;
      const t = clamp((built - FIRST - i * STEP) / SPAN);
      // Up from 5% of the screen's height below, on the spring; the fade is
      // over in the first third (their 0.25s against the move's 0.7s).
      const away = 1 - spring(t);
      el.style.opacity = String(1 - (1 - clamp(t / 0.36)) ** 3);
      el.style.clipPath = outline(piece, p < SCROLL[0]);
      el.style.transform = `translateY(${(away * 5 * H) / FULL}%)`;
    });

    // 2: the screen scrolls until the card's bottom is just above the
    // screen's, with the same gap the sections keep between them.
    const cardTall = (cardH * small) / f; // in picture px
    const far = Math.max(0, CARD.top + cardTall + 50 - H);
    // How far below the middle of the phone the card's centre ends up.
    const offset = (CARD.top + cardTall / 2 - far - H / 2) * f;
    // Sine, not cubic: it gets going sooner, so no scroll feels dead.
    const scrolled = ((1 - Math.cos(Math.PI * part(p, SCROLL))) / 2) * far;
    screen.current.style.transform = `translateY(${-scrolled * f}px)`;
    // Inside the screen, under the title, once everything has landed.
    screen.current.style.clipPath =
      p >= SCROLL[0]
        ? `inset(${((HEADER + scrolled) / FULL) * 100}% 0 ${100 - ((H + scrolled) / FULL) * 100}% 0 round 0 0 32px 32px)`
        : "none";
    // The same size as the deck's cards, scaled down to the screen.
    copy.current.style.width = `${cardW}px`;
    copy.current.style.height = `${cardH}px`;
    // It comes in last, like a section (now that Joyalties is gone it's on the screen).
    const tc = clamp((built - FIRST - PIECES.length * STEP) / SPAN);
    copy.current.style.opacity = String(1 - (1 - clamp(tc / 0.36)) ** 3);
    copy.current.style.transform = `translateY(${(1 - spring(tc)) * 0.05 * H * f}px) scale(${small})`;
    // What scrolls under the title fades out into it, as in the app.
    fade.current.style.opacity = String(clamp(scrolled / 120));

    // 3: into the card. The phone grows as much as the card does, and fades.
    const zoom = easeInOut(part(p, ZOOM));
    // The phone stays put (its caption sits right over it).
    const grow = 1 + zoom * (full / small - 1);
    // Grows around the card, and moves the card up to the middle.
    phone.current.style.transformOrigin = `50% ${((CARD.top + cardTall / 2 - far) / H) * 100}%`;
    phone.current.style.transform = `translateY(${-zoom * offset}px) scale(${grow})`;
    phone.current.style.opacity = String(1 - clamp((zoom - 0.15) / 0.6));
    const handed = p >= ZOOM[0];
    setOnDeck(p < ZOOM[0] ? 0 : p < ZOOM[1] ? 1 : 2);
    copy.current.style.visibility = handed ? "hidden" : "visible";
    deck.current.style.opacity = handed ? "1" : "0";
    deck.current.style.transform = `translateY(${(1 - zoom) * offset}px) scale(${small + zoom * (full - small)})`;

    // 4: the cascade.
    // Cards 2-6 rise one after another with the scroll, the last settling
    // right as the scene lets go, so no stretch of scroll is left empty.
    setDealt(Math.round(part(p, DEAL) * (SKILLS.length - 1) * 1000) / 1000);
    setGathered(Math.round(easeInOut(part(p, GATHER)) * 1000) / 1000);
  }, []);
  useScrollProgress(track, stage, draw); // nothing to follow with the menu: MenuScene does

  const drawAfterMenu = useCallback((p: number) => {
    lifted.current = part(p, LIFT);
    setLoose(p > LIFT[0]);
    draw(part(p, START));
  }, [draw]);

  const scene = (
    <>
      <SceneCaption text="User stats" show={framed && onDeck === 0} />
      {/* Over the deck: its cards are about 0.81 as tall as they're wide. */}
      <SceneCaption
        text="Iconography"
        show={onDeck === 2}
        // Over the cascade's top card, moving up as it grows.
        top={`calc(50% - var(--phone-w) * ${0.405 + (dealt / 2) * (CASCADE_GAP / 380) * (1 - gathered)} - ${42 + 30 * gathered}px)`}
      />
      <div
        ref={phone}
        className="relative h-[var(--phone-h)] shrink-0 rounded-[32px] bg-[#121416] shadow-[0_0_0_1px_rgba(255,255,255,0.1)]"
        style={{ aspectRatio: `${W} / ${H}` }}
      >
        {/* The screen's content: the whole page, moved up as it scrolls. */}
        <div
          ref={screen}
          className="absolute inset-x-0 top-0 will-change-transform"
          style={{ aspectRatio: `${W} / ${FULL}`, containerType: "inline-size" }}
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
          {/* The level card that opens the scene, with its bar drawn while it fills. */}
          <div
            ref={intro}
            className="absolute inset-0 will-change-transform"
            style={{ transformOrigin: `50% ${pct(CARD_MID, FULL)}` }}
          >
            <div
              className="absolute inset-0"
              style={{
                ...picture,
                clipPath: `inset(${pct(LEVEL_CARD.top, FULL)} ${pct(W - LEVEL_CARD.right, W)} ${pct(FULL - LEVEL_CARD.bottom, FULL)} ${pct(LEVEL_CARD.left, W)} round ${ROUND})`,
              }}
            />
            <div ref={bar} className="absolute inset-0">
              {/* The card's own colour over the picture's bar and label. */}
              <div
                className="absolute bg-[#1b1f22]"
                style={{ left: pct(BAR.left - 8, W), width: pct(BAR.pitch * BAR.count + 10, W), top: pct(BAR.top - 16, FULL), height: pct(BAR.height + 32, FULL) }}
              />
              {Array.from({ length: BAR.count }, (_, k) => (
                <div
                  key={k}
                  ref={(el) => {
                    pills.current[k] = el;
                  }}
                  className="absolute rounded-full"
                  style={{
                    left: pct(BAR.left + k * BAR.pitch, W),
                    width: pct(BAR.width, W),
                    top: pct(BAR.top, FULL),
                    height: pct(BAR.height, FULL),
                    background: GREY,
                  }}
                />
              ))}
              <div
                className="absolute flex items-center justify-end bg-[#1b1f22] text-[#f2f2f2]"
                style={{
                  left: pct(LABEL.left, W),
                  width: pct(LABEL.right - LABEL.left, W),
                  top: pct(LABEL.top, FULL),
                  height: pct(LABEL.bottom - LABEL.top, FULL),
                  paddingRight: pct(LABEL.right - 1027, W),
                  fontFamily: "Geist, sans-serif",
                  fontSize: `${(36 / W) * 100}cqw`,
                  lineHeight: 1,
                  WebkitFontSmoothing: "antialiased",
                }}
              >
                <span ref={count}>0%</span>
              </div>
            </div>
          </div>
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
          ref={header}
          className="absolute inset-0 rounded-[32px]"
          style={{ ...picture, clipPath: `inset(0 0 ${100 - (HEADER / H) * 100}% 0 round 32px 32px 0 0)` }}
        />
      </div>
      <SkillDeck ref={deck} at={dealt} gather={gathered} />
    </>
  );

  if (menu)
    return (
      <MenuScene
        label={label}
        from="Team"
        to="You"
        caption="User stats"
        pace={MENU_PACE}
        onProgress={drawAfterMenu}
        bare={loose}
        loose={loose}
        // Pulled up like Team; the gap under the deck as below.
        className="mt-[calc(230px-var(--phone-h)/1.8)] mb-[calc(150px-var(--phone-h)/1.8)] h-[887vh] md:h-[687vh]"
      >
        {() => <div className="absolute inset-0 flex items-center justify-center">{scene}</div>}
      </MenuScene>
    );

  return (
    // The stage is taller than the last card: let what follows come up into
    // its empty lower part, so the gap under the deck is an ordinary one.
    <div
      ref={track}
      role="img"
      aria-label={label}
      // Room above, after the memory flow; tall, for the extra opening.
      className="mt-[60px] md:mt-[220px] mb-[calc(150px-var(--phone-h)/0.92/2)] h-[660vh] md:h-[520vh]"
    >
      <div
        ref={stage}
        className="sticky flex h-[calc(var(--phone-h)/0.92)] items-center justify-center"
        style={{ top: "calc((100svh - var(--phone-h) / 0.92) / 2)" }}
      >
        {scene}
      </div>
    </div>
  );
}

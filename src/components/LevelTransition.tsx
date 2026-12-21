import { useEffect, useRef, useState } from "react";
import { NTS } from "../data/neurotransmitters";

/**
 * The Neuroscience App case study's progress animation: in the coach chat,
 * the "You are making huge progress!" card is tapped and opens into the
 * Levels screen, the way iOS zooms a tapped card into the screen it opens.
 * After a while the screen closes back into the card, and it starts again.
 *
 * The chat is flow/coach-base.webp (786 × 1704) with the coach's message
 * drawn over it and the card cut from ds-chat-cards.webp
 * (level-flow/progress-card.webp). The Levels screen is final-level.webp,
 * which has the same proportions. Positions are in cqw (1cqw = 1% of the
 * phone's width), so the phone scales as one.
 */
const CARD = { left: 6, top: 103, width: 49.5, height: 49.5 * (273 / 389), radius: 4.4 };
const PHONE_H = 100 * (1704 / 786); // the phone's height in cqw
/** The Levels screen, shrunk into the card: how much, and how much of it shows. */
const SMALL = CARD.width / 100;
const SHOWN = CARD.height / SMALL; // in the screen's own cqw

type Phase = "chat" | "tap" | "open" | "hold" | "close";
const ORDER: Phase[] = ["chat", "tap", "open", "hold", "close"];
const HOLD: Record<Phase, number> = { chat: 2000, tap: 450, open: 800, hold: 2800, close: 900 };
/** iOS's own zoom curve: quick off the mark, long soft landing. */
const ZOOM = "cubic-bezier(0.32, 0.72, 0, 1)";

export default function LevelTransition({ label }: { label: string }) {
  const [phase, setPhase] = useState<Phase>("chat");
  const [running, setRunning] = useState(false);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => setRunning(e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!running) return;
    const t = window.setTimeout(
      () => setPhase(ORDER[(ORDER.indexOf(phase) + 1) % ORDER.length]),
      HOLD[phase],
    );
    return () => window.clearTimeout(t);
  }, [running, phase]);

  const open = phase === "open" || phase === "hold";

  return (
    <div
      ref={stage}
      role="img"
      aria-label={label}
      className="relative flex h-[480px] w-full items-center justify-center sm:h-[640px]"
    >
      <div
        className="relative h-[90%] overflow-hidden rounded-[28px] shadow-[0_0_0_1px_rgba(255,255,255,0.08)]"
        style={{ aspectRatio: "786 / 1704", containerType: "inline-size" }}
      >
        <img src="/projects/ios-app/flow/coach-base.webp" alt="" className="absolute inset-0 size-full" />

        {/* The header's bars, as on the final Coaching screen (MemoryFlow),
            over the older row of dots in coach-base. */}
        <div className="absolute inset-x-0 bg-[#121416]" style={{ top: "24cqw", height: "15cqw" }}>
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
          className="absolute text-[#e4e6e8]"
          style={{
            left: "6cqw",
            right: "7cqw",
            top: "72cqw",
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

        {/* The card, pressed when tapped. */}
        <img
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
            transition: `transform 220ms ease, opacity ${open ? 250 : 200}ms ease ${phase === "close" ? 650 : 0}ms`,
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
            backgroundImage: "url(/projects/ios-app/final-level.webp)",
            backgroundSize: "100% auto",
            transform: open
              ? "none"
              : `translate(${CARD.left}cqw, ${CARD.top}cqw) scale(${SMALL})`,
            clipPath: open
              ? "inset(0 0 0 0 round 28px)"
              : `inset(0 0 ${PHONE_H - SHOWN}cqw 0 round ${CARD.radius / SMALL}cqw)`,
            opacity: open ? 1 : 0,
            transition: open
              ? `transform 800ms ${ZOOM}, clip-path 800ms ${ZOOM}, opacity 220ms ease`
              : phase === "close"
                ? `transform 800ms ${ZOOM}, clip-path 800ms ${ZOOM}, opacity 250ms ease 600ms`
                : "none",
          }}
        />
      </div>
    </div>
  );
}

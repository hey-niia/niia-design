import { useEffect, useRef, useState } from "react";
import type { AfterBuildSpec } from "../data/afterBuilds";

/** Overshoots a little and settles, like the case study's other animations. */
const SPRING = "cubic-bezier(0.34, 1.4, 0.64, 1)";

/**
 * An "after" screenshot that builds itself each time it comes into view: its
 * parts start off to the sides and fly into place one after another. Every
 * part is the same picture clipped to its own outline, so in place they line
 * up exactly; until a part lands, its spot is covered in the screen's own
 * background colour.
 *
 * The plain <img> comes first so BeforeAfter can read the picture's shape.
 */
export default function AfterBuild({
  src,
  alt,
  spec,
  shown,
  onLoad,
  onClick,
}: {
  src: string;
  alt: string;
  spec: AfterBuildSpec;
  /** Whether the switch is on this state. */
  shown: boolean;
  onLoad?: () => void;
  onClick?: () => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [built, setBuilt] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Plays whenever it is shown and on screen; back to the start otherwise, so
  // it plays again next time.
  const play = shown && inView;
  useEffect(() => {
    if (!play) {
      setBuilt(false);
      return;
    }
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => setBuilt(true)));
    return () => cancelAnimationFrame(raf);
  }, [play]);

  const { width: W, height: H } = spec;
  const pct = (n: number, of: number) => `${(n / of) * 100}%`;
  // Moves are in % of the phone's screen (its width, and 19.5:9 of height).
  const screenH = (2556 / 1179) * 100;

  return (
    <div ref={box} className="relative" style={{ containerType: "inline-size" }} onClick={onClick}>
      <img src={src} alt={alt} onLoad={onLoad} className="block w-full" />
      {spec.pieces.map((p, i) => (
        <div
          key={`c${i}`}
          className="absolute"
          style={{
            left: pct(p.left, W),
            width: pct(p.right - p.left, W),
            top: pct(p.top, H),
            height: pct(p.bottom - p.top, H),
            background: spec.bg,
          }}
        />
      ))}
      {spec.pieces.map((p, i) => {
        const cx = ((p.left + p.right) / 2 / W) * 100;
        const cy = ((p.top + p.bottom) / 2 / H) * 100;
        return (
          <div
            key={i}
            aria-hidden
            className="absolute inset-0"
            style={{
              backgroundImage: `url(${src})`,
              backgroundSize: "100% auto",
              clipPath: `inset(${pct(p.top, H)} ${pct(W - p.right, W)} ${pct(H - p.bottom, H)} ${pct(p.left, W)} round 1.5cqw)`,
              transformOrigin: `${cx}% ${cy}%`,
              transform: built
                ? "none"
                : `translate(${p.x}cqw, ${(p.y * screenH) / 100}cqw) rotate(${p.r}deg)`,
              opacity: built ? 1 : 0,
              transition: built
                ? `transform 800ms ${SPRING} ${p.delay}ms, opacity 300ms ease ${p.delay}ms`
                : "none",
            }}
          />
        );
      })}
    </div>
  );
}

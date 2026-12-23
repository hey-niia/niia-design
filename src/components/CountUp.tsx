import { useEffect, useRef } from "react";

const MS = 1400;

/**
 * A figure that counts up from zero the first time it's on screen ("81",
 * "60.9%"). What isn't digits stays as written, and so do the decimals. The
 * final figure is what's in the page, so it's there without the animation and
 * for a screen reader; it also keeps the width, so nothing around it moves.
 */
export default function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const number = value.match(/\d+(?:\.(\d+))?/);
    if (!el || !number || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const end = parseFloat(number[0]);
    const decimals = number[1]?.length ?? 0;
    const show = (n: number) => {
      el.textContent = value.replace(number[0], n.toFixed(decimals));
    };

    let frame = 0;
    show(0);
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, Math.max(0, (now - start) / MS));
          show(end * (1 - (1 - t) ** 3));
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      // Well into the window, not at its edge, so it's seen from the start.
      { rootMargin: "0px 0px -20% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      el.textContent = value;
    };
  }, [value]);

  return (
    <span className="relative inline-block">
      <span className="opacity-0">{value}</span>
      <span ref={ref} aria-hidden className="absolute inset-y-0 right-0 whitespace-nowrap">
        {value}
      </span>
    </span>
  );
}

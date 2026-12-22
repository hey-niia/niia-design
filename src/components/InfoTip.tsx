import { useEffect, useId, useRef, useState } from "react";

/**
 * A small "i" with a note under it: on hover with a mouse, on tap or Enter
 * otherwise (a tap elsewhere, or Escape, closes it). The note hangs from the
 * nearest positioned parent and is never wider than it, so give the row it
 * sits in `relative`.
 */
export default function InfoTip({ text, label }: { text: string; label: string }) {
  const [hover, setHover] = useState(false);
  const [pinned, setPinned] = useState(false);
  const root = useRef<HTMLSpanElement>(null);
  const id = useId();
  const open = hover || pinned;

  useEffect(() => {
    if (!open) return;
    const close = () => {
      setHover(false);
      setPinned(false);
    };
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <span
      ref={root}
      className="inline-flex"
      // A tap also fires enter: only a real mouse hovers.
      onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHover(false)}
    >
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-describedby={open ? id : undefined}
        onClick={() => setPinned((v) => !v)}
        // The padding makes it easier to hit than it looks.
        className="-m-2 cursor-pointer rounded-full p-2 text-neutral-400 transition-colors hover:text-neutral-600 focus-visible:ring-2 focus-visible:ring-neutral-400 focus-visible:outline-none"
      >
        <svg viewBox="0 0 16 16" className="block size-[15px]" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" aria-hidden>
          <circle cx="8" cy="8" r="6.6" />
          <path d="M8 7.4v3.5" />
          <circle cx="8" cy="5" r=".85" fill="currentColor" stroke="none" />
        </svg>
      </button>
      <span
        id={id}
        role="tooltip"
        className={`absolute top-full left-0 z-30 mt-2 w-64 max-w-full rounded-xl border border-black/10 bg-white p-4 text-sm font-normal text-black/60 shadow-[0_8px_30px_rgba(0,0,0,0.12)] transition-[opacity,visibility] duration-150 ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        {text}
      </span>
    </span>
  );
}

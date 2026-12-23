import { useEffect, useRef } from "react";
import { markGround, onScrollFrame } from "../lib/ground";

/** Where CSS holds it: its sticky `top`. */
const pin = (el: HTMLElement) => parseFloat(getComputedStyle(el).top) || 0;

/**
 * Results / Process. Once you scroll past it, it stays under the header,
 * level with the back button, and goes to glass over anything dark. Where the
 * column starts at the window's edge it steps aside for that button. Put it
 * right in the page's column, or it has nothing to stay in.
 */
export default function ViewSwitch({
  process,
  onChange,
}: {
  process: boolean;
  onChange: (process: boolean) => void;
}) {
  /** Its place in the page, which it leaves behind when it sticks. */
  const place = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const seg = useRef<HTMLDivElement>(null);

  useEffect(
    () =>
      onScrollFrame(() => {
        if (!place.current || !bar.current || !seg.current) return;
        // A bit before it sticks: by then it's already level with the button.
        bar.current.dataset.aside = String(place.current.getBoundingClientRect().bottom < pin(bar.current) + 44);
        markGround([seg.current]);
      }),
    [],
  );

  const pick = (on: boolean) => {
    if (on === process) return;
    onChange(on);
    // From further down, the other view starts from its beginning.
    if (!place.current || !bar.current) return;
    const past = pin(bar.current) - place.current.getBoundingClientRect().bottom;
    if (past > 0) window.scrollTo({ top: window.scrollY - past });
  };

  return (
    <>
      <div ref={place} id="view" className="h-8 scroll-mt-0" />
      <div
        ref={bar}
        className="sticky top-[calc(var(--header-h)+14px)] z-20 w-fit transition-transform duration-300 ease-out max-[1020px]:data-[aside=true]:translate-x-11"
      >
        <div
          ref={seg}
          role="group"
          aria-label="How much to show"
          className="seg font-geist-mono text-[12px] tracking-wide uppercase"
        >
          {([
            ["Results", false],
            ["Process", true],
          ] as const).map(([label, on]) => (
            <button key={label} type="button" aria-pressed={process === on} onClick={() => pick(on)} className="uppercase">
              {label}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

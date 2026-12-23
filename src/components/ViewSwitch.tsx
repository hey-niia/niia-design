import { useEffect, useRef } from "react";
import { onScrollFrame } from "../lib/scrollFrame";
import { SCENE_NAME_SLOT } from "./SceneCaption";

/** Where CSS holds it: its sticky `top`. */
const pin = (el: HTMLElement) => parseFloat(getComputedStyle(el).top) || 0;

/** How far from its place under the header it starts to make way, and by when
 *  it has, in px: the button is 44px down the bar's place. */
const ASIDE = { from: 110, to: 46 };

/**
 * Results / Process, on a bar of the page's own white. Once you scroll past
 * it, the bar stays under the header as part of it, over the scenes too, with
 * the back button (BackArrow) at its left end and the name of the screen on
 * show on it (SceneCaption). On a wide window the switch is beside that
 * button's place from the start, so it never moves sideways. On a narrower one
 * it's in line with the column, and makes way for the button to its right as
 * it comes up to it. Put it right in the page's column, or it has nothing to
 * stay in. Its height is in --stage-top (index.css).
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

  useEffect(
    () =>
      onScrollFrame(() => {
        if (!place.current || !bar.current) return;
        const left = place.current.getBoundingClientRect().bottom - pin(bar.current);
        const t = Math.min(1, Math.max(0, (ASIDE.from - left) / (ASIDE.from - ASIDE.to)));
        // With the scroll, so however fast it goes the two never meet.
        bar.current.style.setProperty("--aside", (t * t * (3 - 2 * t)).toFixed(3));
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
      {/* Scrolled to, it lands with the bar right under the header. */}
      <div ref={place} id="view" className="h-[22px] scroll-mt-[-22px]" />
      <div
        ref={bar}
        id="view-bar"
        className="sticky top-[var(--header-h)] z-20 ml-[calc(50%-50vw)] flex h-[52px] w-screen items-center bg-[var(--site-bg)] shadow-[0_-4px_0_var(--site-bg)] pl-[60px] [--column:min(60px,50vw-min(50vw-16px,448px))]"
      >
        <div
          role="group"
          aria-label="How much to show"
          className="seg font-geist-mono text-[12px] tracking-wide uppercase max-[1199px]:translate-x-[calc((1-var(--aside,0))*(var(--column)-60px))]"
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
        {/* The screen's name: in the middle of the window, at the right where
            the switch is in the way, or on a wide one under the switch. */}
        <div
          id={SCENE_NAME_SLOT}
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-4 left-[232px] grid items-center text-right font-geist-mono text-[12px] leading-[15px] tracking-wide text-gray-500 uppercase sm:max-[1199px]:inset-x-0 sm:max-[1199px]:text-center min-[1200px]:top-full min-[1200px]:right-auto min-[1200px]:bottom-auto min-[1200px]:left-[60px] min-[1200px]:mt-5 min-[1200px]:items-start min-[1200px]:justify-items-start min-[1200px]:text-left"
        />
      </div>
    </>
  );
}

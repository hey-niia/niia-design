import { useEffect, useRef } from "react";
import { onScrollFrame } from "../lib/scrollFrame";
import { SCENE_NAME_SLOT } from "./SceneCaption";

/** Where CSS holds it: its sticky `top`. */
const pin = (el: HTMLElement) => parseFloat(getComputedStyle(el).top) || 0;

/**
 * Results / Process, on a bar of the page's own white. Once you scroll past
 * it, the bar stays under the header as part of it, over the scenes too: the
 * switch moves to its left end, beside the back button (BackArrow), and the
 * name of the screen on show is on it too (SceneCaption). Put it right in
 * the page's column, or it has nothing to stay in. Its height is in
 * --stage-top (index.css).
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
        // A bit before it sticks: by then it's already level with the button.
        bar.current.dataset.aside = String(place.current.getBoundingClientRect().bottom < pin(bar.current) + 44);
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
        className="group sticky top-[var(--header-h)] z-20 ml-[calc(50%-50vw)] flex h-[52px] w-screen items-center bg-[var(--site-bg)] shadow-[0_-4px_0_var(--site-bg)] pl-[calc(50vw-min(50vw-16px,448px))]"
      >
        <div
          role="group"
          aria-label="How much to show"
          className="seg font-geist-mono text-[12px] tracking-wide uppercase transition-transform duration-300 ease-out group-data-[aside=true]:translate-x-[calc(60px-50vw+min(50vw-16px,448px))]"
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

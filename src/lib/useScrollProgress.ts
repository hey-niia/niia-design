import { useEffect, type RefObject } from "react";

/**
 * How far the page has scrolled through a pinned scene. `track` is the tall
 * wrapper; `stage` is its sticky child, held in the middle of the window,
 * under the header, while the rest of the track goes by. Counting starts a bit early (`lead`,
 * in window heights), while the stage is still arriving.
 *
 * `onProgress` gets 0 to 1 over the pinned stretch.
 */
// The window's height without the browser's bars (100svh). On phones the
// address bar shrinks and grows as you scroll, and window.innerHeight with it,
// which made the scenes jump: measure once, and again only when the width
// changes (turning the phone).
let viewH = 0;
let viewW = 0;
function viewHeight() {
  if (!viewH || window.innerWidth !== viewW) {
    const probe = document.createElement("div");
    probe.style.cssText = "position:fixed;top:0;height:100svh;visibility:hidden;pointer-events:none";
    document.body.appendChild(probe);
    viewH = probe.offsetHeight || window.innerHeight;
    probe.remove();
    viewW = window.innerWidth;
  }
  return viewH;
}

export function useScrollProgress(
  track: RefObject<HTMLElement | null>,
  stage: RefObject<HTMLElement | null>,
  onProgress: (p: number) => void,
  lead = 0.35,
) {
  useEffect(() => {
    const update = () => {
      if (!track.current || !stage.current) return;
      const vh = viewHeight();
      // Where CSS pins it (its sticky `top`: the middle of the window, under
      // the header). A stage taller than that is pinned at the top.
      const pinTop = Math.max(0, parseFloat(getComputedStyle(stage.current).top) || 0);
      const early = lead * vh;
      const room = track.current.offsetHeight - stage.current.offsetHeight + early;
      const gone = pinTop + early - track.current.getBoundingClientRect().top;
      onProgress(Math.min(1, Math.max(0, gone / room)));
    };
    // One update per frame, read and written together, so the scene keeps up
    // with the finger instead of queueing work on every scroll event.
    let frame = 0;
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(() => {
        frame = 0;
        update();
      });
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [track, stage, onProgress, lead]);
}

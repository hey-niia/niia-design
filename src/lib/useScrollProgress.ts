import { useEffect, type RefObject } from "react";

/**
 * How far the page has scrolled through a pinned scene. `track` is the tall
 * wrapper; `stage` is its sticky child, held in the middle of the window
 * while the rest of the track goes by. Counting starts a bit early (`lead`,
 * in window heights), while the stage is still arriving.
 *
 * `onProgress` gets 0 to 1 over the pinned stretch.
 */
export function useScrollProgress(
  track: RefObject<HTMLElement | null>,
  stage: RefObject<HTMLElement | null>,
  onProgress: (p: number) => void,
  lead = 0.35,
) {
  useEffect(() => {
    const update = () => {
      if (!track.current || !stage.current) return;
      const pinTop = (window.innerHeight - stage.current.offsetHeight) / 2;
      const early = lead * window.innerHeight;
      const room = track.current.offsetHeight - stage.current.offsetHeight + early;
      const gone = pinTop + early - track.current.getBoundingClientRect().top;
      onProgress(Math.min(1, Math.max(0, gone / room)));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [track, stage, onProgress, lead]);
}

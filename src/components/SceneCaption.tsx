import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { onScrollFrame } from "../lib/scrollFrame";

/** Where the names go: a slot on the bar under the header (ViewSwitch). */
export const SCENE_NAME_SLOT = "scene-name";
/** From here up the name is under the bar: `min-[1200px]` in the classes. */
const WIDE = 1200;
/** How far under the bar a section has come when its name goes up, in px: by
 *  then a screen right above it is gone, and its name with it. */
const ARRIVED = 140;

/**
 * The name of the screen on show ("Primary action"): on the bar under the
 * header, in its middle, or on a wide window quiet grey text on the dark
 * under the Results / Process switch (ViewSwitch places it). Put it inside a
 * scroll scene's pinned stage, or right before an ordinary picture: the name
 * is up all the while that's on screen, from when it reaches the middle of the
 * window until it has gone under the bar. `show` holds it back, so two names
 * can take turns in one scene. Beside a picture or text as wide as the
 * column (`beside`) it breaks into lines rather than run over it.
 *
 * Inside a section's heading (`section`) it names the section instead: up from
 * when the heading comes near the bar until the next one does, or the dark half
 * of the page ends.
 */
export default function SceneCaption({
  text,
  show = true,
  beside = false,
  section = false,
  tail = 0,
}: {
  text: string;
  show?: boolean;
  beside?: boolean;
  section?: boolean;
  /** How much of the stage is empty at its foot by the time it leaves, 0 to 1. */
  tail?: number;
}) {
  const mark = useRef<HTMLSpanElement>(null);
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const [here, setHere] = useState(false);

  useEffect(
    () =>
      onScrollFrame(() => {
        const bar = document.getElementById(SCENE_NAME_SLOT);
        setSlot(bar);
        const under = document.getElementById("view-bar")?.getBoundingClientRect().bottom ?? 0;
        if (section) {
          const heading = mark.current?.parentElement;
          if (!heading) return;
          const end = heading.closest(".dark-matter")?.getBoundingClientRect().bottom ?? Infinity;
          setHere(heading.getBoundingClientRect().top < under + ARRIVED && end > under + 40);
          return;
        }
        const of = mark.current?.closest(".sticky") ?? mark.current?.nextElementSibling;
        if (!bar || !of) return;
        const box = of.getBoundingClientRect();
        // The text is drawn for the dark, so it waits until that is behind it.
        const dark = of.closest(".dark-matter, [data-dark]")?.getBoundingClientRect().top ?? 0;
        // The stages are a little taller than what they show.
        setHere(
          box.top < window.innerHeight / 2 &&
            box.bottom - box.height * tail > under + 24 &&
            (window.innerWidth < WIDE || dark < under + 16),
        );
      }),
    [tail, section],
  );

  return (
    <>
      <span ref={mark} hidden />
      {slot &&
        createPortal(
          <span
            data-on={show && here}
            // One at a time: the old name goes before the new one comes, and
            // where two screens meet, the later one has it.
            className={`col-start-1 row-start-1 opacity-0 transition-opacity duration-150 data-[on=true]:opacity-100 data-[on=true]:delay-150 [&:has(~[data-on=true])]:opacity-0! [&:has(~[data-on=true])]:delay-0! min-[1200px]:text-white/50 ${
              beside ? "min-[1200px]:max-w-[calc((100vw-896px)/2-76px)]" : ""
            }`}
          >
            {text}
          </span>,
          slot,
        )}
    </>
  );
}

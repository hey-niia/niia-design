import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { onScrollFrame } from "../lib/scrollFrame";

/** Where the names go: a slot on the bar under the header (ViewSwitch). */
export const SCENE_NAME_SLOT = "scene-name";

/**
 * The name of the screen on show ("Primary action"), on the bar under the
 * header, in its middle. Put it inside a scroll scene's pinned stage, or right
 * before an ordinary picture: the name is up all the while that's on screen,
 * from when it reaches the middle of the window until it has gone under the
 * bar. `show` holds it back, so two names can take turns in one scene.
 */
export default function SceneCaption({ text, show = true }: { text: string; show?: boolean }) {
  const mark = useRef<HTMLSpanElement>(null);
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const [here, setHere] = useState(false);

  useEffect(
    () =>
      onScrollFrame(() => {
        const bar = document.getElementById(SCENE_NAME_SLOT);
        setSlot(bar);
        const of = mark.current?.closest(".sticky") ?? mark.current?.nextElementSibling;
        if (!bar || !of) return;
        const box = of.getBoundingClientRect();
        // The stages are a little taller than what they show.
        setHere(box.top < window.innerHeight / 2 && box.bottom > bar.getBoundingClientRect().bottom + 24);
      }),
    [],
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
            className="col-start-1 row-start-1 opacity-0 transition-opacity duration-150 data-[on=true]:opacity-100 data-[on=true]:delay-150 [&:has(~[data-on=true])]:opacity-0! [&:has(~[data-on=true])]:delay-0!"
          >
            {text}
          </span>,
          slot,
        )}
    </>
  );
}

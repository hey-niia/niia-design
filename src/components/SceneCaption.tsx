import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { onScrollFrame } from "../lib/ground";

/** Where the names go: a slot on the bar under the header (ViewSwitch). */
export const SCENE_NAME_SLOT = "scene-name";

/**
 * A scroll scene's short name ("Primary action"). Put it inside the scene's
 * track, but it shows on the bar under the header, level with the back arrow
 * and the Results / Process switch, while the middle of the window is in that
 * track. `show` fades it in and out, so two names can take turns in one
 * scene; `delay` (ms) holds it back while a phone is still shrinking into
 * place. On a wide window the names are in the list at the left instead
 * (SideRail).
 */
export default function SceneCaption({
  text,
  show = true,
  delay = 0,
}: {
  text: string;
  show?: boolean;
  delay?: number;
}) {
  const mark = useRef<HTMLSpanElement>(null);
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const [here, setHere] = useState(false);

  useEffect(
    () =>
      onScrollFrame(() => {
        setSlot(document.getElementById(SCENE_NAME_SLOT));
        const track = mark.current?.closest('[id^="scene-"]')?.getBoundingClientRect();
        const middle = window.innerHeight / 2;
        setHere(!!track && track.top <= middle && track.bottom > middle);
      }),
    [],
  );

  const on = show && here;
  return (
    <>
      <span ref={mark} hidden />
      {slot &&
        createPortal(
          <span
            className="col-start-1 row-start-1 transition-opacity duration-500"
            style={{ opacity: on ? 1 : 0, transitionDelay: `${on ? delay : 0}ms` }}
          >
            {text}
          </span>,
          slot,
        )}
    </>
  );
}

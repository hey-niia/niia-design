/**
 * A scroll scene's short caption ("Primary action"). Put it inside the
 * scene's pinned stage, whose middle is the phone's middle: it sits centred
 * just above the phone, or above whatever is `top` says (a CSS length from
 * the stage's top). `show` fades it in and out, so two captions can take
 * turns in one scene; `delay` (ms) holds it back while a phone is still
 * shrinking into place. `bright` is for a picture behind it (the sky), where
 * the grey that reads on charcoal gets lost: white, and a touch heavier.
 * On a wide window the names are in the list at the left instead (SideRail).
 */
export default function SceneCaption({
  text,
  show = true,
  top = "calc(50% - var(--phone-h) / 2 - 30px)",
  delay = 0,
  bright = false,
}: {
  text: string;
  show?: boolean;
  top?: string;
  delay?: number;
  bright?: boolean;
}) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-x-0 z-20 text-center font-geist-mono text-[12px] min-[1200px]:hidden tracking-wide uppercase transition-opacity duration-500 ${
        bright ? "font-medium text-white" : "text-neutral-400"
      }`}
      style={{ top, opacity: show ? 1 : 0, transitionDelay: `${show ? delay : 0}ms` }}
    >
      {text}
    </div>
  );
}

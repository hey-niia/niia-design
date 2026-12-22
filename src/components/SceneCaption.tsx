/**
 * A scroll scene's short caption ("Primary action"). Put it inside the
 * scene's pinned stage, whose middle is the phone's middle: it sits centred
 * just above the phone, or above whatever is `top` says (a CSS length from
 * the stage's top). `show` fades it in and out, so two captions can take
 * turns in one scene.
 */
export default function SceneCaption({
  text,
  show = true,
  top = "calc(50% - var(--phone-h) / 2 - 42px)",
}: {
  text: string;
  show?: boolean;
  top?: string;
}) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 z-20 text-center font-geist-mono text-[12px] tracking-wide text-neutral-400 uppercase transition-opacity duration-500"
      style={{ top, opacity: show ? 1 : 0 }}
    >
      {text}
    </div>
  );
}

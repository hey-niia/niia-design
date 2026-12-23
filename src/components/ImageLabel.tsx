import { useEffect, useRef, useState } from "react";

/** How much of the image is on screen before its name comes in. */
const ENOUGH = 0.85;

/**
 * The same small name the scroll scenes carry on the bar (SceneCaption), over an
 * ordinary image ("App Store screenshots"). Like there, the picture comes
 * first: the name fades in once nearly all of what follows it is on screen,
 * and goes again when you scroll back up. Its room is always kept, so nothing
 * moves. On a wide window the name is in the list at the left (SideRail).
 */
export default function ImageLabel({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const image = ref.current?.nextElementSibling;
    if (!image) return;
    const io = new IntersectionObserver(
      ([e]) => {
        const box = e.boundingClientRect;
        // Not loaded yet: no height to go by.
        if (box.height < 50) return setShown(false);
        // Past it (scrolling on, its top gone) the name stays.
        setShown(e.intersectionRatio >= ENOUGH || box.top < 0);
      },
      { threshold: [0, ENOUGH] },
    );
    io.observe(image);
    return () => io.disconnect();
  }, []);

  return (
    <p
      ref={ref}
      id="app-store"
      className="scroll-mt-20 mb-6 min-[1200px]:invisible text-center font-geist-mono text-[12px] tracking-wide text-neutral-400 uppercase transition-opacity duration-500"
      style={{ opacity: shown ? 1 : 0 }}
    >
      {text}
    </p>
  );
}

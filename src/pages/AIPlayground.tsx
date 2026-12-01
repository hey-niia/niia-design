import { useLayoutEffect, useRef, useState } from "react";
import Nav from "../components/Nav";
import InfiniteCanvas, { type CanvasCard } from "../components/InfiniteCanvas";
import { experiments } from "../data/experiments";
import playgroundLayout from "../data/playgroundLayout";

const LABEL: Record<string, string> = {
  MacOS: "macOS app",
  "WEB APP": "Web app",
  "BROWSER EXTENSION": "Chrome extension",
};

// Each project once, around the title: just its app window (cropped from the
// cover, without the dark backdrop), sized to the screenshot's shape, with the
// window's own corner radius. Positions live in data/playgroundLayout.ts.
const LAYOUT: Record<
  string,
  { image: string; video?: string; w: number; h: number; radius: number }
> = {
  Skin: {
    image: "/experiments/skin-cover.webp",
    w: 600,
    h: 305,
    radius: 10,
  },
  "Taski 1.0": {
    image: "/experiments/canvas/taski-v1.jpg",
    w: 400,
    h: 361,
    radius: 8,
  },
  Taski: {
    image: "/experiments/canvas/taski.jpg",
    w: 480,
    h: 383,
    radius: 6,
  },
  Brick: {
    image: "/experiments/canvas/brick.jpg",
    video: "/experiments/canvas/brick.mp4",
    w: 560,
    h: 355,
    radius: 12,
  },
  Skim: {
    image: "/experiments/canvas/skim.jpg",
    w: 560,
    h: 380,
    radius: 14,
  },
};

type Positions = Record<string, { x: number; y: number }>;

const cardsAt = (pos: Positions): CanvasCard[] =>
  experiments.flatMap((e) => {
    const spot = LAYOUT[e.name];
    const at = pos[e.name];
    return spot && at && e.link
      ? [
          {
            ...spot,
            ...at,
            title: e.name,
            label: LABEL[e.platform] ?? e.platform,
            href: e.link,
          },
        ]
      : [];
  });

export default function AIPlayground() {
  // Dev only: "Arrange" lets you drag the blocks; each drop is saved into
  // data/playgroundLayout.ts by the dev server.
  // Phones keep their own arrangement (same breakpoint as the canvas's
  // starting zoom). Picked once on load.
  const [mode] = useState<"desktop" | "phone">(() =>
    window.innerWidth < 640 ? "phone" : "desktop",
  );
  const [all, setAll] = useState(playgroundLayout);
  const allRef = useRef(all);
  allRef.current = all;
  const pos: Positions = all[mode];
  const cards = cardsAt(pos);

  const stud = (v: number) => Math.round((v - 11) / 22) * 22 + 11;
  const c = pos.center ?? { x: 0, y: 0 };
  // Desktop: the pink smiley sits just past the bottom-left corner of the
  // blocks, on the stud grid, wherever they're arranged. Phones keep it
  // where it always was.
  const smileAt =
    mode === "desktop"
      ? {
          x: stud(Math.min(c.x - 180, ...cards.map((k) => k.x - k.w / 2)) + 88),
          y: stud(Math.max(c.y + 180, ...cards.map((k) => k.y + k.h / 2)) + 88),
        }
      : undefined;
  // The hint shows on arrival; once closed with its ×, it stays closed on
  // later visits too (remembered in this browser only).
  const HINT_KEY = "playground-hint-closed";
  const [hint, setHint] = useState(() => {
    try {
      return localStorage.getItem(HINT_KEY) !== "1";
    } catch {
      return true;
    }
  });
  const closeHint = () => {
    setHint(false);
    try {
      localStorage.setItem(HINT_KEY, "1");
    } catch {
      /* private mode: closed for this visit only */
    }
  };
  const [arrange, setArrange] = useState(false);

  // The canvas starts right under the header, so zooming out never tucks a
  // project behind it.
  const headerRef = useRef<HTMLDivElement>(null);
  const [headerH, setHeaderH] = useState(64);
  useLayoutEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const measure = () => setHeaderH(el.getBoundingClientRect().height);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <main>
      <h1 className="sr-only">AI Playground</h1>
      <div ref={headerRef} className="relative z-10">
        <Nav />
      </div>

      <div className="fixed inset-x-0 bottom-0 z-0" style={{ top: headerH }}>
        <InfiniteCanvas
          cards={cards}
          smileAt={smileAt}
start={
            // The exact view picked by hand (Nov 30): the title block 18px
            // from the left edge, Brick about 43px under the header.
            mode === "desktop"
              ? { at: { x: -962, y: -477 }, zoom: 0.9 }
              : undefined
          }
          // Desktop: the title block sits close to the screen's edges, the same
          // gap on the left and on top (its panel is 10px inside its 360px box).
          // Phones: wide side margins, so the zoomed-to-fit cards keep about
          // 30px of studs on each side.
          margin={mode === "desktop" ? { x: 15, y: 48 } : { x: 60, y: 40 }}
          centerW={360}
          // the panel (about 100px tall: one short paragraph) plus its 10px inset
          centerH={120}
          centerX={pos.center?.x ?? 0}
          centerY={pos.center?.y ?? 0}
          arrange={arrange}
          onArrange={(id, dx, dy) =>
            setAll((a) => {
              const p = a[mode];
              return {
                ...a,
                [mode]: {
                  ...p,
                  [id]: { x: (p[id]?.x ?? 0) + dx, y: (p[id]?.y ?? 0) + dy },
                },
              };
            })
          }
          onArrangeEnd={() => {
            fetch("/__playground-layout", {
              method: "POST",
              body: JSON.stringify(allRef.current),
            });
          }}
          center={
            hint && (
            // A pressed-in, flat panel in the studded surface's colour, so the
            // text sits in a smooth recess instead of on the bumps.
            <div
              className="relative flex w-[min(84vw,340px)] flex-col items-center justify-center gap-2 rounded-[28px] px-7 py-7 text-center"
              style={{
                backgroundColor: "#e2ddd8",
                boxShadow:
                  "inset 7px 7px 14px rgba(125,108,92,0.28), inset -7px -7px 14px rgba(255,255,255,0.85), inset 0 0 0 1px rgba(125,108,92,0.06)",
              }}
            >
              {mode === "desktop" && (
                <button
                  type="button"
                  aria-label="Close"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={closeHint}
                  className="absolute top-3 right-4 cursor-pointer text-[16px] leading-none text-[#77766f]"
                >
                  ×
                </button>
              )}
              <p className="text-[14px] leading-[1.6] text-[#77766f]">
                Drag around or pinch to zoom to explore my apps, tools, and
                experiments.
              </p>
            </div>
            )
          }
        />
      </div>

      {import.meta.env.DEV && (
        <button
          type="button"
          onClick={() => setArrange((a) => !a)}
          className={`fixed right-4 bottom-4 z-20 rounded-full px-4 py-2 font-mono text-xs tracking-widest uppercase shadow-lg ${arrange ? "bg-[var(--site-accent)] text-white" : "bg-black text-white"}`}
        >
          {arrange ? "Done arranging" : "✥ Arrange"}
        </button>
      )}
    </main>
  );
}

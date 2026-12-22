import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import TimeAssignHero from "../components/TimeAssignHero";
import { Link, useLocation, useParams, useSearchParams } from "react-router-dom";
import { getProject, projects, resultBlocks, type ContentBlock, type Credit } from "../data/projects";
import AnnotatedImage from "../components/AnnotatedImage";
import BeforeAfter from "../components/BeforeAfter";
import { AFTER_BUILDS } from "../data/afterBuilds";
import CardCarousel from "../components/CardCarousel";
import FlowAnimation from "../components/FlowAnimation";
import ClickThrough from "../components/ClickThrough";
import ConnectIQUserFlow from "../components/ConnectIQUserFlow";
import { Band } from "../components/DarkVisuals";
import DataTable from "../components/DataTable";
import Decisions from "../components/Decisions";
import FeatureColumns from "../components/FeatureColumns";
import Findings from "../components/Findings";
import FramedImage from "../components/FramedImage";
import Outcomes from "../components/Outcomes";
import Nav from "../components/Nav";
import ResearchQuotes from "../components/ResearchQuotes";
import { FRAME_RADIUS } from "../components/ScreenshotFrame";
import ScrollableImage from "../components/ScrollableImage";
import Silos from "../components/Silos";
import Slides from "../components/Slides";
import { slideImages } from "../lib/slides";
import {
  NADIIA_AREA,
  NADIIA_CARD,
  NADIIA_CARD_TEXT,
  NADIIA_CARD_TITLE,
  NADIIA_LABEL,
  NADIIA_SHAPE,
  NADIIA_SURFACE,
} from "../components/nadiia";
import ToolMap from "../components/ToolMap";
import UserGroups from "../components/UserGroups";
import WiggleText from "../components/WiggleText";
import SkillsBackdrop from "../components/SkillsBackdrop";
import TeamFlow from "../components/TeamFlow";
import MemoriesFlow from "../components/MemoriesFlow";
import ImageLabel from "../components/ImageLabel";
import InfoTip from "../components/InfoTip";
import MemoryFlow from "../components/MemoryFlow";
import OldHomeScreen from "../components/OldHomeScreen";
import { toggleToneVars, type ToggleTone } from "../components/PillToggle";
import YouScreenBuild from "../components/YouScreenBuild";
import WorkGridCard from "../components/WorkGridCard";
import { splitIntoColumns } from "../lib/columns";
import { useAutoplayInView } from "../lib/useAutoplayInView";

// Keyed by the exact strings used in `tools` across projects.ts.
const TOOL_ICONS: Record<string, string> = {
  Figma: "/icons/tools/figma.svg",
  Figjam: "/icons/tools/figjam.svg",
  Claude: "/icons/tools/claude.svg",
  Notion: "/icons/tools/notion.svg",
  // Generic analytics glyph, not the Amplitude brand mark — see notes.
  Amplitude: "/icons/tools/amplitude.svg",
};

function ToolList({ tools }: { tools: string[] }) {
  return (
    <p className="ds-card-text flex flex-wrap items-center gap-x-6 gap-y-2">
      {tools.map((tool) => (
        <span key={tool} className="inline-flex items-center gap-2">
          {TOOL_ICONS[tool] && (
            <img src={TOOL_ICONS[tool]} alt="" aria-hidden className="h-3.5 w-3.5" />
          )}
          {tool}
        </span>
      ))}
    </p>
  );
}

// Placeholder initials, not real photos — see the `Credit` type for why.
function CreditAvatars({ credits }: { credits: Credit[] }) {
  // `group-hover` alone never fires on touch, so the label was unreachable on
  // mobile — tapping an avatar now toggles it too, closing on an outside tap.
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (activeIndex === null) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) setActiveIndex(null);
    };
    window.addEventListener("pointerdown", onPointerDown);
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, [activeIndex]);

  // Hover lift, after transitions.dev's avatar group: the avatar under the
  // pointer rises and grows a little, its neighbours rise less the further
  // away they are, and on leaving they all drop back with a small bounce.
  const [hover, setHover] = useState<{ index: number | null; phase: "in" | "out" }>({
    index: null,
    phase: "out",
  });
  const LIFT = -4; // px, the hovered avatar
  const FALLOFF = 0.45; // each step away keeps this share of the lift
  const SCALE = 1.05;
  const EASE_IN = "cubic-bezier(0.22, 1, 0.36, 1)";
  const EASE_OUT = "cubic-bezier(0.34, 3.85, 0.64, 1)";

  return (
    <div
      ref={containerRef}
      className="mt-2 flex flex-wrap -space-x-2 gap-y-1"
      onMouseLeave={() => setHover({ index: null, phase: "out" })}
    >
      {credits.map((credit, i) => {
        const d = hover.index === null ? null : Math.abs(i - hover.index);
        const shift = d === null ? 0 : LIFT * Math.pow(FALLOFF, d);
        const scale = d === 0 ? SCALE : 1;
        return (
          <div
            key={i}
            className="group relative motion-reduce:!transform-none"
            onMouseEnter={() => setHover({ index: i, phase: "in" })}
            style={{
              transform: `translateY(${shift.toFixed(3)}px) scale(${scale})`,
              transition: "transform 320ms",
              transitionTimingFunction: hover.phase === "in" ? EASE_IN : EASE_OUT,
              willChange: "transform",
              zIndex: d === 0 ? 1 : undefined,
            }}
          >
            <button
              type="button"
              onClick={() => setActiveIndex(activeIndex === i ? null : i)}
              className={`flex h-9 w-9 items-center justify-center rounded-full border-2 border-white text-xs font-medium text-white ${
                credit.highlight ? "bg-[var(--site-accent)]" : "bg-black"
              }`}
            >
              {credit.initials}
            </button>
            {/* Not laid out while hidden: an invisible label still made a
                phone's page wider than the screen. The right half's labels
                hang left from their avatar, so they stay on screen too. */}
            <span
              className={`pointer-events-none absolute top-full z-20 mt-2 rounded bg-black px-2 py-1 text-xs whitespace-nowrap text-white group-hover:block ${
                i >= credits.length / 2 ? "right-0" : "left-1/2 -translate-x-1/2"
              } ${activeIndex === i ? "block" : "hidden"}`}
            >
              {credit.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

// A step multiplies/divides the current scale rather than adding a fixed
// amount, so it feels similarly sized whether the image is showing at 8% or
// 80%.
const ZOOM_STEP_FACTOR = 1.25;
// Reserved space around the image so it never touches the viewport edges or
// the floating zoom controls at the bottom.
const LIGHTBOX_PADDING = 32;
const LIGHTBOX_CONTROLS_SPACE = 96;
// Below this average luminance (0-255) behind the pill, it's a dark backdrop
// and the default light-glass styling is legible; above it, flip to a dark
// chip so the white text doesn't wash out against a light part of the image.
const CONTRAST_LUMA_THRESHOLD = 175;

function Lightbox({
  images,
  index,
  onClose,
  onNavigate,
}: {
  images: { src: string; alt: string }[];
  index: number;
  onClose: () => void;
  onNavigate: (index: number) => void;
}) {
  const { src, alt } = images[index];
  const [natural, setNatural] = useState<{ w: number; h: number } | null>(null);
  // Absolute scale, not a multiplier — 1 means the image's real pixel size.
  // Null means "use the default" (native size), so it re-derives correctly
  // as soon as `natural` and `viewport` are known, without needing an effect
  // to go set it.
  const [userScale, setUserScale] = useState<number | null>(null);
  const [viewport, setViewport] = useState({ w: window.innerWidth, h: window.innerHeight });
  const [pillOnLight, setPillOnLight] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const sampleRaf = useRef<number | undefined>(undefined);

  useEffect(() => {
    const onResize = () => setViewport({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // A fresh image needs its own measurements and starts back at native size.
  useEffect(() => {
    setUserScale(null);
    setNatural(null);
  }, [index]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") onNavigate((index - 1 + images.length) % images.length);
      else if (e.key === "ArrowRight") onNavigate((index + 1) % images.length);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, onNavigate, index, images.length]);

  // Scale the image to its real box size (not a CSS transform) so the
  // overflow-auto container actually gets scrollable content once zoomed —
  // a transform only repaints, it never grows the scrollable area.
  const availableWidth = viewport.w - LIGHTBOX_PADDING * 2;
  const availableHeight = viewport.h - LIGHTBOX_PADDING * 2 - LIGHTBOX_CONTROLS_SPACE;
  // Default view: the image's true native size. Upscaling past that just
  // pixelates it, so that's also the ceiling — there's nowhere to zoom in
  // to, only out.
  const maxScale = 1;
  // The smallest useful scale: the whole image visible at once, no
  // scrolling — for a screenshot too big or too tall to fit the viewport at
  // native size, zooming out this far is what lets you see all of it in one
  // glance.
  const minScale = natural
    ? Math.min(1, availableWidth / natural.w, availableHeight / natural.h)
    : 1;
  const canZoom = maxScale > minScale + 0.001;
  // Native size is the right opening view for a phone screenshot, but for
  // something far larger than the viewport in either dimension — a workshop
  // canvas, say, or a tall mobile screenshot on a short window — it drops you
  // into a corner with no context. Those open fit-to-screen instead, and you
  // zoom in.
  const defaultScale =
    natural && (natural.w > availableWidth * 1.6 || natural.h > availableHeight * 1.6)
      ? minScale
      : maxScale;
  const scale = Math.min(maxScale, Math.max(minScale, userScale ?? defaultScale));
  const overflowsHorizontally = natural ? natural.w * scale > availableWidth + 0.5 : false;
  const overflowsVertically = natural ? natural.h * scale > availableHeight + 0.5 : false;

  // The pill floats over whatever part of the (possibly scrolled, possibly
  // zoomed) screenshot sits behind it, which can be light or dark — sample
  // the pixels directly underneath it and flip the pill's own theme to match.
  const sampleContrast = useCallback(() => {
    const imgEl = imgRef.current;
    const pillEl = pillRef.current;
    if (!imgEl || !pillEl || scale <= 0) return;
    const imgRect = imgEl.getBoundingClientRect();
    const pillRect = pillEl.getBoundingClientRect();
    const x0 = Math.max(imgRect.left, pillRect.left);
    const x1 = Math.min(imgRect.right, pillRect.right);
    const y0 = Math.max(imgRect.top, pillRect.top);
    const y1 = Math.min(imgRect.bottom, pillRect.bottom);
    if (x1 <= x0 || y1 <= y0) {
      setPillOnLight(false);
      return;
    }
    const canvas = document.createElement("canvas");
    canvas.width = 16;
    canvas.height = 16;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    try {
      ctx.drawImage(
        imgEl,
        (x0 - imgRect.left) / scale,
        (y0 - imgRect.top) / scale,
        (x1 - x0) / scale,
        (y1 - y0) / scale,
        0,
        0,
        canvas.width,
        canvas.height,
      );
      const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
      let total = 0;
      for (let i = 0; i < data.length; i += 4) {
        total += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
      }
      setPillOnLight(total / (data.length / 4) > CONTRAST_LUMA_THRESHOLD);
    } catch {
      // Same-origin project screenshots shouldn't taint the canvas, but if
      // something ever does, just keep the last known theme.
    }
  }, [scale]);

  useEffect(() => {
    sampleContrast();
  }, [sampleContrast, natural]);

  const onBackdropScroll = () => {
    if (sampleRaf.current) cancelAnimationFrame(sampleRaf.current);
    sampleRaf.current = requestAnimationFrame(sampleContrast);
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 overflow-auto bg-black/90"
        onClick={onClose}
        onScroll={onBackdropScroll}
      >
        <div
          className={`flex min-h-full p-8 ${overflowsVertically ? "items-start" : "items-center"} ${
            overflowsHorizontally ? "justify-start" : "justify-center"
          }`}
          style={{ paddingBottom: LIGHTBOX_CONTROLS_SPACE }}
        >
          <img
            ref={imgRef}
            src={src}
            alt={alt}
            onLoad={(e) => {
              const img = e.currentTarget;
              setNatural({ w: img.naturalWidth, h: img.naturalHeight });
            }}
            onClick={(e) => e.stopPropagation()}
            style={
              natural
                ? { width: natural.w * scale, height: natural.h * scale, maxWidth: "none" }
                : { maxWidth: "100%", maxHeight: "70vh" }
            }
          />
        </div>
      </div>

      {/* A sibling of the scrolling backdrop above, not a child of it — some
          WebKit versions treat a `fixed` element nested inside a `fixed` +
          `overflow-auto` ancestor as if it scrolled with the content, which
          would carry these controls off-screen on a tall image. */}
      <div
        ref={pillRef}
        className={`fixed bottom-6 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-1 rounded-full border px-2 py-1.5 shadow-[0_8px_30px_rgba(0,0,0,0.35)] backdrop-blur-xl transition-colors ${
          pillOnLight ? "border-black/10 bg-black/70 text-white" : "border-white/15 bg-white/10 text-white"
        }`}
      >
        {canZoom && (
          <>
            <button
              type="button"
              onClick={() => setUserScale(Math.max(minScale, scale / ZOOM_STEP_FACTOR))}
              disabled={scale <= minScale + 0.001}
              className="rounded-full px-2.5 py-1.5 transition-colors hover:bg-white/10 disabled:opacity-30"
              aria-label="Zoom out"
            >
              −
            </button>
            <span className="w-12 text-center text-sm tabular-nums">
              {Math.round(scale * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setUserScale(Math.min(maxScale, scale * ZOOM_STEP_FACTOR))}
              disabled={scale >= maxScale - 0.001}
              className="rounded-full px-2.5 py-1.5 transition-colors hover:bg-white/10 disabled:opacity-30"
              aria-label="Zoom in"
            >
              +
            </button>
          </>
        )}
        {images.length > 1 && (
          <>
            <span aria-hidden className="mx-1 h-4 w-px bg-white/15" />
            <span className="w-14 text-center text-sm tabular-nums text-white/70">
              {index + 1} / {images.length}
            </span>
          </>
        )}
        {(canZoom || images.length > 1) && (
          <span aria-hidden className="mx-1 h-4 w-px bg-white/15" />
        )}
        <button
          type="button"
          onClick={onClose}
          className="rounded-full px-3 py-1.5 text-sm transition-colors hover:bg-white/10"
        >
          Close
        </button>
      </div>
    </>
  );
}

interface ZoomCursorHandlers {
  /** `label` replaces "Click to zoom", e.g. on a screenshot with markers. */
  onMouseMove: (e: MouseEvent, label?: string) => void;
  onMouseLeave: () => void;
}

// Renders `backticked` spans as inline code. Token names read as noise in
// running prose otherwise — Color.level2 looks like a typo, not an identifier.
function withCode(text: string) {
  return text.split(/(`[^`]+`)/g).map((part, i) =>
    part.startsWith("`") && part.endsWith("`") && part.length > 2 ? (
      <code
        key={i}
        className="rounded bg-[var(--nd-chip,#f5f5f5)] px-1.5 py-0.5 font-mono text-[0.85em] text-[var(--nd-chip-ink,#404040)] ring-1 ring-[var(--nd-chip-ring,rgba(0,0,0,0.06))]"
      >
        {part.slice(1, -1)}
      </code>
    ) : (
      part
    ),
  );
}

// Blocks that sit on the full-bleed band when a project has `darkVisuals`.
const VISUAL_TYPES = new Set<ContentBlock["type"]>([
  "image",
  "video",
  "annotated-image",
  "card-carousel",
  "before-after",
  "gallery",
]);

/** "39% → 60%": the result after the arrow in the brightest ink, so the change reads first. */
function StatValue({ value }: { value: string }) {
  const [before, after] = value.split("→").map((part) => part.trim());
  if (!after) return <>{value}</>;
  return (
    <span className="inline-flex items-center gap-3">
      {before}
      {/* The page's own connector arrow — a hairline with a small head — rather
          than the heavy glyph, so the numbers carry the weight. */}
      <svg aria-label="to" width="36" height="10" viewBox="0 0 36 10" fill="none" className="shrink-0">
        <path d="M0 5h33" stroke="var(--nd-line-head, #a3a3a3)" strokeWidth="1" />
        <path d="M30 2.5L35 5l-5 2.5z" fill="var(--nd-line-head, #a3a3a3)" />
      </svg>
      <span className="text-[var(--nd-ink-strong,#000)]">{after}</span>
    </span>
  );
}

// Blocks that are reading text rather than a visual.
const TEXT_TYPES = new Set<ContentBlock["type"]>(["paragraph", "heading", "section", "list", "quote"]);

// A plain image opts out of the band and sits on the white page instead.
function isVisual(block: ContentBlock) {
  return VISUAL_TYPES.has(block.type) && !(block.type === "image" && block.plain);
}

// Consecutive visuals share one band, so two screenshots in a row aren't
// split by a strip of white. Sections are numbered along the way.
function groupVisuals(content: ContentBlock[]) {
  const groups: { block: ContentBlock; index: number; sectionNumber?: number }[][] = [];
  let section = 0;
  content.forEach((block, index) => {
    const entry = { block, index, sectionNumber: block.type === "section" ? ++section : undefined };
    const last = groups[groups.length - 1];
    if (last && isVisual(last[0].block) === isVisual(block)) {
      last.push(entry);
    } else {
      groups.push([entry]);
    }
  });
  return groups;
}

/**
 * The lower half of a dark page: full-bleed charcoal, with the Dark Matter
 * variables switched on for everything inside. `onEnter` reports whether that
 * charcoal has reached the sticky table of contents, which then goes light.
 */
function DarkHalf({
  on,
  onEnter,
  children,
}: {
  on: boolean;
  onEnter: (over: boolean) => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!on) return;
    // The contents list sits at top-24 (96px) and is a few lines tall.
    const check = () => {
      const box = ref.current?.getBoundingClientRect();
      onEnter(!!box && box.top <= 128 && box.bottom > 128);
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, [on, onEnter]);

  if (!on) return <>{children}</>;
  return (
    <div
      ref={ref}
      className="dark-matter ml-[calc(50%-50vw)] w-screen px-4 py-10 sm:px-10"
    >
      <div className="mx-auto max-w-4xl">{children}</div>
    </div>
  );
}

function Block({
  block,
  onImageClick,
  zoomCursor,
  dark = false,
  sectionNumber,
}: {
  block: ContentBlock;
  onImageClick: (src: string) => void;
  zoomCursor: ZoomCursorHandlers;
  /** Rendering inside a dark full-bleed band, which supplies the spacing and background. */
  dark?: boolean;
  /** Shown as an orange "01/" label above the section title. */
  sectionNumber?: number;
}) {
  const videoRef = useAutoplayInView<HTMLVideoElement>();

  switch (block.type) {
    case "paragraph":
      return (
        <p className="ds-body">{withCode(block.text)}</p>
      );
    case "heading":
      return block.mono ? (
        <h3 className="mt-8 mb-1 font-mono text-[12px] tracking-widest text-[var(--site-accent)] uppercase">
          {block.text}
        </h3>
      ) : (
        <h3 className="ds-h">{block.text}</h3>
      );
    case "section":
      return (
        <h2 id={block.id} className="ds-section scroll-mt-8">
          {sectionNumber !== undefined && (
            <span className="mb-1 block font-mono text-[12px] tracking-widest text-[var(--site-accent)]">
              {String(sectionNumber).padStart(2, "0")}/
            </span>
          )}
          {block.title}
        </h2>
      );
    case "list":
      return (
        // Plain lines, no bullets (the type system's list).
        <ul className="ds-list">
          {block.items.map((item, i) => (
            <li key={i}>
              {withCode(item)}
            </li>
          ))}
        </ul>
      );
    case "chips":
      return (
        <ul className="my-8 grid max-w-[46rem] grid-cols-1 gap-4 sm:grid-cols-3">
          {block.items.map((item) => (
            <li
              key={item}
              className={`${NADIIA_SHAPE} ${NADIIA_SURFACE.white} ${NADIIA_LABEL} flex min-h-20 items-center justify-center px-5 py-4 text-center`}
            >
              {item}
            </li>
          ))}
        </ul>
      );
    case "numbered-list":
      return (
        <div className="my-8 flex max-w-[46rem] flex-col gap-6">
          {block.items.map((item, i) => (
            <div key={i} className="flex items-start gap-6">
              <p className="w-12 shrink-0 font-mono text-4xl leading-none text-neutral-200">
                {String(i + 1).padStart(2, "0")}
              </p>
              <p className="ds-body my-0 pt-1">{item}</p>
            </div>
          ))}
        </div>
      );
    case "columns":
      return <FeatureColumns items={block.items} />;
    case "quote":
      return (
        <blockquote className="my-6 max-w-[40rem] border-l-2 pl-4 italic">
          <p className="ds-body my-0">“{block.text}”</p>
          <footer className="mt-2 text-[12px] text-neutral-400 not-italic">— {block.attribution}</footer>
        </blockquote>
      );
    case "data-table":
      return (
        <div className="my-10">
          <DataTable title={block.title} source={block.source} columns={block.columns} rows={block.rows} />
        </div>
      );
    case "stat-row":
      return (
        // The same Nadiia card as Impact, with the number doing the talking.
        <div
          className={`my-10 grid grid-cols-1 gap-4 ${
            block.stats.length > 2 ? "sm:grid-cols-3" : "sm:grid-cols-2"
          }`}
        >
          {block.stats.map((stat, i) => (
            <div key={i} className={NADIIA_CARD} style={NADIIA_AREA.neutral}>
              <p className="text-4xl font-medium tracking-tight">
                <StatValue value={stat.value} />
              </p>
              <p className={`mt-2 ${NADIIA_CARD_TEXT}`}>{stat.label}</p>
            </div>
          ))}
        </div>
      );
    case "callouts":
      return (
        <div className="my-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {block.items.map((item, i) => (
            // Nadiia: a white box with a soft shadow on the white page, its name
            // in Geist Mono capitals. The description stays sentence-case — mono
            // capitals are for labels, not for three lines of prose.
            <div key={i} className={`${NADIIA_SHAPE} ${NADIIA_SURFACE.white} p-5`}>
              <p className="mb-3 font-mono text-[10px] tracking-widest text-neutral-400">
                {String(i + 1).padStart(2, "0")}
              </p>
              <p className={NADIIA_LABEL}>{item.title}</p>
              {item.description && (
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--nd-body,#737373)]">
                  {item.description}
                </p>
              )}
            </div>
          ))}
        </div>
      );
    case "image":
      if (block.plain) {
        return (
          <div className="my-10">
            <FramedImage
              src={block.src}
              alt={block.alt}
              onImageClick={onImageClick}
              zoomCursor={zoomCursor}
            />
            {block.caption && <p className="mt-3 text-sm italic text-gray-400">{block.caption}</p>}
          </div>
        );
      }
      return (
        // `panel` puts the image on the same neutral field the before/after
        // toggles use. Screenshots with no background of their own float on
        // white and read as a different kind of asset from the ones that do.
        <div
          className={
            dark
              ? ""
              : block.panel
              ? `my-8 px-4 py-8 sm:px-10 sm:py-10 ${
                  block.panel === "dark" ? "bg-neutral-900" : "bg-neutral-100"
                }`
              : "my-4"
          }
        >
          {block.label && <ImageLabel text={block.label} />}
          <ScrollableImage
            src={block.src}
            alt={block.alt}
            maxWidth={block.maxWidth}
            viewportHeight={block.viewportHeight}
            onImageClick={onImageClick}
            zoomCursor={zoomCursor}
          />
          {block.caption && (
            <p
              className={`mt-2 text-sm italic ${
                block.panel === "dark" ? "text-gray-400" : "text-gray-400"
              }${block.panel ? " mx-auto max-w-[46rem]" : ""}`}
            >
              {block.caption}
            </p>
          )}
        </div>
      );
    case "video":
      return (
        <div className="my-4">
          <video
            ref={videoRef}
            src={block.src}
            poster={block.poster}
            aria-label={block.alt}
            autoPlay
            loop
            muted
            playsInline
            className={`block ${FRAME_RADIUS} ring-1 ring-black/10`}
            style={
              block.height
                ? { height: block.height, width: "auto", maxWidth: "100%", margin: "0 auto" }
                : { width: "100%", maxWidth: block.maxWidth ?? 380, margin: "0 auto" }
            }
          />
          {block.caption && <p className="mt-2 text-sm italic text-gray-400">{block.caption}</p>}
        </div>
      );
    case "you-build":
      // Out to the window's edges, like the dark half it sits in.
      return (
        <div className="ml-[calc(50%-50vw)] w-screen overflow-clip">
          <YouScreenBuild label="The You screen: profile, level, streaks, molecular balance and joyalties fly in one by one and form the screen" />
        </div>
      );
    case "flow-animation":
      return block.backdrop === "skills" ? (
        // The phone stands in front of the scattered skills; hovering anywhere
        // on the stage sets them off.
        <div className="skills-stage relative">
          <SkillsBackdrop />
          <div className="relative">
            <FlowAnimation alt={block.alt} caption={block.caption} maxWidth={block.maxWidth} />
          </div>
        </div>
      ) : (
        <FlowAnimation alt={block.alt} caption={block.caption} maxWidth={block.maxWidth} />
      );
    case "annotated-image":
      return (
        // Straight on the white page, no grey field; the notes live on the markers
        // themselves, so the numbered list underneath is left out.
        <div className={dark ? "" : "my-8"}>
          <AnnotatedImage
            showList={false}
            src={block.src}
            alt={block.alt}
            pins={block.pins}
            maxWidth={block.maxWidth}
            viewportHeight={block.viewportHeight}
            onImageClick={onImageClick}
            zoomCursor={zoomCursor}
          />
          {block.caption && (
            <p className="mt-4 text-sm italic text-gray-400">{block.caption}</p>
          )}
        </div>
      );
    case "card-carousel":
      return (
        <div className="my-8">
          <CardCarousel images={block.images} alt={block.alt} height={block.height} />
          {block.caption && (
            <p className="mt-2 text-sm italic text-gray-400">{block.caption}</p>
          )}
        </div>
      );
    case "research-quotes":
      return <ResearchQuotes items={block.items} />;
    case "before-after":
      return (
        <div className={dark ? "" : "my-8"}>
          <BeforeAfter
            before={block.before}
            after={block.after}
            beforeAlt={block.beforeAlt}
            afterAlt={block.afterAlt}
            beforeLabel={block.beforeLabel}
            afterLabel={block.afterLabel}
            maxWidth={block.maxWidth}
            viewportHeight={block.viewportHeight}
            caption={block.caption}
            plain={block.plain}
            startBefore={block.startBefore}
            afterBuild={block.afterBuild && AFTER_BUILDS[block.afterBuild]}
            dark={block.dark ?? dark}
            onImageClick={onImageClick}
            zoomCursor={zoomCursor}
          />
        </div>
      );
    case "cards":
      return <Outcomes items={block.items} />;
    case "tool-map":
      return <ToolMap items={block.items} />;
    case "user-groups":
      return <UserGroups groups={block.groups} />;
    case "silos":
      return <Silos from={block.from} to={block.to} />;
    case "click-through":
      return (
        <div className="my-10">
          <ClickThrough steps={block.steps} label={block.label} />
        </div>
      );
    case "slides":
      return (
        <Slides
          slides={block.slides}
          label={block.label}
          appearance={block.appearance}
          field={block.field}
          stickyTitle={block.stickyTitle}
          look={block.look}
          canvasRows={block.canvasRows}
          onImageClick={onImageClick}
          zoomCursor={zoomCursor}
        />
      );
    case "diagram":
      return <ConnectIQUserFlow />;
    case "decisions":
      return <Decisions items={block.items} />;
    case "findings":
      return <Findings tested={block.tested} findings={block.findings} />;
    case "gallery":
      return (
        <div className="my-4 flex flex-col gap-6 sm:flex-row">
          {block.images.map((img) => (
            <div key={img.src} className={block.phones ? "mx-auto w-full max-w-[280px] sm:flex-1" : "sm:flex-1"}>
              <img
                src={img.src}
                alt={img.alt}
                className={`w-full cursor-none ${block.phones ? "aspect-[1179/2556] object-cover object-top" : ""} ${
                  block.plain
                    ? `${FRAME_RADIUS} shadow-[0_2px_4px_rgba(0,0,0,0.04),0_12px_32px_rgba(0,0,0,0.08)] ring-1 ring-black/10`
                    : ""
                }`}
                onClick={() => onImageClick(img.src)}
                onMouseMove={zoomCursor.onMouseMove}
                onMouseLeave={zoomCursor.onMouseLeave}
              />
              {img.caption && (
                <p className="mt-2 text-sm italic text-gray-400">{img.caption}</p>
              )}
            </div>
          ))}
        </div>
      );
  }
}

// The neuroscience app's case study keeps the original orange accent; the
// site-wide pink doesn't suit its dark, warm visuals.
const CASE_ACCENT: Record<string, string> = {
  "ios-app": "#e65f2e",
  connectiq: "#e65f2e",
  // Picked in Tweak → Page accents: a soft lavender, not the brand's #922bc5.
  hirement: "#bd89f0",
};

/** Each product's toggles in a muted version of its own colour. */
const TOGGLE_TONE: Record<string, ToggleTone> = {
  connectiq: "orange",
  "ios-app": "orange",
  hirement: "purple",
};

/**
 * A locked case study asks for a code first. The site is static, so this
 * only keeps a page out of casual view: the content still ships in the
 * bundle. Only the code's SHA-256 is here; once it's right, this browser
 * remembers it.
 */
const PASSWORD_SHA256 = "2cb6318b9f4550a828e3567463a256327bc37dc992c988810cf4a4a8ed8ce5d9";
const UNLOCK_KEY = "niia-unlocked";

async function sha256(text: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function PasswordGate({ name, onUnlock }: { name: string; onUnlock: () => void }) {
  const [value, setValue] = useState("");
  const [wrong, setWrong] = useState(false);
  return (
    <main className="pb-12">
      <Nav />
      <section className="mx-auto flex max-w-[22rem] flex-col gap-4 pt-24 pb-32">
        <p className="font-geist-mono text-[12px] tracking-wide text-[#b4b9c2] uppercase">
          Locked
        </p>
        <h1 className="ds-card-title">{name}</h1>
        <p className="ds-body text-gray-500">
          This case study is under NDA. Enter the code to read it.
        </p>
        <form
          className="flex items-center gap-2"
          onSubmit={async (e) => {
            e.preventDefault();
            if ((await sha256(value.trim())) === PASSWORD_SHA256) {
              localStorage.setItem(UNLOCK_KEY, PASSWORD_SHA256);
              onUnlock();
            } else {
              setWrong(true);
            }
          }}
        >
          <input
            type="password"
            autoFocus
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setWrong(false);
            }}
            aria-label="Code"
            placeholder="Code"
            className="ds-body !my-0 h-9 min-w-0 flex-1 rounded-full bg-white px-4 ring-1 ring-black/10 outline-none focus:ring-neutral-400"
          />
          <button type="submit" className="soft-hover soft-key gap-2 font-mono text-xs tracking-widest text-neutral-700 uppercase">
            Open
          </button>
        </form>
        {wrong && <p className="ds-body text-[#e65f2e]">That's not it. Try again?</p>}
        <Link to="/" className="ds-body text-gray-500 underline underline-offset-4">
          ← Back to work
        </Link>
      </section>
    </main>
  );
}

export default function CaseStudy() {
  const { slug } = useParams<{ slug: string }>();
  const project = slug ? getProject(slug) : undefined;
  const [unlocked, setUnlocked] = useState(
    () => localStorage.getItem(UNLOCK_KEY) === PASSWORD_SHA256,
  );
  if (project?.locked && !unlocked) {
    return <PasswordGate name={project.name} onUnlock={() => setUnlocked(true)} />;
  }
  return <CaseStudyPage key={slug} />;
}

function CaseStudyPage() {
  const { slug } = useParams<{ slug: string }>();
  const project = slug ? getProject(slug) : undefined;
  // A case study opens on the short version: the problem, the task, and the
  // finished screens. "Process" opens the whole story; ?view=process links
  // straight to it, and so does a link to one of its sections.
  const [params, setParams] = useSearchParams();
  const { hash } = useLocation();
  const process =
    params.get("view") === "process" ||
    !!project?.content.some((b) => b.type === "section" && `#${b.id}` === hash);
  const setProcess = (on: boolean) =>
    setParams(on ? { view: "process" } : {}, { replace: true });
  const content = useMemo(
    () =>
      !project
        ? []
        : process
          ? // The memory walkthrough is only in Results (MemoryFlow).
            project.content.filter((b) => !(project.heroAnimation === "skill-tags" && b.type === "flow-animation"))
          : resultBlocks(project),
    [project, process],
  );
  const viewRef = useRef<HTMLDivElement>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [activeId, setActiveId] = useState("overview");
  // True once the dark half has scrolled up behind the contents list.
  const [tocOnDark, setTocOnDark] = useState(false);

  // Every image/gallery block's images, in document order, so the lightbox
  // can step through them regardless of which block a screenshot came from.
  const images = useMemo(() => {
    const list: { src: string; alt: string }[] = [];
    if (project?.hero) list.push(project.hero);
    if (process && project?.featured) {
      list.push({ src: project.featured.before, alt: project.featured.beforeAlt });
      list.push({ src: project.featured.after, alt: project.featured.afterAlt });
    }
    for (const block of content) {
      if (block.type === "image") list.push({ src: block.src, alt: block.alt });
      else if (block.type === "annotated-image") {
        list.push({ src: block.src, alt: block.alt });
      } else if (block.type === "before-after") {
        // Both states, so the lightbox opens whichever one the toggle is showing.
        list.push({ src: block.before, alt: block.beforeAlt });
        list.push({ src: block.after, alt: block.afterAlt });
      } else if (block.type === "gallery") {
        for (const img of block.images) list.push({ src: img.src, alt: img.alt });
      } else if (block.type === "slides") {
        for (const slide of block.slides) list.push(...slideImages(slide));
      }
    }
    return list;
  }, [project, process, content]);
  // A page with its own accent paints the whole window in it, the nav
  // included (it sits outside this page). index.css gives it priority over the
  // Tweak panel's accent while the page is open.
  const pageAccent = project ? CASE_ACCENT[project.slug] : undefined;
  const pageSlug = project?.slug;
  useEffect(() => {
    if (!pageAccent) return;
    const root = document.documentElement;
    // In dev, Tweak → "Page accents" sets --page-<slug> to try another colour.
    root.style.setProperty("--page-accent", `var(--page-${pageSlug}, ${pageAccent})`);
    root.dataset.pageAccent = "";
    return () => {
      root.style.removeProperty("--page-accent");
      delete root.dataset.pageAccent;
    };
  }, [pageAccent, pageSlug]);

  const [cursorLabel, setCursorLabel] = useState({
    x: 0,
    y: 0,
    visible: false,
    text: undefined as string | undefined,
  });

  const zoomCursor: ZoomCursorHandlers = {
    onMouseMove: (e, text) => setCursorLabel({ x: e.clientX, y: e.clientY, visible: true, text }),
    onMouseLeave: () => setCursorLabel((c) => ({ ...c, visible: false })),
  };

  const moreProjects = useMemo(() => {
    const currentIndex = projects.findIndex((p) => p.slug === slug);
    if (currentIndex === -1) return projects.slice(0, 2);
    // Walk the list starting right after the current project and wrap around,
    // instead of always taking the first two — otherwise a project near the
    // end of the array (e.g. the last one) never gets surfaced here.
    return [1, 2].map((offset) => projects[(currentIndex + offset) % projects.length]);
  }, [slug]);

  const toc = useMemo(() => {
    const items = [{ id: "overview", title: "Overview" }];
    for (const block of content) {
      if (block.type === "section") items.push({ id: block.id, title: block.title });
    }
    return items;
  }, [content]);

  useEffect(() => {
    if (toc.length <= 1) return;
    const elements = toc
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    // "Last heading scrolled past a fixed offset" — simpler and more robust
    // than an IntersectionObserver band, which a fast or programmatic scroll
    // can jump straight over without ever firing inside it.
    const OFFSET = 120;
    let ticking = false;
    const update = () => {
      ticking = false;
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      if (atBottom) {
        setActiveId(elements[elements.length - 1].id);
        return;
      }
      let current = elements[0].id;
      for (const el of elements) {
        if (el.getBoundingClientRect().top - OFFSET <= 0) current = el.id;
      }
      setActiveId(current);
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [toc]);

  if (!project) {
    return (
      <main className="pb-24">
        <Nav />
        <p>
          Project not found.{" "}
          <Link to="/" className="underline">
            <WiggleText>Back to work</WiggleText>
          </Link>
        </p>
      </main>
    );
  }

  // Every case study numbers its sections ("01/"); on the dark-visuals pages
  // `groupVisuals` does the counting.
  let sectionCount = 0;
  const numberedContent = content.map((block) => ({
    block,
    sectionNumber: block.type === "section" ? ++sectionCount : undefined,
  }));
  const impactCards = process && project.impact && project.impact.length > 0 && (
    // A Nadiia card on its dotted field, the same one the research columns use;
    // on a dark page the field and the card repaint themselves (see index.css).
    // Body text matches Role and Team above (14px).
    <div className={project.darkPage ? "my-20" : "mt-12"}>
      <p
        className={`mb-4 text-sm tracking-wide uppercase ${
          project.darkPage ? "text-[var(--site-accent)]" : "text-gray-400"
        }`}
      >
        Impact
      </p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {project.impact.map((stat) => (
          <div key={stat.metric} className={NADIIA_CARD} style={NADIIA_AREA.neutral}>
            <p className={NADIIA_CARD_TITLE}>{stat.metric}</p>
            <p className={`mt-2 ${NADIIA_CARD_TEXT}`}>
              {stat.description}{" "}
              <strong className={`font-medium ${NADIIA_CARD_TEXT}`}>{stat.result}</strong>
            </p>
          </div>
        ))}
      </div>
    </div>
  );
  const openImage = (src: string) =>
    setLightboxIndex(images.findIndex((img) => img.src === src));
  const featuredToggle = process && project.featured && (
    <BeforeAfter
      {...project.featured}
      afterBuild={project.featured.afterBuild && AFTER_BUILDS[project.featured.afterBuild]}
      onImageClick={openImage}
      zoomCursor={zoomCursor}
    />
  );

  return (
    // `clip`, not `hidden`: full-bleed bands are 100vw, which includes the
    // scrollbar, and `hidden` would break the TOC's sticky positioning. It
    // reaches out over the body's 16px side padding and pads back in, so the
    // clip sits at the screen edge: on a phone the column is the text width,
    // and clipping there would cut every card's shadow off at its sides.
    <main className={project.darkVisuals ? "-mx-4 overflow-x-clip px-4" : undefined}>
      <Nav />
      <div
        className="mx-auto max-w-4xl pt-4 md:pt-12 min-[1360px]:pt-24"
        // Some case studies keep their own accent instead of the site's pink.
        style={
          {
            ...(TOGGLE_TONE[project.slug] ? toggleToneVars(TOGGLE_TONE[project.slug]) : {}),
            // A page with its own accent paints its toggle in it too.
            ...(CASE_ACCENT[project.slug]
              ? {
                  "--toggle-from": "var(--site-accent)",
                  "--toggle-to": "color-mix(in srgb, var(--site-accent) 85%, white)",
                }
              : {}),
          } as React.CSSProperties
        }
      >
        <div className="relative">
          {/* Sits further out in the page margin, outside the reading column, so
              the column itself never has to shrink to make room for it. Spans
              the full header-to-content height (not just the content section)
              so it starts at the top of the page, opposite the content start.
              Needs real estate beyond max-w-4xl on both sides, hence the wide
              custom breakpoint. */}
          <aside className="hidden min-[1360px]:absolute min-[1360px]:inset-y-0 min-[1360px]:right-full min-[1360px]:mr-20 min-[1360px]:block min-[1360px]:w-32">
            {/* Under the back arrow, which sits at the top of the same margin. */}
            <div className="min-[1360px]:sticky min-[1360px]:top-[calc(var(--header-h)+12px)] min-[1360px]:pt-[60px]">
              {/* The contents list belongs to the full story. */}
              {process && (
              <nav>
                <ul className="flex flex-col gap-3">
                  {toc.map((item) => (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        className={`text-sm transition-colors hover:text-[var(--site-accent)] ${
                          activeId === item.id
                            ? tocOnDark
                              ? "font-medium text-neutral-100"
                              : "font-medium text-black"
                            : tocOnDark
                              ? "text-neutral-400"
                              : "text-gray-400"
                        }`}
                      >
                        {item.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
              )}
            </div>
          </aside>

          {/* Back to the work: over the title, and from there on it stays under
              the header all the way down, over the scenes too. Its own light
              ground, so it reads on white, on the sky and on charcoal. Where
              there's a margin for the contents list it sits there instead, and
              takes no room in the column. */}
          <Link
            to="/"
            aria-label="Back to all work"
            className="sticky top-[calc(var(--header-h)+12px)] z-20 mb-5 flex size-9 items-center justify-center rounded-full bg-white text-gray-500 shadow-[0_1px_2px_rgba(0,0,0,0.08),0_4px_14px_rgba(0,0,0,0.08)] ring-1 ring-black/5 transition-colors hover:text-[var(--site-accent)] min-[1360px]:-mb-9 min-[1360px]:-ml-52"
          >
            <svg viewBox="0 0 16 16" className="block size-4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M13 8H3.2M7.2 3.8 3 8l4.2 4.2" />
            </svg>
          </Link>

          <header className="border-b border-gray-200 pb-8">
            <p className="ds-eyebrow">
              {project.eyebrow
                ? // The line is all caps, except "iOS", which keeps its brand casing.
                  project.eyebrow.split("iOS").map((part, i) => (
                    <Fragment key={i}>
                      {i > 0 && <span className="normal-case">iOS</span>}
                      {part}
                    </Fragment>
                  ))
                : project.hideClientInHeader
                  ? project.name
                  : `${project.name} · ${project.client}`}
            </p>
            <h1 className="ds-title">{project.title}</h1>
            {project.summary && <p className="ds-lead">{project.summary}</p>}
            {project.website && (
              <a
                href={project.website}
                target="_blank"
                rel="noopener noreferrer"
                className="soft-hover soft-key mt-6 gap-2 font-mono text-xs tracking-widest text-neutral-700 uppercase"
              >
                {new URL(project.website).hostname.replace(/^www\./, "")}{" "}
                <span aria-hidden>↗</span>
              </a>
            )}
          </header>

          {/* pb leaves room for a collaborator's name tag (it hangs below the
              avatars), so it never touches the switch or a dark cover below. */}
          <section id="overview" className="scroll-mt-8 pt-8 pb-6">
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              <div>
                <p className="ds-card-title mb-1">
                  Role
                </p>
                <p className="ds-card-text">{project.role}</p>
              </div>
              {project.team && (
                <div>
                  <p className="ds-card-title mb-1">
                    Team
                  </p>
                  <p className="ds-card-text">{project.team}</p>
                  {project.credits && project.credits.length > 0 && (
                    <CreditAvatars credits={project.credits} />
                  )}
                </div>
              )}
              <div>
                <p className="ds-card-title mb-1">
                  Timeline
                </p>
                <p className="ds-card-text">{project.duration}</p>
              </div>
              <div>
                <p className="ds-card-title mb-1">
                  Tools
                </p>
                <ToolList tools={project.tools} />
              </div>
            </div>

            {/* A dark page starts here, so Impact leads the dark half instead. */}
            {!project.darkPage && impactCards}
          </section>

          <div ref={viewRef} className="scroll-mt-8 pt-8 pb-10">
            <div
              role="group"
              aria-label="How much to show"
              className="seg font-geist-mono text-[12px] tracking-wide uppercase"
            >
              {([
                ["Results", false],
                ["Process", true],
              ] as const).map(([label, on]) => (
                <button
                  key={label}
                  type="button"
                  aria-pressed={process === on}
                  onClick={() => setProcess(on)}
                  className="uppercase"
                >
                  {label}
                </button>
              ))}
            </div>
            {!process && (
              <div className={`mt-8 grid gap-6 sm:grid-cols-2 sm:gap-10 ${project.brief.outcomes ? "md:grid-cols-3 md:gap-8" : ""}`}>
                <div>
                  <h2 className="ds-card-title">Problem</h2>
                  {[project.brief.problem].flat().map((text) => (
                    <p key={text} className="ds-body">{text}</p>
                  ))}
                </div>
                <div>
                  <h2 className="ds-card-title">{project.brief.taskTitle ?? "What I had to do"}</h2>
                  {[project.brief.task].flat().map((text) => (
                    <p key={text} className="ds-body">{text}</p>
                  ))}
                </div>
                {project.brief.outcomes && (
                  // Under the other two in a narrow window, the numbers side by side there.
                  <div className="sm:col-span-2 md:col-span-1">
                    <div className="relative flex items-center gap-1.5">
                      <h2 className="ds-card-title">Results</h2>
                      <InfoTip label="Who the results compare" text={project.brief.outcomes.note} />
                    </div>
                    <dl className="mt-2 grid gap-5 sm:grid-cols-2 sm:gap-10 md:grid-cols-1 md:gap-5">
                      {project.brief.outcomes.items.map((o) => (
                        // The name and its numbers on one line.
                        <div key={o.metric} className="flex flex-wrap content-start gap-x-2">
                          <dt className="ds-body !my-0">{o.metric}</dt>
                          <dd className="ds-body !my-0 whitespace-nowrap">{o.value}</dd>
                          <dd className="ds-body !my-0 w-full">{o.text}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* The memory flow on its sky, edge to edge, sinking into black; the
              black runs on without a break through the You screen scene (it
              builds itself, scrolls on to the skill cards, then deals them one
              by one) into the dark half below. Process opens on the old home
              screen instead, and has the You scene further down, under Progress
              (the "you-build" block). `clip`, not `hidden`: hidden would unpin
              the scene. */}
          {project.heroAnimation === "skill-tags" && process && (
            // Over the contents list, which is dark until the dark half below.
            <div className="relative ml-[calc(50%-50vw)] w-screen overflow-clip bg-[#121416] pt-[80px] pb-[40px] md:pt-[120px] md:pb-[80px]">
              <OldHomeScreen />
            </div>
          )}
          {project.heroAnimation === "skill-tags" && !process && (
            <div className="ml-[calc(50%-50vw)] w-screen overflow-clip bg-[#121416]">
              <MemoryFlow fadeOut label="Logging a memory: 'Had dinner with old friends tonight' is typed, the photo sheet opens and the pictures fly in, a photo of friends at dinner is picked and lands in the chat, the coach replies, and Oxytocin's bar in the header fills up" />
              <MemoriesFlow label="The app's menu: Memories is tapped and its screen slides in, a grid of saved moments; then the Collections tab shows the same memories grouped by neurotransmitter, people and places" />
              <TeamFlow label="The app's menu again: Team is tapped and its Welcome Guide opens, three pages on sharing with other members; then the Team feed, where people post their memories" />
              <YouScreenBuild menu label="The app's menu again: You is tapped and the Level 3 card comes up and fills; then the You screen forms around it, with profile, streaks and molecular balance, and the skill cards are dealt one by one" />
            </div>
          )}

          {/* Impact down, on Dark Matter's charcoal: the page's own components
              follow through the Nadiia variables the wrapper repaints. */}
          <DarkHalf on={!!project.darkPage} onEnter={setTocOnDark}>

          {/* After the overview, so its rule stays right under Role / Team / Timeline. */}
          {project.heroAnimation === "skill-tags" ? (
            // More air between the skill deck and the App Store screenshots.
            !process && <div className="pt-[60px] md:pt-[100px]" />
          ) : project.heroAnimation === "connectiq-time-assign" && project.hero ? (
            // Results only: Process goes straight to the story.
            !process && <div className="pt-8">
              <div className={`overflow-hidden ${FRAME_RADIUS} shadow-[0_2px_4px_rgba(0,0,0,0.04),0_12px_32px_rgba(0,0,0,0.08)] ring-1 ring-black/10`}>
                <TimeAssignHero label="A job's time is set to 8:00 from the time-slot dropdown, then the job moves from To do into In progress" />
              </div>
            </div>
          ) : project.hero && (
            <div className="pt-8">
              <img
                src={project.hero.src}
                alt={project.hero.alt}
                className={`block w-full cursor-none ${FRAME_RADIUS} shadow-[0_2px_4px_rgba(0,0,0,0.04),0_12px_32px_rgba(0,0,0,0.08)] ring-1 ring-black/10`}
                onClick={() => openImage(project.hero!.src)}
                onMouseMove={zoomCursor.onMouseMove}
                onMouseLeave={zoomCursor.onMouseLeave}
              />
            </div>
          )}

          {featuredToggle && <div className="pt-8">{featuredToggle}</div>}

          <section className="py-8">
            {project.darkVisuals
              ? groupVisuals(content).map((group) => {
                  const blocks = group.map(({ block, index, sectionNumber }) => (
                    <Block
                      key={index}
                      block={block}
                      dark
                      sectionNumber={sectionNumber}
                      onImageClick={openImage}
                      zoomCursor={zoomCursor}
                    />
                  ));
                  return isVisual(group[0].block) ? (
                    <Band key={group[0].index}>{blocks}</Band>
                  ) : (
                    <Fragment key={group[0].index}>{blocks}</Fragment>
                  );
                })
              : numberedContent.map(({ block, sectionNumber }, i) => {
                  const rendered = (
                    <Block
                      key={i}
                      block={block}
                      sectionNumber={sectionNumber}
                      onImageClick={openImage}
                      zoomCursor={zoomCursor}
                    />
                  );
                  // A dark page gives every visual more air above and below. The
                  // wrapper's margin collapses with the block's own, so this is a
                  // floor (80px), and anything already roomier keeps its space.
                  return project.darkPage && !TEXT_TYPES.has(block.type) ? (
                    <div key={i} className="my-20">
                      {rendered}
                    </div>
                  ) : (
                    rendered
                  );
                })}
              {/* A dark page closes on Impact instead of opening with it. */}
              {project.darkPage && impactCards}
            </section>
          </DarkHalf>

          {!process && (
            <div className="flex justify-center pt-14">
              <button
                type="button"
                onClick={() => {
                  setProcess(true);
                  viewRef.current?.scrollIntoView();
                }}
                className="soft-hover soft-key cursor-pointer gap-2 font-mono text-xs tracking-widest text-neutral-700 uppercase"
              >
                Read the full process
              </button>
            </div>
          )}
        </div>

        {moreProjects.length > 0 && (
          <section className="py-16">
            <p className="mb-6 text-sm tracking-wide text-gray-400 uppercase">
              More case studies
            </p>
            <div className="flex flex-col gap-8 sm:flex-row">
              {splitIntoColumns(moreProjects).map((column, i) => (
                <div key={i} className="flex flex-1 flex-col gap-8">
                  {column.map((p) => (
                    <WorkGridCard key={p.slug} project={p} titleClassName="text-sm" uniform />
                  ))}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      <span
        aria-hidden
        className={`pointer-events-none fixed z-50 flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 rounded-full bg-[var(--site-accent)] px-4 py-2 text-sm font-normal text-white transition-[transform,opacity] duration-150 ease-out ${
          cursorLabel.visible ? "scale-100 opacity-100" : "scale-75 opacity-0"
        }`}
        style={{
          left: cursorLabel.x,
          top: cursorLabel.y,
        } as React.CSSProperties}
      >
        {cursorLabel.text ?? (
          <>
            <span className="text-base leading-none">+</span>
            Click to zoom
          </>
        )}
      </span>

      {lightboxIndex !== null && (
        <Lightbox
          images={images}
          index={lightboxIndex}
          onNavigate={setLightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}
    </main>
  );
}

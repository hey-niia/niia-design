import { Link } from "react-router-dom";
import type { Project } from "../data/projects";
import { FRAME_RADIUS } from "./ScreenshotFrame";
import { useAutoplayInView } from "../lib/useAutoplayInView";
import KanbanDragCover from "./KanbanDragCover";

// The flat colour along the bottom edge of a cover, so a stretched card can
// grow downward in the same colour (the top of the card doesn't change).
const COVER_EDGE: Record<string, string> = {
  "other-projects": "#d9d9d9",
  hirement: "#b8b4c3",
};

export default function WorkGridCard({
  project,
  titleClassName,
  uniform = false,
  fill = false,
}: {
  project: Project;
  /** Override the title's text size — e.g. a smaller size for a denser grid. */
  titleClassName?: string;
  /** Every card's cover in the same 4:3 box, so cards in a row line up (the
   * "More case studies" grid). Covers fill it; the phone shrinks to fit. */
  uniform?: boolean;
  /** Grow to the height of its column (the last card in a home column), so
   * both columns end on the same line. The cover keeps its top and extends
   * downward in its own edge colour. */
  fill?: boolean;
}) {
  const { slug, name, lastUpdated, screenshots, coverVideo, coverAnimation } = project;
  const cover = screenshots[0];
  // The year: a card's own override (its meta line's last part) wins.
  const year = project.cardMeta?.split("·").pop()?.trim() || lastUpdated;
  const cardLine =
    project.cardLine ?? project.summary.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? project.summary;
  const videoRef = useAutoplayInView<HTMLVideoElement>();

  return (
    <Link to={`/work/${slug}`} className={fill ? "flex h-full flex-col" : "block"}>
      <div
        style={
          slug === "ios-app"
            ? // The Matter card: the app's coaching screen on a dusk sky.
              {
                backgroundImage: "url(/projects/ios-app/cover-bg.webp)",
                backgroundSize: "cover",
                backgroundPosition: "center",
              }
            : fill && COVER_EDGE[slug]
              ? { backgroundColor: COVER_EDGE[slug] }
              : undefined
        }
        className={`${
          uniform
            ? `relative aspect-[4/3] overflow-hidden ${slug === "ios-app" ? "flex justify-center py-8" : ""}`
            : slug === "ios-app"
              ? "flex justify-center p-10"
              : ""
        } ${fill ? "flex-1" : ""}`}
      >
        {coverAnimation === "connectiq-kanban" ? (
          <KanbanDragCover label={cover.alt} />
        ) : coverAnimation === "matter-flow" ? (
          // A still of the coaching screen (no animation on the card).
          <img
            src="/projects/ios-app/cover-screen.webp"
            alt={cover.alt}
            className={`${FRAME_RADIUS} ${uniform ? "h-full w-auto" : ""}`}
            style={uniform ? undefined : { width: 200, maxWidth: "100%" }}
          />
        ) : coverVideo ? (
          <video
            ref={videoRef}
            src={coverVideo}
            poster={cover.src}
            aria-label={cover.alt}
            autoPlay
            loop
            muted
            playsInline
            className={FRAME_RADIUS}
            style={{ width: 200, maxWidth: "100%" }}
          />
        ) : (
          <img
            src={cover.src}
            alt={cover.alt}
            className={
              uniform
                ? "absolute inset-0 h-full w-full object-cover"
                : slug === "ios-app"
                  ? "w-4/5"
                  : "w-full"
            }
          />
        )}
      </div>
      {/* Caption after amberlle.com: the name and the year on one line, then
          one plain line about the project. No tags. */}
      <div className="mt-2.5">
        <div className="flex items-baseline justify-between gap-4">
          <p className={`t-card-title ds-card-title ${titleClassName ?? ""}`}>{name}</p>
          <p className="t-card-meta ds-card-year shrink-0">{year}</p>
        </div>
        {cardLine && <p className="ds-card-text mt-1">{cardLine}</p>}
      </div>
    </Link>
  );
}

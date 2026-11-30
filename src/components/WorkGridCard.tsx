import { Link } from "react-router-dom";
import type { Project } from "../data/projects";
import { FRAME_RADIUS } from "./ScreenshotFrame";
import { useAutoplayInView } from "../lib/useAutoplayInView";
import FlowAnimation from "./FlowAnimation";
import KanbanDragCover from "./KanbanDragCover";

export default function WorkGridCard({
  project,
  titleClassName,
  uniform = false,
}: {
  project: Project;
  /** Override the title's text size — e.g. a smaller size for a denser grid. */
  titleClassName?: string;
  /** Every card's cover in the same 4:3 box, so cards in a row line up (the
   * "More case studies" grid). Covers fill it; the phone shrinks to fit. */
  uniform?: boolean;
}) {
  const { slug, name, lastUpdated, screenshots, coverVideo, coverAnimation } = project;
  const cover = screenshots[0];
  // The year: a card's own override (its meta line's last part) wins.
  const year = project.cardMeta?.split("·").pop()?.trim() || lastUpdated;
  const cardLine =
    project.cardLine ?? project.summary.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? project.summary;
  const videoRef = useAutoplayInView<HTMLVideoElement>();

  return (
    <Link to={`/work/${slug}`} className="block">
      <div
        className={
          uniform
            ? `relative aspect-[4/3] overflow-hidden ${slug === "ios-app" ? "flex justify-center bg-[#36383b] py-8" : ""}`
            : slug === "ios-app"
              ? "flex justify-center bg-[#36383b] p-10"
              : undefined
        }
      >
        {coverAnimation === "connectiq-kanban" ? (
          <KanbanDragCover label={cover.alt} />
        ) : coverAnimation === "matter-flow" ? (
          uniform ? (
            // As tall as the box allows, at the phone's own shape.
            <div className="h-full" style={{ aspectRatio: "200 / 434" }}>
              <FlowAnimation alt={cover.alt} maxWidth={9999} compact />
            </div>
          ) : (
            // Same width the screen recording had.
            <FlowAnimation alt={cover.alt} maxWidth={200} compact />
          )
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

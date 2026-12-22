import type { CSSProperties } from "react";

/** The comments' red, dark enough for white text. */
const RED = "#cf4b2c";
const POP = "cubic-bezier(0.34, 1.4, 0.64, 1)";
const GLIDE = "cubic-bezier(0.45, 0, 0.15, 1)";
const WIDTH = "min(250px, 100vw - 32px)";
/** How long the cursor travels, and when on its way the comment opens, in ms. */
const TRAVEL = 850;
const OPENS = 700;

export type Comment = {
  /** Where the cursor points: a share of the frame's width and height. */
  x: number;
  y: number;
  text: string;
  /** Over the cursor instead of under it: for the bottom of the frame. */
  above?: boolean;
};

/**
 * Someone's cursor leaving comments, as in Figma: it glides from one place to
 * the next, and there a bubble with their name opens beside it. `active` is
 * the comment it's at (-1: not there yet). Put it in a positioned box whose
 * middle is the middle of the frame; `frame` is that frame's size, in CSS.
 */
export default function CommentCursor({
  name,
  comments,
  active,
  frame,
}: {
  name: string;
  comments: Comment[];
  active: number;
  frame: { w: string; h: string };
}) {
  const dx = (c: Comment) => `${frame.w} * ${(c.x - 0.5).toFixed(4)}`;
  const dy = (c: Comment) => `${frame.h} * ${(c.y - 0.5).toFixed(4)}`;
  const here = comments[Math.max(0, active)];
  const away = active < 0;

  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      <ul>
        {comments.map((c, i) => {
          const open = i === active;
          const style: CSSProperties = {
            width: WIDTH,
            // Beside the cursor, but never past the window's edge.
            left: `min(calc(50% + ${dx(c)} + 18px), calc(100% - ${WIDTH} - 16px))`,
            ...(c.above
              ? { bottom: `calc(50% - (${dy(c)}) + 8px)`, borderBottomLeftRadius: 4, transformOrigin: "0 100%" }
              : { top: `calc(50% + ${dy(c)} + 27px)`, borderTopLeftRadius: 4, transformOrigin: "0 0" }),
            background: RED,
            opacity: open ? 1 : 0,
            transform: open ? "none" : "scale(0.6)",
            transition: open
              ? `transform 420ms ${POP} ${OPENS}ms, opacity 160ms ease ${OPENS}ms`
              : "transform 200ms ease, opacity 140ms ease",
          };
          return (
            <li
              key={c.text}
              className="absolute rounded-[20px] px-4 pt-2.5 pb-3 text-white shadow-[0_8px_24px_rgba(0,0,0,0.35)] motion-reduce:!transition-none"
              style={style}
            >
              <p className="text-[12px] leading-[18px] text-white/75">{name}</p>
              <p className="text-[14px] leading-[20px] font-medium text-balance">{c.text}</p>
            </li>
          );
        })}
      </ul>
      <svg
        viewBox="0 0 30 30"
        aria-hidden
        className="absolute top-1/2 left-1/2 size-[30px] motion-reduce:!transition-none"
        style={{
          // Its tip is 5px into the picture. It comes in from the lower right.
          transform: `translate(calc(${dx(here)} - 5px + ${away ? "120px" : "0px"}), calc(${dy(here)} - 5px + ${away ? "160px" : "0px"}))`,
          opacity: away ? 0 : 1,
          transition: `transform ${TRAVEL}ms ${GLIDE}, opacity 250ms ease`,
          filter: "drop-shadow(0 2px 4px rgba(0, 0, 0, 0.3))",
        }}
        strokeLinejoin="round"
      >
        <path d="M6 6 24.5 13 16.3 16.3 13 24.5Z" fill="#fff" stroke="#fff" strokeWidth="6" />
        <path d="M6 6 24.5 13 16.3 16.3 13 24.5Z" fill={RED} stroke={RED} strokeWidth="2" />
      </svg>
    </div>
  );
}

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";

/**
 * Home-page cover for the experiments: Brick, drawn live in its yellow, blue
 * and red look. A cursor jots "Buy shoes" on the empty page, drags it into
 * "Run a marathon", then opens the calendar, where the new step is already a
 * planned brick. The calendar zooms out from days to three months of bricks;
 * then back to the checklist, and around again.
 *
 * The stage is 960 wide and as tall as the cover (it stretches to the end of
 * its column), and everything is centred in that height. It plays while on
 * screen; reduced motion shows the checklist, still.
 */

const W = 960;
const EASE = "cubic-bezier(0.45, 0, 0.2, 1)";
const DRAG_EASE = "cubic-bezier(0.65, 0, 0.35, 1)";
const SETTLE_EASE = "cubic-bezier(0.2, 0.8, 0.2, 1)";
const UI_SHADOW = "0 4px 14px rgba(60, 50, 40, 0.06)";
const MONO = '"Geist Mono", ui-monospace, monospace';

type Step = { text: string; due?: string };
/** A brick on the calendar: the day's column (0 = Tue 24), and what it says. */
type Brick = [day: number, text: string];
type Goal = {
  name: string;
  head: string;
  ink: string;
  box: string;
  steps: Step[];
  bricks: Brick[];
};

const GOALS: Goal[] = [
  {
    name: "Speak Spanish",
    head: "#f2a72e",
    ink: "#5f4010",
    box: "#b07a1e",
    steps: [
      { text: "Book a lesson" },
      { text: "Finish chapter 4" },
      { text: "Tandem call with Lucía" },
      { text: "Subjunctive exercises" },
      { text: "DELE mock exam" },
    ],
    bricks: [[0, "Lesson"], [1, "Podcast"], [3, "Chapter 3"], [5, "Chapter 4"], [7, "Tandem"], [9, "DELE"]],
  },
  {
    name: "Run a marathon",
    head: "#6a8fc5",
    ink: "#22395c",
    box: "#4d6c9c",
    steps: [
      { text: "Long run 26k", due: "Nov 28" },
      { text: "Plan the taper" },
      { text: "Strength session" },
    ],
    bricks: [[0, "Tempo"], [2, "Intervals"], [3, "Easy 8k"], [4, "Long run"], [7, "Taper"], [8, "Strength"]],
  },
  {
    name: "Launch my studio",
    head: "#e0462b",
    ink: "#5e1509",
    box: "#a5331f",
    steps: [
      { text: "Send proposal", due: "Nov 27" },
      { text: "Write About page" },
      { text: "Call with Nordlicht", due: "Nov 28" },
      { text: "Finish case study" },
      { text: "Newsletter #2" },
      { text: "Send the invoice" },
    ],
    bricks: [[0, "Pricing"], [1, "Photos"], [3, "Proposal"], [4, "Nordlicht"], [6, "Case study"], [9, "Invoice"]],
  },
];

/* Checklist geometry, in stage px. `top` is where the centred group starts. */
const SIDE = 40;
const GAP = 16;
const COL = (W - SIDE * 2 - GAP * 2) / 3;
const colX = (i: number) => SIDE + i * (COL + GAP);
const BAR_H = 44;
const CARDS_Y = BAR_H + 40; // from `top`
const HEAD_H = 58;
const PAD = 14;
const ROW = 56;
const rowY = (i: number) => HEAD_H + PAD + i * ROW;
const cardH = (rows: number) => rowY(rows) + PAD;
const GROUP_H = CARDS_Y + cardH(Math.max(...GOALS.map((g) => g.steps.length)) + 1);

/* The note being written, and the goal and row it ends up in. */
const NOTE = "Buy shoes";
const TARGET = 1;
const TARGET_ROW = GOALS[TARGET].steps.length;
const NOTE_BOX = { w: 168, h: 44, pad: 10 };
const NOTE_AT = { x: 396, y: 484 }; // from `top`
const SLOT_AT = {
  x: colX(TARGET) + 20 - NOTE_BOX.pad,
  y: CARDS_Y + rowY(TARGET_ROW) + (ROW - NOTE_BOX.h) / 2,
};
/** Where the cursor holds the note, in the note's own px. */
const GRAB = { x: 92, y: 26 };

/* Checklist / Calendar switch: two equal halves, so the pill can slide. */
const TAB_W = 112;
const tabX = (i: number) => W / 2 + (i === 0 ? -TAB_W / 2 : TAB_W / 2);

/* Calendar geometry. Friday 27 November is "today". */
const DAYS = ["T24", "W25", "T26", "F27", "S28", "S29", "M30", "T1", "W2", "T3"];
const DAY = W / DAYS.length;
const TODAY = 3;
const DATES_Y = BAR_H + 18; // from `top`
const LANES_Y = DATES_Y + 58;
const NEW_BRICK: Brick = [5, NOTE];

/* Zoomed out: each day is a sliver, today sits a little right of centre, and
   the weeks before and after slide in as stacks of small bricks. */
const FAR_DAY = 12;
const FAR_TODAY_X = 600;
const dayX = (day: number, far: boolean) => (far ? FAR_TODAY_X + (day - TODAY) * FAR_DAY : day * DAY);
const FAR_FROM = -47;
const FAR_TO = 33;
const MONTHS = [
  { name: "October", labelDay: -46.5, day: -54 },
  { name: "November", labelDay: -23, day: -23 },
  { name: "December", labelDay: 7, day: 7 },
];
const WEEKENDS = Array.from({ length: 12 }, (_, k) => 4 + (k - 7) * 7);
const ZOOM_MS = 1300;
const zoomMove = (...props: string[]) => props.map((p) => `${p} ${ZOOM_MS}ms ${EASE}`).join(", ");
/** Made-up history and plans outside the ten days: [day, how many bricks]. The
 * same every time; each goal has its own rhythm, and plans thin out. */
const FAR_BRICKS = GOALS.map((_, g) => {
  const out: [day: number, count: number][] = [];
  for (let d = FAR_FROM; d <= FAR_TO; d++) {
    if (d >= 0 && d < DAYS.length) continue;
    const n = Math.abs(Math.sin((d + 60) * 12.9898 + g * 78.233) * 43758.5453) % 1;
    const count = d < 0 ? Math.floor(n * 4.4) - (g === 1 ? 1 : 0) : n > 0.62 ? 1 : 0;
    if (count > 0) out.push([d, count]);
  }
  return out;
});

type Phase =
  | "rest" | "toPage" | "click" | "type" | "typed" | "reach" | "press" | "lift" | "drag" | "open" | "drop"
  | "toCalendar" | "pressCalendar" | "calendar" | "look" | "zoom" | "far" | "toChecklist" | "pressChecklist" | "back";
/** [phase, ms, letters written so far]. Loops. */
const TIMELINE: [Phase, number, number][] = [
  ["rest", 900, 0],
  ["toPage", 800, 0],
  ["click", 420, 0],
  ...Array.from(NOTE, (_, i): [Phase, number, number] => ["type", i === 2 ? 170 : 95, i + 1]),
  ["typed", 420, NOTE.length],
  ["reach", 420, NOTE.length],
  ["press", 150, NOTE.length],
  ["lift", 220, NOTE.length],
  ["drag", 300, NOTE.length],
  ["open", 560, NOTE.length], // a row opens for it while it is still moving
  ["drop", 520, NOTE.length],
  ["toCalendar", 850, NOTE.length],
  ["pressCalendar", 150, NOTE.length],
  ["calendar", 900, NOTE.length],
  ["look", 1700, 0],
  ["zoom", ZOOM_MS + 100, 0],
  ["far", 1700, 0],
  ["toChecklist", 800, 0],
  ["pressChecklist", 150, 0],
  ["back", 700, 0],
];
const is = (p: Phase, ...list: Phase[]) => list.includes(p);

const place = (x: number, y: number, w: number, h: number): CSSProperties => ({
  position: "absolute",
  left: x,
  top: y,
  width: w,
  height: h,
});

function Box({ color }: { color: string }) {
  return (
    <span
      className="h-6 w-6 shrink-0 rounded-[6px] border-2"
      style={{ borderColor: color, transition: "border-color 250ms ease" }}
    />
  );
}

export default function BrickCover({ label }: { label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [{ scale, height }, setSize] = useState({ scale: 0.65, height: 720 });
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [i, setI] = useState(0);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      const s = el.clientWidth / W;
      if (s) setSize({ scale: s, height: el.clientHeight / s });
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const running = visible && !reduced;
  useEffect(() => {
    if (!running) return;
    const t = window.setTimeout(() => setI((n) => (n + 1) % TIMELINE.length), TIMELINE[i][1]);
    return () => window.clearTimeout(t);
  }, [running, i]);

  const [phase, , letters] = TIMELINE[i];
  const top = Math.max((height - GROUP_H) / 2, 24);

  const writing = is(phase, "click", "type");
  const held = is(phase, "lift", "drag", "open");
  const moving = is(phase, "drag", "open");
  const landed = is(phase, "drop", "toCalendar", "pressCalendar", "calendar");
  const roomMade = phase === "open" || landed;
  const calendar = is(phase, "calendar", "look", "zoom", "far", "toChecklist", "pressChecklist");
  // Stays zoomed out while the calendar fades away, and resets unseen.
  const far = is(phase, "zoom", "far", "toChecklist", "pressChecklist", "back");
  const hasNote = writing || letters > 0;

  const noteAt = moving || landed ? SLOT_AT : NOTE_AT;
  const noteLift = held ? -5 : 0;

  const tab = { y: top + BAR_H / 2 + 6 };
  const cursor = is(phase, "rest", "back")
    ? { x: 210, y: top + GROUP_H - 24 }
    : is(phase, "toPage", "click", "type", "typed")
      ? { x: NOTE_AT.x + 26, y: top + NOTE_AT.y + 34 }
      : is(phase, "reach", "press") || held || phase === "drop"
        ? { x: noteAt.x + GRAB.x, y: top + noteAt.y + noteLift + GRAB.y }
        : is(phase, "toCalendar", "pressCalendar", "calendar")
          ? { x: tabX(1) + 14, y: tab.y }
          : is(phase, "look", "zoom", "far")
            ? { x: 640, y: top + LANES_Y + 250 }
            : { x: tabX(0) + 14, y: tab.y };
  const cursorMove = moving
    ? `transform 820ms ${DRAG_EASE}`
    : is(phase, "lift", "drop")
      ? `transform 260ms ${SETTLE_EASE}`
      : phase === "reach"
        ? `transform 380ms ${EASE}`
        : `transform 760ms ${EASE}`;
  const pressed = is(phase, "press", "pressCalendar", "pressChecklist") || held;

  const laneH = (height - top - LANES_Y) / GOALS.length;

  const brick = (g: Goal, [day, text]: Brick, order: number, isNew = false) => {
    const planned = day > TODAY;
    return (
      <span
        key={text}
        className="flex items-center overflow-hidden pl-1.5 text-[14px] font-semibold whitespace-nowrap"
        style={{
          ...place(dayX(day, far) + (far ? 1 : 5), 56, far ? FAR_DAY - 2 : DAY - 8, far ? 18 : 36),
          borderRadius: far ? 2 : 5,
          background: planned ? `color-mix(in srgb, ${g.head} 22%, #f7f5f0)` : g.head,
          color: planned ? `color-mix(in srgb, ${g.ink} 78%, ${g.head})` : g.ink,
          border: planned ? `${far ? 1 : 1.5}px dashed color-mix(in srgb, ${g.head} 70%, #f7f5f0)` : undefined,
          opacity: calendar ? 1 : 0,
          transform: calendar ? "none" : isNew ? "translateY(-26px) scale(1.12)" : "translateY(6px)",
          transition: far
            ? `opacity 160ms ease, ${zoomMove("left", "width", "height", "border-radius")}`
            : calendar
            ? `opacity 260ms ease ${order}ms, transform ${isNew ? 460 : 320}ms ${SETTLE_EASE} ${order}ms`
            : "opacity 160ms ease, transform 0ms linear 200ms",
        }}
      >
        <span style={{ opacity: far ? 0 : 1, transition: far ? "opacity 350ms ease" : undefined }}>{text}</span>
      </span>
    );
  };

  return (
    <div ref={ref} role="img" aria-label={label} className="relative h-full w-full overflow-hidden bg-[#f7f5f0]">
      <div
        aria-hidden
        className="absolute top-0 left-0 text-[#1d1d1b] select-none"
        style={{
          width: W,
          height,
          transform: `scale(${scale})`,
          transformOrigin: "0 0",
          fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif",
        }}
      >
        {/* Calendar */}
        <div className="absolute inset-0" style={{ opacity: calendar ? 1 : 0, transition: "opacity 280ms ease" }}>
          <p className="absolute text-[22px] leading-[44px] font-medium" style={{ left: 20, top }}>
            {["November ’26", "Oct – Dec ’26"].map((t, n) => (
              <span
                key={t}
                className="absolute whitespace-nowrap"
                style={{ opacity: far === (n === 1) ? 1 : 0, transition: far ? "opacity 400ms ease 400ms" : undefined }}
              >
                {t}
              </span>
            ))}
          </p>
          {MONTHS.map((m) => (
            <p
              key={m.name}
              className="absolute text-[15px] leading-[22px] text-[#8d8a82]"
              style={{
                left: Math.max(dayX(m.labelDay, far), far ? 14 : -400) + 8,
                top: top + DATES_Y + 24,
                fontFamily: MONO,
                opacity: far ? 1 : 0,
                transition: far ? `${zoomMove("left")}, opacity 500ms ease 600ms` : undefined,
              }}
            >
              {m.name}
            </p>
          ))}
          {DAYS.map((d, n) => (
            <div
              key={d}
              className="text-center text-[15px] leading-[22px]"
              style={{
                ...place(dayX(n, far), top + DATES_Y, far ? FAR_DAY : DAY, 50),
                opacity: far ? 0 : 1,
                transition: far ? `${zoomMove("left", "width")}, opacity 350ms ease` : undefined,
                fontFamily: MONO,
                color: n === TODAY ? "#1d1d1b" : "#8d8a82",
                fontWeight: n === TODAY ? 600 : 400,
              }}
            >
              <span className="block text-[12px] opacity-70">{d[0]}</span>
              {d.slice(1)}
            </div>
          ))}
          {GOALS.map((g, n) => (
            <div
              key={g.name}
              className="border-t border-[#dcd9d0]"
              style={{
                ...place(0, top + LANES_Y + n * laneH, W, laneH),
                background: `color-mix(in srgb, ${g.head} 7%, #f7f5f0)`,
              }}
            >
              {/* Day lines, which give way to month lines, and the weekends a
                  shade darker */}
              {DAYS.map((d, k) => (
                <div
                  key={d}
                  className="absolute inset-y-0 w-px bg-[rgba(60,50,40,0.09)]"
                  style={{
                    left: dayX(k, far),
                    opacity: far ? 0 : 1,
                    transition: far ? `${zoomMove("left")}, opacity 700ms ease 200ms` : undefined,
                  }}
                />
              ))}
              {MONTHS.map((m) => (
                <div
                  key={m.name}
                  className="absolute inset-y-0 w-px bg-[rgba(60,50,40,0.16)]"
                  style={{
                    left: dayX(m.day, far),
                    opacity: far ? 1 : 0,
                    transition: far ? `${zoomMove("left")}, opacity 500ms ease 400ms` : undefined,
                  }}
                />
              ))}
              {WEEKENDS.map((d) => (
                <div
                  key={d}
                  className="absolute inset-y-0 bg-[rgba(60,50,40,0.045)]"
                  style={{
                    left: dayX(d, far),
                    width: (far ? FAR_DAY : DAY) * 2,
                    transition: far ? zoomMove("left", "width") : undefined,
                  }}
                />
              ))}
              <p
                className="absolute top-[20px] left-[6px] flex items-center gap-2.5 rounded-[5px] px-2 text-[14px] leading-[22px] tracking-[0.06em] uppercase"
                style={{ fontFamily: MONO, background: `color-mix(in srgb, ${g.head} 7%, #f7f5f0)` }}
              >
                <span className="h-3 w-3 rounded-[3px]" style={{ background: g.head }} />
                {g.name}
              </p>
              {FAR_BRICKS[n].flatMap(([d, count]) =>
                Array.from({ length: count }, (_, k) => (
                  <span
                    key={`${d}-${k}`}
                    style={{
                      ...place(
                        dayX(d, far) + (far ? 1 : 5),
                        56 + k * (far ? 21 : 40),
                        far ? FAR_DAY - 2 : DAY - 8,
                        far ? 18 : 36,
                      ),
                      borderRadius: far ? 2 : 5,
                      background: d > TODAY ? `color-mix(in srgb, ${g.head} 22%, #f7f5f0)` : g.head,
                      border: d > TODAY ? `1px dashed color-mix(in srgb, ${g.head} 70%, #f7f5f0)` : undefined,
                      transition: far ? zoomMove("left", "top", "width", "height", "border-radius") : undefined,
                    }}
                  />
                )),
              )}
              {g.bricks.map((b, k) => brick(g, b, 80 + n * 50 + k * 35))}
              {n === TARGET && brick(g, NEW_BRICK, 620, true)}
            </div>
          ))}
          {/* Now */}
          <div
            className="absolute w-[2px] bg-[#1d1d1b]/45"
            style={{
              left: dayX(TODAY + 1, far) - (far ? 1 : 2),
              top: top + LANES_Y,
              bottom: 0,
              transition: far ? zoomMove("left") : undefined,
            }}
          />
        </div>

        {/* Checklist */}
        <div className="absolute inset-0" style={{ opacity: calendar ? 0 : 1, transition: "opacity 240ms ease" }}>
          {GOALS.map((g, n) => {
            const extra = n === TARGET && roomMade ? 1 : 0;
            const rows = g.steps.length + extra;
            return (
              <div
                key={g.name}
                className="overflow-hidden rounded-[14px] border border-[#d5d3c9] bg-white shadow-[0_10px_28px_rgba(60,50,40,0.08)]"
                style={{
                  ...place(colX(n), top + CARDS_Y, COL, cardH(rows + 1)),
                  transition: `height 320ms ${EASE}`,
                }}
              >
                <p
                  className="px-5 text-[19px] font-semibold"
                  style={{ height: HEAD_H, lineHeight: `${HEAD_H}px`, background: g.head, color: g.ink }}
                >
                  {g.name}
                </p>
                {g.steps.map((s, k) => (
                  <div
                    key={s.text}
                    className="flex items-center gap-3 pr-3 pl-5 text-[17px] whitespace-nowrap"
                    style={place(0, rowY(k) - 1, COL - 2, ROW)}
                  >
                    <Box color={g.box} />
                    {s.text}
                    {s.due && (
                      <span
                        className="ml-auto rounded-full bg-[#f5f3f0] px-2 text-[12px] leading-[20px] text-[#c4483a]"
                        style={{ fontFamily: MONO }}
                      >
                        {s.due}
                      </span>
                    )}
                  </div>
                ))}
                <div
                  className="flex items-center gap-3 pl-5 text-[17px] text-[#b5b2a9]"
                  style={{ ...place(0, rowY(rows) - 1, COL - 2, ROW), transition: `top 320ms ${EASE}` }}
                >
                  <span className="w-6 text-center">+</span>
                  Add a step
                </div>
              </div>
            );
          })}

          {/* The note: written on the page, then carried into its goal */}
          {hasNote && (
            <div
              className="flex items-center gap-3 rounded-[10px] text-[17px] whitespace-nowrap"
              style={{
                ...place(0, top, NOTE_BOX.w, NOTE_BOX.h),
                paddingLeft: NOTE_BOX.pad,
                transform: `translate(${noteAt.x}px, ${noteAt.y + noteLift}px)`,
                background: held ? "#fff" : "rgba(255, 255, 255, 0)",
                boxShadow: held ? "0 14px 30px rgba(60, 50, 40, 0.18)" : "0 0 0 rgba(60, 50, 40, 0)",
                transition: `transform ${moving ? `820ms ${DRAG_EASE}` : `260ms ${SETTLE_EASE}`}, background 200ms ease, box-shadow 200ms ease`,
              }}
            >
              <Box color={landed ? GOALS[TARGET].box : "#8d8a82"} />
              <span className="flex items-center">
                {NOTE.slice(0, letters)}
                {writing && <span className="ml-px h-[22px] w-[1.5px] bg-[#1d1d1b]" />}
              </span>
            </div>
          )}
        </div>

        {/* Checklist / Calendar, and the colour-look button */}
        <div
          className="box-content flex rounded-[12px] border border-[#dcd9d0] bg-white text-[17px] font-semibold"
          style={{ ...place(W / 2 - TAB_W - 5, top, TAB_W * 2 + 8, BAR_H - 2), boxShadow: UI_SHADOW }}
        >
          <span
            className="rounded-[8px] bg-[#efeeeb]"
            style={{
              ...place(4, 4, TAB_W, BAR_H - 10),
              transform: `translateX(${calendar ? TAB_W : 0}px)`,
              transition: `transform 300ms ${EASE}`,
            }}
          />
          {["Checklist", "Calendar"].map((t, n) => (
            <span
              key={t}
              className="text-center"
              style={{
                ...place(4 + n * TAB_W, 0, TAB_W, BAR_H - 2),
                lineHeight: `${BAR_H - 2}px`,
                color: calendar === (n === 1) ? "#1d1d1b" : "#8d8a82",
                transition: "color 200ms ease",
              }}
            >
              {t}
            </span>
          ))}
        </div>
        <div
          className="absolute flex items-center gap-[3px] rounded-[12px] border border-[#dcd9d0] bg-white px-3.5"
          style={{ top, right: SIDE, height: BAR_H, boxShadow: UI_SHADOW }}
        >
          {GOALS.map((g) => (
            <span key={g.name} className="h-[15px] w-[10px] rounded-[2px]" style={{ background: g.head }} />
          ))}
        </div>

        {!reduced && (
          <div
            className="absolute top-0 left-0"
            style={{ transform: `translate(${cursor.x}px, ${cursor.y}px)`, transition: cursorMove }}
          >
            <svg
              width="27"
              height="33"
              viewBox="0 0 18 22"
              className="drop-shadow-[0_2px_3px_rgba(0,0,0,0.25)]"
              style={{
                transform: `scale(${pressed ? 0.88 : 1})`,
                transformOrigin: "1px 1px",
                transition: "transform 140ms ease",
              }}
            >
              <path
                d="M1.5 1.2v16.3l4.1-3.9 2.7 6.3 2.9-1.2-2.7-6.2h5.7z"
                fill="#1d1d1b"
                stroke="#fff"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        )}
      </div>
    </div>
  );
}

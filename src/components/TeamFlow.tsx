import { useCallback, useRef, useState, type CSSProperties } from "react";
import { cq, rise, sine, span, STAGGER, ZOOM } from "../lib/appScreen";
import MenuScene from "./MenuScene";
import SceneCaption from "./SceneCaption";
import ScreenTap from "./ScreenTap";

/**
 * The Neuroscience App case study's Team scene, right after Memories. It plays
 * on scroll, and backwards on the way up:
 *
 * 1. The app's menu again, where Team is tapped (MenuScene).
 * 2. The Welcome Guide, a page at a time: the page's picture builds itself
 *    from its pieces, its text comes up under it. The header and the dots stay.
 *    The last page has two steps (ShareChoice): "Your data is private", then
 *    "You choose what to share".
 * 3. "Have a look around" is tapped: the guide goes down off the feed, the
 *    posts rise, and the feed scrolls on to the second one.
 *
 * Cut from Niia's frames (Production UI: three of the Welcome Guide screens,
 * "posted", "posted - scrolled") into team/. The feed leaves out the post
 * between these two, which has the first one's text again.
 */
const DIR = "/projects/ios-app/team";

/** A piece of a guide page's picture: where it is on the screen, in points. */
type Piece = { src: string; x: number; y: number; w: number; fade?: boolean };
// The picture's box starts here on every page.
const at = (src: string, x: number, y: number, w: number): Piece => ({ src, x: 24 + x, y: 132 + y, w });
/** The first two pages' pieces, in the order they come up. */
const GUIDE: Piece[][] = [
  [
    at("guide-1-jack", 97.9, 0, 212.4),
    at("guide-1-sam", 10.8, 30.5, 212.4),
    at("guide-1-kristen", 124.6, 130.4, 218.3),
  ],
  [
    at("guide-2-reflect", 113.7, 13.3, 132.6),
    at("guide-2-connect", 107.2, 77.3, 145.6),
    at("guide-2-try", 78.7, 142.3, 202.6),
    { ...at("guide-2-not", 69, 219, 210), fade: true },
  ],
];
const LAST = GUIDE.length; // ShareChoice
const PIECE_STAGGER = 160;

/** The feed: three posts, and how far it scrolls: past the second, until the
 *  third (its picture is cut at the bottom) shows with the friends in its photo. */
const HEADER_H = 137; // the title, then the tabs, which stay put
const FADE = 16; // how far under the header the posts fade out
const POSTS = [
  { src: "post-1", y: 153 },
  { src: "post-2", y: 734 },
  { src: "post-3", y: 1355 },
];
const FEED_SCROLL = POSTS[2].y - 424;

/** Where each shot starts, as part of the whole scroll: the two pages, the
 *  last page's two steps, the tap, the feed. */
const STARTS = [0, 0.347, 0.458, 0.575, 0.689, 0.726];
const SHARE = LAST + 1;
const TAP = SHARE + 1;
const FEED = TAP + 1;
const FEED_MOVE = [0.777, 0.984];

export default function TeamFlow({ label }: { label: string }) {
  const [shot, setShot] = useState(0);
  const feed = useRef<HTMLDivElement>(null);

  const onProgress = useCallback((p: number) => {
    let i = STARTS.length - 1;
    while (p < STARTS[i]) i--;
    setShot(i);
    if (feed.current) feed.current.style.transform = `translateY(${cq(-FEED_SCROLL * sine(span(p, FEED_MOVE)))})`;
  }, []);

  const page = Math.min(shot, LAST);
  const inFeed = shot >= FEED;

  return (
    <MenuScene
      label={label}
      from="Memories"
      to="Team"
      name="Social onboarding"
      pace={0.654}
      onProgress={onProgress}
      // Pulled up, like Memories: no long black gap above the menu.
      className="mt-[calc(230px-var(--phone-h)/1.8)] h-[775vh] md:h-[605vh]"
    >
      {(open) => (
        <>
          {/* Past the guide it's no longer the onboarding: this name takes over. */}
          <SceneCaption text="Social" show={inFeed} />
          {/* The feed, fading out under its header as in Memories. */}
          <div
            className="absolute inset-x-0 bottom-0 overflow-hidden"
            style={{ top: cq(HEADER_H), maskImage: `linear-gradient(transparent, #000 ${cq(FADE)})` }}
          >
            <div ref={feed} className="absolute inset-x-0" style={{ top: cq(-HEADER_H) }}>
              {POSTS.map((post, i) => (
                <img
                  key={post.src}
                  src={`${DIR}/${post.src}.webp`}
                  alt=""
                  className="absolute left-0 w-full max-w-none"
                  style={{ top: cq(post.y), ...rise(inFeed, 150 + (i + 1) * STAGGER) }}
                />
              ))}
            </div>
          </div>
          <img src={`${DIR}/header.webp`} alt="" className="absolute left-0 w-full" style={{ top: cq(49) }} />
          <img src={`${DIR}/tabs.webp`} alt="" className="absolute max-w-none" style={{ left: cq(24), top: cq(109), width: cq(221), ...rise(inFeed, 150) }} />
          <img
            src={`${DIR}/new-post.webp`}
            alt=""
            className="absolute max-w-none"
            style={{ left: cq(126.5), top: cq(783), width: cq(140), ...rise(inFeed, 500) }}
          />

          {/* The Welcome Guide over it, a sheet that goes down in the end. */}
          <div
            className="absolute inset-0 bg-[#121517]"
            style={{ transform: inFeed ? "translateY(101%)" : "none", transition: `transform 650ms ${ZOOM}` }}
          >
            {GUIDE.map((pieces, k) => {
              const shown = open && page >= k;
              return (
                // A page that's done fades as one, so its cards never show through each other.
                <div
                  key={k}
                  className="absolute inset-0"
                  style={{ opacity: page > k ? 0 : 1, transition: "opacity 250ms ease" }}
                >
                  {pieces.map((c, i) => (
                    <img
                      key={c.src}
                      src={`${DIR}/${c.src}.webp`}
                      alt=""
                      className="absolute max-w-none"
                      style={{
                        left: cq(c.x),
                        top: cq(c.y),
                        width: cq(c.w),
                        maskImage: c.fade ? "linear-gradient(rgb(0 0 0 / .6), transparent)" : undefined,
                        ...pieceIn(shown, 200 + i * PIECE_STAGGER),
                      }}
                    />
                  ))}
                  <img
                    src={`${DIR}/text-${k + 1}.webp`}
                    alt=""
                    className="absolute max-w-none"
                    style={{ left: cq(24), top: cq(476), width: cq(345), ...pieceIn(shown, 350) }}
                  />
                </div>
              );
            })}

            <ShareChoice shown={page === LAST} sharing={shot >= SHARE} />

            {/* The first page has nowhere to go back to. */}
            {["guide-header-first", "guide-header"].map((h, i) => (
              <img
                key={h}
                src={`${DIR}/${h}.webp`}
                alt=""
                className="absolute left-0 w-full"
                style={{ top: cq(48), opacity: (page > 0) === (i > 0) ? 1 : 0 }}
              />
            ))}
            {/* The dots, until the last step has the button instead. */}
            <div
              className="absolute inset-x-0 flex justify-center"
              style={{ top: cq(786), gap: cq(12), opacity: shot < SHARE ? 1 : 0, transition: "opacity 300ms ease" }}
            >
              {[...GUIDE, null].map((_, k) => (
                <span
                  key={k}
                  className="rounded-full"
                  style={{
                    width: cq(8),
                    height: cq(8),
                    background: k === page ? "#f8f9fa" : "#212528",
                    transition: "background 300ms ease",
                  }}
                />
              ))}
            </div>
            <img
              src={`${DIR}/button.webp`}
              alt=""
              className="absolute max-w-none"
              style={{ left: cq(24), top: cq(780), width: cq(345), ...rise(shot >= SHARE, 700) }}
            />
            <ScreenTap x={196.5} y={800} on={shot === TAP} />
          </div>

          {/* The status bar stays put over both. */}
          <div
            className="absolute inset-x-0 top-0"
            style={{ height: cq(48), backgroundImage: "url(/projects/ios-app/memories/header.webp)", backgroundSize: "100% auto" }}
          />
        </>
      )}
    </MenuScene>
  );
}

/** Like `rise`, but solid almost at once: these pieces lie on one another. */
function pieceIn(shown: boolean, delay: number) {
  const r = rise(shown, delay);
  return { ...r, transition: r.transition.replace("opacity 600ms", "opacity 200ms") };
}

/** The locked memories: three blurred cards in a fan, back to front, and the
 *  middle of each card itself on the screen (its picture has a shadow around
 *  it). All three are level. The dark middle one sits 7.3pt left of an even
 *  spacing, set by eye: its edge is lost in the shadows. */
const LOCKED = [
  { ...at("locked-1", -7.6, 62.5, 161.4), centre: 101.6 },
  { ...at("locked-2", 24, 52.7, 182.5), centre: 144.8 },
  { ...at("locked-3", 72.5, 45.9, 196.1), centre: 200.2 },
];
const LEVEL = 139.9;
/** In the first step the fan is larger, in the middle of the screen. */
const FAN = { centre: 159, scale: 1.2 };
const inFan = (x: number) => 393 / 2 + (x - FAN.centre) * FAN.scale;
/** Their lock, level with them; in the first step, in the middle of the front card. */
const LOCK = at("guide-4-lock", 40, LEVEL - 31.9, 63.8);
const LOCK_CENTRE = LOCK.x + LOCK.w / 2;
const SHARED = at("guide-4-shared", 115.5, 39.6, 218.8);
/** On the shared card: the open lock, and the closed one with its body in the same place. */
const OPEN_LOCK = at("guide-4-unlock", 275.5, 48.4, 49.2);
const CLOSED_LOCK = at("guide-4-lock", 267.8, 41.1, 63.8);

/**
 * The guide's last page, in two steps. The locked memories come up in the
 * middle, then their lock: "Your data is private". On `sharing` they step
 * back to the left, one memory comes forward and its lock opens: "You choose
 * what to share".
 */
function ShareChoice({ shown, sharing }: { shown: boolean; sharing: boolean }) {
  const img = (c: Piece, style: CSSProperties, key = c.src) => (
    <img
      key={key}
      src={`${DIR}/${c.src}.webp`}
      alt=""
      className="absolute max-w-none"
      style={{ left: cq(c.x), top: cq(c.y), width: cq(c.w), ...style }}
    />
  );
  const step = `900ms ${ZOOM}`;
  // From its first place (`first`, larger) to its own on the left, about the point (x, LEVEL).
  const toLeft = (x: number, first: number, scale: number): CSSProperties => ({
    transformOrigin: `${cq(x)} ${cq(132 + LEVEL)}`,
    transform: sharing ? "none" : `translateX(${cq(first - x)}) scale(${scale})`,
    transition: `transform ${step}`,
  });
  const LOCK_IN = 200 + LOCKED.length * PIECE_STAGGER + 150;
  const UNLOCK = sharing ? 900 : 0;
  // The first text goes before the second one comes.
  const firstText = pieceIn(shown, 350);

  return (
    <div className="absolute inset-0">
      {/* Dimmed as one, so the cards never show through each other. */}
      <div
        className="absolute inset-0"
        style={{ opacity: sharing ? 0.5 : 0.8, transition: `opacity ${step}` }}
      >
        {LOCKED.map((c, i) => (
          <div key={c.src} className="absolute inset-0" style={toLeft(c.centre, inFan(c.centre), FAN.scale)}>
            {img(c, pieceIn(shown, 200 + i * PIECE_STAGGER))}
          </div>
        ))}
      </div>
      <div className="absolute inset-0" style={toLeft(LOCK_CENTRE, inFan(LOCKED[2].centre), 1.4)}>
        {img(LOCK, pieceIn(shown, LOCK_IN))}
      </div>

      {/* The one to share, with its lock. */}
      <div className="absolute inset-0" style={pieceIn(sharing, 200)}>
        {img(SHARED, {})}
        {img(CLOSED_LOCK, { opacity: sharing ? 0 : 1, transition: `opacity 120ms ease ${UNLOCK}ms` })}
        {img(OPEN_LOCK, { opacity: sharing ? 1 : 0, transition: `opacity 120ms ease ${UNLOCK}ms` })}
      </div>

      <div style={{ opacity: sharing ? 0 : 1, transition: "opacity 250ms ease" }}>
        {img(at("text-private", 0, 344, 345), firstText)}
      </div>
      {img(at("text-share", 0, 344, 345), pieceIn(sharing, 300))}
    </div>
  );
}

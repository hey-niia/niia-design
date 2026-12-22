/**
 * What the Neuroscience App's scroll scenes share (MemoriesFlow, TeamFlow):
 * the phone's own units, reading the scroll, and the app's curves.
 */

/** The phone is a size container 393pt wide; everything in it is set in points. */
export const SCREEN_PT = 852;
export const cq = (pt: number) => `${(pt * 100) / 393}cqw`;

/** How far `p` is through a stretch of the scroll, 0 to 1. */
export const span = (p: number, [a, b]: number[]) => Math.min(1, Math.max(0, (p - a) / (b - a)));
export const smooth = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
export const sine = (t: number) => (1 - Math.cos(Math.PI * t)) / 2;

/** iOS's own push curve, and the soft rise the other scenes' photos use. */
export const ZOOM = "cubic-bezier(0.32, 0.72, 0, 1)";
export const RISE = "linear(0, .073, .22, .38, .525, .645, .74, .812, .866, .905, .934, .954, .968, .978, .985, .99, .993, .995, .997, .998, 1)";
export const SHOW = "cubic-bezier(.22, 1, .36, 1)";
export const rise = (shown: boolean, delay: number) => ({
  opacity: shown ? 1 : 0,
  transform: shown ? "none" : "translateY(6cqw) scale(0.97)",
  transition: `transform 1000ms ${RISE} ${shown ? delay : 0}ms, opacity 600ms ${SHOW} ${shown ? delay : 0}ms`,
});
export const STAGGER = 80;

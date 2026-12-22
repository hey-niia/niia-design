import { cq } from "../lib/appScreen";

/** A finger's tap in a phone scene, at a point of the 393pt screen. */
export default function ScreenTap({ x, y, on }: { x: number; y: number; on: boolean }) {
  return (
    <span
      className="pointer-events-none absolute rounded-full bg-white"
      style={{
        left: cq(x),
        top: cq(y),
        width: "14cqw",
        height: "14cqw",
        translate: "-50% -50%",
        opacity: 0,
        animation: on ? "memory-tap 600ms ease-out" : "none",
      }}
    />
  );
}

import { cq, rise } from "../lib/appScreen";

/**
 * Places in the Memories scene's Collections, as in the app's "map view
 * small" (Production UI): square photos with a white edge and a point, each
 * with its number of memories. The map is drawn from Natural Earth (public
 * domain), in the look of Apple Maps, with the cities baked in: Web Mercator, 112–66° W,
 * 26–50° N. It rises first, then the photos one after another, west to east.
 */
const MAP = { x: 24, w: 345, h: 232 };
const PIN = { w: 86, tipW: 10, tipH: 8 };
/** `x`, `y`: the place itself on the map, where the point touches. Each lies
 *  over the one before: Santa Fe a little under Austin. */
const PLACES = [
  { name: "santa-fe", x: 48.0, y: 148.0 },
  { name: "austin", x: 107.3, y: 196 },
  { name: "st-louis", x: 163.5, y: 120.6 },
  { name: "orlando", x: 229.5, y: 211.8 },
  { name: "new-york", x: 285, y: 100 },
];

export default function PlacesMap({ top, shown, delay }: { top: number; shown: boolean; delay: number }) {
  return (
    <div className="absolute" style={{ left: cq(MAP.x), top: cq(top), width: cq(MAP.w), height: cq(MAP.h), ...rise(shown, delay) }}>
      <img
        src="/projects/ios-app/memories/us-map.webp"
        alt=""
        className="absolute inset-0 size-full max-w-none"
        style={{ borderRadius: cq(12) }}
      />
      {PLACES.map((p, i) => (
        <div
          key={p.name}
          className="absolute"
          style={{
            left: cq(p.x - PIN.w / 2),
            top: cq(p.y - PIN.w - PIN.tipH),
            width: cq(PIN.w),
            height: cq(PIN.w),
            ...rise(shown, delay + 350 + i * 110),
          }}
        >
          <img
            src={`/projects/ios-app/memories/pin-${p.name}.webp`}
            alt=""
            className="absolute inset-0 size-full max-w-none"
            style={{ borderRadius: cq(9.2), border: `${cq(1)} solid #f8f9fa`, boxShadow: `0 ${cq(4)} ${cq(8)} rgba(0, 0, 0, 0.3)` }}
          />
          {/* The point, on the place. */}
          <div
            className="absolute top-full left-1/2 -translate-x-1/2 bg-[#f8f9fa]"
            style={{ width: cq(PIN.tipW), height: cq(PIN.tipH), marginTop: "-0.5px", clipPath: "polygon(0 0, 100% 0, 50% 100%)" }}
          />
        </div>
      ))}
    </div>
  );
}

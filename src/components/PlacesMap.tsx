import { NTS } from "../data/neurotransmitters";
import { cq, rise } from "../lib/appScreen";

/**
 * Places in the Memories scene's Collections, as in the app's "map view
 * small" (Production UI): square photos with a white edge and a point, each
 * with its number of memories, and on the photo a coloured dot for every
 * neurotransmitter felt there. The map is NASA's Blue Marble (public domain),
 * Web Mercator, 127.5–64.5° W, 23.5–55.2° N. It rises first, then the photos
 * one after another, west to east.
 */
const MAP = { x: 24, w: 345, h: 232 };
const PIN = { w: 86, tipW: 10, tipH: 8 };
/** `x`, `y`: the place itself on the map, where the point touches. */
const PLACES = [
  { name: "west", x: 67.9, y: 151.6, nts: ["Ser", "Opi"] }, // Las Vegas
  { name: "austin", x: 163.2, y: 190.2, nts: ["Oxy", "Dop"] },
  { name: "des-moines", x: 187, y: 103, nts: ["Dop"] },
  { name: "miami", x: 259, y: 218.2, nts: ["Ser", "Can"] },
  { name: "new-york", x: 293, y: 120.1, nts: ["Oxy", "Opi", "Dop"] },
];
const color = (label: string) => NTS.find((n) => n.label === label)?.color;

export default function PlacesMap({ top, shown, delay }: { top: number; shown: boolean; delay: number }) {
  return (
    <div className="absolute" style={{ left: cq(MAP.x), top: cq(top), width: cq(MAP.w), height: cq(MAP.h), ...rise(shown, delay) }}>
      <img
        src="/projects/ios-app/memories/us-map.webp"
        alt=""
        className="absolute inset-0 size-full max-w-none"
        style={{ borderRadius: cq(12) }}
      />
      <div className="absolute inset-0" style={{ borderRadius: cq(12), boxShadow: "inset 0 0 0 1px #495057" }} />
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
          <div className="absolute flex" style={{ right: cq(8), bottom: cq(8.5), gap: cq(3.5) }}>
            {p.nts.map((nt) => (
              <span key={nt} className="rounded-full" style={{ width: cq(8), height: cq(8), background: color(nt) }} />
            ))}
          </div>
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

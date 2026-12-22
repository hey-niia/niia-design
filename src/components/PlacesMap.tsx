import { NTS } from "../data/neurotransmitters";
import { cq, rise } from "../lib/appScreen";

/**
 * Places in the Memories scene's Collections: a map of the US (us-map.svg,
 * Albers, 345×232pt) with a small card at each place, in the look of the
 * app's own collection cards: a photo with how many memories there are, and
 * under it the neurotransmitters felt there. The map rises first, then the
 * cards one after another, west to east.
 */
const MAP = { x: 24, w: 345, h: 232 };
const PIN = { w: 62, photo: 46, foot: 15, tip: 5 };
/** `x`, `y`: the place itself on the map. `left`: where its card starts, if not centred over it. */
const PLACES = [
  { name: "San Francisco", x: 19, y: 104, left: 7, photo: 1, count: 139, nts: ["Dop", "Can"] },
  { name: "Denver", x: 122.5, y: 109, photo: 9, count: 23, nts: ["Ser", "Opi"] },
  { name: "Austin", x: 164.5, y: 185, photo: 5, count: 8, nts: ["Ser"] },
  { name: "Chicago", x: 224, y: 93, photo: 2, count: 47, nts: ["Tes", "Dop"] },
  { name: "Miami", x: 287, y: 210, photo: 3, count: 31, nts: ["Can", "Dop"] },
  { name: "New York", x: 304, y: 89, photo: 4, count: 112, nts: ["Oxy", "Opi"] },
];
const color = (label: string) => NTS.find((n) => n.label === label)?.color;

export default function PlacesMap({ top, shown, delay }: { top: number; shown: boolean; delay: number }) {
  return (
    <div className="absolute" style={{ left: cq(MAP.x), top: cq(top), width: cq(MAP.w), height: cq(MAP.h), ...rise(shown, delay) }}>
      <img
        src="/projects/ios-app/memories/us-map.svg"
        alt=""
        className="absolute inset-0 size-full max-w-none"
        style={{ borderRadius: cq(12) }}
      />
      <div className="absolute inset-0" style={{ borderRadius: cq(12), boxShadow: "inset 0 0 0 1px #3d4348" }} />
      {PLACES.map((p, i) => {
        const left = p.left ?? p.x - PIN.w / 2;
        return (
          <div
            key={p.name}
            className="absolute"
            style={{
              left: cq(left),
              top: cq(p.y - PIN.photo - PIN.foot - PIN.tip),
              width: cq(PIN.w),
              ...rise(shown, delay + 350 + i * 110),
            }}
          >
            <div
              className="relative overflow-hidden bg-[#121517]"
              style={{ borderRadius: cq(9), border: `${cq(1.2)} solid #fff`, boxShadow: `0 ${cq(3)} ${cq(8)} rgba(0, 0, 0, 0.4)` }}
            >
              <div className="relative overflow-hidden" style={{ height: cq(PIN.photo - 1.2) }}>
                <img
                  src={`/projects/ios-app/memory-photos/photo-${p.photo}.webp`}
                  alt=""
                  // Past its edges: the picture has rounded corners of its own.
                  className="absolute top-1/2 left-1/2 w-[112%] max-w-none -translate-x-1/2 -translate-y-1/2"
                />
                <div className="absolute inset-0 bg-[linear-gradient(transparent_45%,rgba(0,0,0,0.5))]" />
                <span
                  className="absolute text-white"
                  style={{ left: cq(5), bottom: cq(3), fontFamily: "Geist, sans-serif", fontWeight: 500, fontSize: cq(12), lineHeight: 1 }}
                >
                  {p.count}
                </span>
              </div>
              <div className="flex items-center justify-center" style={{ height: cq(PIN.foot - 1.2), gap: cq(5) }}>
                {p.nts.map((nt) => (
                  <span
                    key={nt}
                    className="flex items-center text-white uppercase"
                    style={{ gap: cq(2.5), fontFamily: "'Geist Mono', monospace", fontWeight: 500, fontSize: cq(8), lineHeight: 1 }}
                  >
                    <span className="rounded-full" style={{ width: cq(5.5), height: cq(5.5), background: color(nt) }} />
                    {nt}
                  </span>
                ))}
              </div>
            </div>
            {/* The point, on the place. */}
            <div
              className="absolute top-full bg-white"
              style={{
                left: cq(p.x - left - PIN.tip),
                width: cq(PIN.tip * 2),
                height: cq(PIN.tip),
                clipPath: "polygon(0 0, 100% 0, 50% 100%)",
              }}
            />
          </div>
        );
      })}
    </div>
  );
}

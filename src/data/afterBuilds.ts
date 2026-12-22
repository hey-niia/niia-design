/**
 * "After" screens that build themselves when the before/after switch shows
 * them (AfterBuild). Each piece is a part of the screenshot, in its pixels,
 * and where it flies in from: x and y in % of the phone, r in degrees.
 */
export interface BuildPiece {
  top: number;
  bottom: number;
  left: number;
  right: number;
  x: number;
  y: number;
  r: number;
  /** When it starts, in ms after the screen shows. */
  delay: number;
}

export interface AfterBuildSpec {
  /** The picture's size in px. */
  width: number;
  height: number;
  /** The screen's own background, laid over the pieces' places until they land. */
  bg: string;
  pieces: BuildPiece[];
}

/** The Coaching screen (final-coach-tagging.webp, 1179 × 2556): the saved
 *  memory comes in, the coach's reply appears line by line, then the cards. */
const LINES = Array.from({ length: 8 }, (_, i) => ({
  top: 800 + i * 72,
  bottom: 800 + i * 72 + 64,
  left: 66,
  right: 1104,
  x: 0,
  y: 1.2,
  r: 0,
  delay: 650 + i * 110,
}));
export const COACH_REPLY: AfterBuildSpec = {
  width: 1179,
  height: 2556,
  bg: "#121416",
  pieces: [
    { top: 532, bottom: 758, left: 360, right: 1112, x: 40, y: 4, r: 4, delay: 150 },
    ...LINES,
    { top: 1390, bottom: 1814, left: 66, right: 1179, x: 70, y: 6, r: 5, delay: 1650 },
    { top: 1846, bottom: 1910, left: 80, right: 242, x: 0, y: 2, r: 0, delay: 2050 },
  ],
};

/** The You screen (you-page.webp, 1179 × 4863): its sections fly in from the
 *  sides one after another, as in the case study's You scene (YouScreenBuild). */
export const YOU_SECTIONS: AfterBuildSpec = {
  width: 1179,
  height: 4863,
  bg: "#121416",
  pieces: [
    { top: 300, bottom: 580, left: 66, right: 1113, x: -80, y: 6, r: -8 },
    { top: 600, bottom: 1015, left: 70, right: 1109, x: 85, y: 10, r: 9 },
    { top: 1031, bottom: 1333, left: 70, right: 580, x: -95, y: 14, r: -14 },
    { top: 1031, bottom: 1333, left: 599, right: 1109, x: 95, y: 14, r: 14 },
    { top: 1420, bottom: 2191, left: 70, right: 1109, x: -90, y: 18, r: -9 },
    { top: 2207, bottom: 2961, left: 70, right: 1109, x: 0, y: 40, r: 5 },
  ].map((p, i) => ({ ...p, delay: 150 + i * 160 })),
};

export const AFTER_BUILDS = { coach: COACH_REPLY, you: YOU_SECTIONS };

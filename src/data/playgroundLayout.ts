// Where each block sits on the AI Playground canvas: the centre of each block,
// in px, with the world's centre at 0,0. Desktop and phones each have their
// own arrangement. Rearranged by dragging in dev ("Arrange" button on
// /ai-playground, on a wide or a narrow window), which rewrites this file.
type Layout = Record<string, { x: number; y: number }>;

const playgroundLayout: { desktop: Layout; phone: Layout } = {
  "desktop": {
    "center": { "x": -707, "y": -76 },
    "Skin": { "x": -105, "y": 77 },
    "Taski 1.0": { "x": 620, "y": -303 },
    "Taski": { "x": -715, "y": 199 },
    "Brick": { "x": -9, "y": -303 },
    "Skim": { "x": 524, "y": 259 },
  },
  "phone": {
    "center": { "x": 0, "y": 0 },
    "Skin": { "x": -480, "y": -330 },
    "Taski 1.0": { "x": 490, "y": -350 },
    "Taski": { "x": 490, "y": 370 },
    "Brick": { "x": -460, "y": 370 },
    "Skim": { "x": 1490, "y": 370 },
  },
};

export default playgroundLayout;

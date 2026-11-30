// Where each block sits on the AI Playground canvas: the centre of each block,
// in px, with the world's centre at 0,0. Desktop and phones each have their
// own arrangement. Rearranged by dragging in dev ("Arrange" button on
// /ai-playground, on a wide or a narrow window), which rewrites this file.
type Layout = Record<string, { x: number; y: number }>;

const playgroundLayout: { desktop: Layout; phone: Layout } = {
  "desktop": {
    "center": { "x": -598, "y": -480 },
    "Skin": { "x": -63, "y": -238 },
    "Taski 1.0": { "x": 516, "y": -340 },
    "Taski": { "x": 104, "y": 278 },
    "Brick": { "x": -489, "y": 151 },
    "Skim": { "x": 748, "y": 103 },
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

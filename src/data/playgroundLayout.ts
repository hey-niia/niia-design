// Where each block sits on the AI Playground canvas: the centre of each block,
// in px, with the world's centre at 0,0. Desktop and phones each have their
// own arrangement. Rearranged by dragging in dev ("Arrange" button on
// /ai-playground, on a wide or a narrow window), which rewrites this file.
type Layout = Record<string, { x: number; y: number }>;

const playgroundLayout: { desktop: Layout; phone: Layout } = {
  "desktop": {
    "center": { "x": -782, "y": -347 },
    "Skin": { "x": -93, "y": 320 },
    "Taski 1.0": { "x": 258, "y": -44 },
    "Taski": { "x": -832, "y": -36 },
    "Brick": { "x": -272, "y": -47 },
    "Skim": { "x": -716, "y": 387 },
  },
  "phone": {
    "center": { "x": -745, "y": -966 },
    "Skin": { "x": -749, "y": -330 },
    "Taski 1.0": { "x": -738, "y": 466 },
    "Taski": { "x": -746, "y": 51 },
    "Brick": { "x": -748, "y": -695 },
    "Skim": { "x": -723, "y": 879 },
  },
};

export default playgroundLayout;

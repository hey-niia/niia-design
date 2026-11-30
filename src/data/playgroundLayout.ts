// Where each block sits on the AI Playground canvas: the centre of each block,
// in px, with the world's centre at 0,0. Desktop and phones each have their
// own arrangement. Rearranged by dragging in dev ("Arrange" button on
// /ai-playground, on a wide or a narrow window), which rewrites this file.
type Layout = Record<string, { x: number; y: number }>;

const playgroundLayout: { desktop: Layout; phone: Layout } = {
  "desktop": {
    "center": { "x": -779, "y": -393 },
    "Skin": { "x": -37, "y": 137 },
    "Taski 1.0": { "x": 518, "y": -51 },
    "Taski": { "x": -835, "y": -51 },
    "Brick": { "x": -68, "y": -261 },
    "Skim": { "x": -669, "y": 367 },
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

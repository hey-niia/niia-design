/** The Neuroscience App's six training skills: the icon each one has in
 *  public/projects/ios-app/skill-icons/, its tag's colours and its card's
 *  copy, all from final-training-cards.webp. */
export const SKILLS = [
  {
    name: "Endurance", icon: 3, bg: "#b9b4f3", fg: "#1d1b33",
    line: "Hold onto the good stuff longer.",
    text: "Sustain positive emotional states over time, with more gratitude, awareness, and joy.",
  },
  {
    name: "Flexibility", icon: 5, bg: "#3f6fcb", fg: "#eef3ff",
    line: "Be dynamic. Get unstuck.",
    text: "Move between emotional states without getting stuck.",
  },
  {
    name: "Strength", icon: 4, bg: "#3b9d89", fg: "#ecfbf6",
    line: "Move forward with energy and purpose.",
    // The card in the picture is cut off after "and channel that energy into".
    text: "Build the ability to experience positive emotions at high intensity.",
  },
  {
    name: "Coordination", icon: 9, bg: "#e07b3c", fg: "#2a1406",
    line: "Feel deeply. Stay in control.",
    text: "Experience strong emotions while maintaining steadiness in complex situations.",
  },
  {
    name: "Speed", icon: 7, bg: "#e8873c", fg: "#2a1406",
    line: "Catch the moment.",
    text: "Grab and enjoy good moments as they happen.",
  },
  {
    name: "Balance", icon: 6, bg: "#8f6aa9", fg: "#f6efff",
    line: "Go hard without burning out.",
    text: "Find harmony across work, relationships, and self in a sustainable way.",
  },
] as const;

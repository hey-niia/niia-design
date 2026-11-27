export interface Experiment {
  name: string;
  description: string;
  stack: string;
  platform: "MacOS" | "WEB APP" | "BROWSER EXTENSION";
  link?: string;
  image?: string;
  /** Hidden from every list on the site (kept here to bring back later). */
  hidden?: boolean;
}

export const allExperiments: Experiment[] = [
  {
    name: "Brick",
    description:
      "A calendar for a life with ADHD: three goals, a checklist of next steps, and every bit of effort laid as a brick on one timeline you can pinch out to your whole life.",
    stack:
      "React, TypeScript, Canvas, Claude API — runs on your Mac, your data stays in a file on your Mac",
    platform: "WEB APP",
    link: "/brick",
    image: "/experiments/brick-calendar.webp",
  },
  {
    name: "Skin",
    description:
      "Like Winamp skins, but for Claude and ChatGPT — a private, local-first board where every chat lives in a paper folder you style yourself.",
    stack:
      "JavaScript browser extension — no servers, no accounts, everything stays in your browser",
    platform: "BROWSER EXTENSION",
    link: "/skin",
    image: "/experiments/skin-cover.webp",
  },
  {
    name: "Taski 1.0",
    description:
      "The original Taski — a no-pressure to-do list I shipped as a simple web app, still live and working exactly as it did back then.",
    stack:
      "React, TypeScript, Tailwind — no backend, saved locally in the browser",
    platform: "WEB APP",
    link: "/taski-v1",
    image: "/experiments/taski-v1-cover.png",
  },
  {
    name: "Taski",
    description:
      "A native Mac to-do app for family and friends with ADHD, built around routines that reset daily instead of nagging you.",
    stack:
      "Tauri, Rust, React, TypeScript, SQLite, Apple Intelligence (Foundation Models)",
    platform: "MacOS",
    link: "/taski",
    image: "/experiments/taski-cover.png",
  },
  {
    name: "Skim",
    description:
      "A native Mac news reader for the 5 sites I actually read, boiling headlines down to the key points entirely on-device.",
    stack: "SwiftUI, Apple Intelligence (Foundation Models)",
    platform: "MacOS",
    link: "/skim",
    image: "/experiments/skim-cover.png",
  },
  {
    name: "08",
    description:
      "A little Mac app named after my cat. Every now and then she walks onto your screen, sits down, and reminds you to step away from the computer and enjoy life for a bit.",
    stack: "Electron, TypeScript",
    platform: "MacOS",
    link: "/08",
    image: "/experiments/08-cover.png",
    // Being reworked — hidden until it's ready to come back.
    hidden: true,
  },
];

/** What the site shows: everything not marked hidden. */
export const experiments = allExperiments.filter((e) => !e.hidden);

/** How each platform reads next to a project's name. */
export const PLATFORM_LABEL: Record<Experiment["platform"], string> = {
  MacOS: "macOS app",
  "WEB APP": "Web app",
  "BROWSER EXTENSION": "Chrome extension",
};

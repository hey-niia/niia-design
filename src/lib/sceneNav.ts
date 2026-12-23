/**
 * The scroll scenes' names, for the page's side list (SideRail). A scene is a
 * tall track with a pinned stage in it, so its name can't be a plain anchor:
 * each one says how far through its scene (0 to 1, as useScrollProgress
 * counts it) the picture it names is up.
 */
export type RailItem = {
  id: string;
  title: string;
  scene?: {
    /** The track's id in the page. */
    track: string;
    /** Where a click takes you. */
    at: number;
    /** Where the name lights up, if not as soon as the scene arrives. */
    from?: number;
    /** The scene's `lead` (see useScrollProgress). */
    lead: number;
    /** The name goes out with the scene, back to the section it's part of. */
    inside?: boolean;
  };
};

/** Results: MemoryFlow, MemoriesFlow, TeamFlow and YouScreenBuild with its menu. */
export const RESULT_SCENES: RailItem[] = [
  { id: "primary-action", title: "Primary action", scene: { track: "scene-coaching", at: 0, lead: 0 } },
  { id: "memories", title: "Memories", scene: { track: "scene-memories", at: 0.31, lead: 0.5 } },
  { id: "team", title: "Team", scene: { track: "scene-team", at: 0.225, lead: 0.5 } },
  { id: "user-stats", title: "User stats", scene: { track: "scene-you", at: 0.45, lead: 0.5 } },
  { id: "iconography", title: "Iconography", scene: { track: "scene-you", at: 0.61, from: 0.59, lead: 0.5 } },
  // Not a scene: the picture under them (ImageLabel).
  { id: "app-store", title: "App Store screenshots" },
];

/** Process: OldHomeScreen, and YouScreenBuild without the menu. */
export const OLD_HOME: RailItem = {
  id: "old-home-screen",
  title: "The old home screen",
  scene: { track: "scene-old-home", at: 0.08, lead: 0.2 },
};
export const YOU_SCENES: RailItem[] = [
  { id: "user-stats", title: "User stats", scene: { track: "scene-you", at: 0.31, lead: 0.35, inside: true } },
  { id: "iconography", title: "Iconography", scene: { track: "scene-you", at: 0.51, from: 0.49, lead: 0.35, inside: true } },
];

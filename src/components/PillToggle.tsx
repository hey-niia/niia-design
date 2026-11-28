import type { CSSProperties } from "react";

/**
 * The site's toggle: two words side by side, the chosen one in a white pill
 * with a hairline edge (Brick's Light look). The tone helpers below are kept
 * for pages that still set them; the toggle itself no longer uses colour.
 */
export const TOGGLE_TONES = {
  // ConnectIQ's own accent, so its toggle matches the rest of that page.
  orange: { from: "#e65f2e", to: "#f0753f", light: "255,190,160", shade: "140,45,10" },
  purple: { from: "#bd89f0", to: "#c89ff3", light: "238,224,252", shade: "80,40,130" },
  grey: { from: "#8a8a8a", to: "#a3a3a3", light: "235,235,235", shade: "40,40,40" },
} as const;

export type ToggleTone = keyof typeof TOGGLE_TONES;

/** CSS variables that paint every PillToggle inside an element in `tone`. */
export function toggleToneVars(tone: ToggleTone): CSSProperties {
  const t = TOGGLE_TONES[tone];
  return {
    "--toggle-from": t.from,
    "--toggle-to": t.to,
    "--toggle-light": t.light,
    "--toggle-shade": t.shade,
  } as CSSProperties;
}


export default function PillToggle({
  checked,
  onChange,
  onLabel,
  offLabel,
  className = "",
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Shown inside the track while on (e.g. "After"). */
  onLabel: string;
  /** Shown inside the track while off (e.g. "Before"). */
  offLabel: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={`Showing ${checked ? onLabel : offLabel}. Switch to ${checked ? offLabel : onLabel}`}
      onClick={() => onChange(!checked)}
      className={`inline-flex cursor-pointer items-center gap-1 rounded-full text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-400 ${className}`}
    >
      {/* Brick's Light look: the chosen word sits in a white pill, the other is grey text. */}
      <span aria-hidden className={`ui-seg ${checked ? "" : "on"}`}>{offLabel}</span>
      <span aria-hidden className={`ui-seg ${checked ? "on" : ""}`}>{onLabel}</span>
    </button>
  );
}

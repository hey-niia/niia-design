import { forwardRef } from "react";
import { SKILLS } from "../data/skills";

type Skill = (typeof SKILLS)[number];

/** One skill card's face: icon, tag and copy. `pop` replays the icon-then-tag
 *  pop (.skill-pop in index.css) each time its key changes. */
export function SkillCardFace({ skill, pop = false }: { skill: Skill; pop?: boolean }) {
  return (
    <>
      <div className={pop ? "skill-pop" : ""}>
        <img src={`/projects/ios-app/skill-icons/icon-${skill.icon}.png`} alt="" className="block size-16" />
        <span
          className="mt-8 inline-block rounded-full font-geist-mono text-[12px] leading-none tracking-wide uppercase"
          style={{ background: skill.bg, color: skill.fg, padding: "6px 10px" }}
        >
          {skill.name}
        </span>
      </div>
      <p className="mt-5 text-[14px] leading-normal text-[#f0efeb]">{skill.line}</p>
      <p className="mt-2 text-[14px] leading-normal text-[#a8a9a6]">{skill.text}</p>
    </>
  );
}

/**
 * The six skill cards, dealt into a cascade. YouScreenBuild sets `at`, how
 * far the deal has gone (0: only the first card; 2.5: three in, the fourth
 * halfway up), and sizes the deck from the outside through the forwarded
 * ref. Each card follows the scroll: the next one rises from below into its
 * place under the last, leaving the top of every card before it showing, and
 * the cascade stays centred as it grows. Then (`gather`, 0 to 1) the cascade
 * draws together into a pile: the last card on top, the ones before it
 * stepping back behind it, two of them peeking out. Scrolling back undoes it all.
 */
export const CASCADE_GAP = 92; // px between the cards' tops, at the 380px design size
/** The pile: how far each card back shows above the one in front (px, same
 *  size), how much narrower it is, and how much darker. */
const PILE = { step: 18, shrink: 0.07, shade: 0.06 };
const SkillDeck = forwardRef<HTMLDivElement, { at: number; gather?: number }>(function SkillDeck(
  { at, gather = 0 },
  ref,
) {
  return (
    <div ref={ref} className="pointer-events-none absolute inset-0">
      {/* Always laid out at 380px, the size the card was designed at, and
          scaled to the phones' width from outside, so the proportions hold.
          Centred by position, not by grid: on a narrow phone the 380px deck
          is wider than the window, and Safari then aligns an overflowing
          grid item to the start, which put it off the phone's card. */}
      <ul className="absolute top-1/2 left-1/2 grid w-[380px] -translate-x-1/2 -translate-y-1/2">
        {SKILLS.map((skill, i) => {
          const rise = Math.min(1, Math.max(0, at - i + 1)); // 0 below, 1 in place
          const cascade = (i - at / 2) * CASCADE_GAP + (1 - rise) * 140;
          // In the pile: how far behind the top (last) card.
          const behind = Math.min(SKILLS.length - 1 - i, 2);
          const y = cascade + (-behind * PILE.step - cascade) * gather;
          const scale = 1 - behind * PILE.shrink * gather;
          // Solid as it slides up (a see-through card over the last looked
          // wrong); hidden only until it starts.
          // Never see-through, gathering either: the deep ones just go under.
          const opacity = rise > 0 ? 1 : 0;
          return (
            <li
              key={skill.name}
              className="skill-card [grid-area:1/1]"
              style={{
                transform: `translateY(${y}px) scale(${scale})`,
                // From the top edge, so the whole step shows above the card in front.
                transformOrigin: "50% 0",
                // A shade darker the deeper it is, or the edges run together.
                filter: behind && gather ? `brightness(${1 - behind * PILE.shade * gather})` : undefined,
                opacity,
                transition: "none",
              }}
            >
              <SkillCardFace skill={skill} />
            </li>
          );
        })}
      </ul>
    </div>
  );
});

export default SkillDeck;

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
 * The six skill cards as a deck, one on top. YouScreenBuild decides which
 * card is on top (`current`) and sizes the deck from the outside through the
 * forwarded ref. A new card springs up over the last, which drops back into
 * the pile; going back deals them back. The first card arrives from the
 * phone already showing, so only the later ones pop.
 *
 * `spread`: scrolling back up, the deck opens into a cascade with every
 * card's top showing; scrolling down again gathers it back.
 */
const SPREAD_GAP = 92; // px between the cascade's cards, at the 380px design size
const SkillDeck = forwardRef<HTMLDivElement, { current: number; spread?: boolean }>(function SkillDeck(
  { current, spread = false },
  ref,
) {
  return (
    <div ref={ref} className="pointer-events-none absolute inset-0">
      {/* Always laid out at 380px, the size the card was designed at, and
          scaled to the phones' width from outside, so the proportions hold. */}
      {/* Centred by position, not by grid: on a narrow phone the 380px deck
          is wider than the window, and Safari then aligns an overflowing
          grid item to the start, which put it off the phone's card. */}
      <ul className="absolute top-1/2 left-1/2 grid w-[380px] -translate-x-1/2 -translate-y-1/2">
        {SKILLS.map((skill, i) => {
          const behind = current - i; // 0 on top, 1 just under it, …
          const top = spread || behind === 0;
          return (
            <li
              key={skill.name}
              className="skill-card [grid-area:1/1]"
              style={
                spread
                  ? { transform: `translateY(${(i - (SKILLS.length - 1) / 2) * SPREAD_GAP}px)`, opacity: 1 }
                  : behind < 0
                  ? { transform: "translateY(120px) scale(0.85) rotate(4deg)", opacity: 0 }
                  : {
                      transform: `translateY(${behind * -16}px) scale(${1 - behind * 0.06})`,
                      opacity: behind > 2 ? 0 : 1,
                    }
              }
            >
              {/* A card under the pile dims, so only the top one reads. */}
              <div
                key={spread ? "spread" : top ? `top-${current}` : "under"}
                style={{ opacity: top ? 1 : 0, transition: "opacity 200ms ease" }}
              >
                <SkillCardFace skill={skill} pop={!spread && top && i > 0} />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
});

export default SkillDeck;

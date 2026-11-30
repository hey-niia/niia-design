import { useEffect } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import Nav from "../components/Nav";
import WorkGridCard from "../components/WorkGridCard";
import { projects } from "../data/projects";
import { splitIntoColumns } from "../lib/columns";
import { useNiiaChat } from "../context/useNiiaChat";
import AgentProfile from "../components/AgentProfile";

// The order projects appear in on the home page. Separate from the data's order,
// which the case studies' previous/next links follow.
const HOME_ORDER = ["ios-app", "hirement", "connectiq", "other-projects"];
const rank = (slug: string) => {
  const i = HOME_ORDER.indexOf(slug);
  return i === -1 ? HOME_ORDER.length : i;
};
const homeProjects = [...projects].sort((a, b) => rank(a.slug) - rank(b.slug));

// The highlighted part of the intro, quoted above the question in the chat.
const INTRO_LOVE = "Solving business problems through design";
// Trying the intro without the "selected text" highlight and its Ask Niia AI
// pill. Flip back to true to bring both back.
const SHOW_ASK_HINT = false;
const HIGHLIGHT = SHOW_ASK_HINT ? "intro-highlight" : "";

export default function Home() {
  const { openWelcome, sendMessage } = useNiiaChat();
  const location = useLocation();
  // Human: the portfolio as designed. Agent: the same facts as plain,
  // structured text. ?mode=agent links straight to it.
  const [params, setParams] = useSearchParams();
  const agent = params.get("mode") === "agent";
  const setAgent = (on: boolean) =>
    setParams(on ? { mode: "agent" } : {}, { replace: true });

  // "Work" in the header lands on the project grid, with the same 16px above
  // it as the page has on its sides. Coming from another page the images are
  // still loading, so the page grows after the first scroll: keep it on
  // target until the layout settles (or the visitor scrolls themselves).
  useEffect(() => {
    const state = location.state as { scrollTo?: string } | null;
    if (!state?.scrollTo) return;
    const id = state.scrollTo;
    const go = () => {
      const el = document.getElementById(id);
      if (el) {
        window.scrollTo({
          top: el.getBoundingClientRect().top + window.scrollY - 16,
        });
      }
    };
    const raf = requestAnimationFrame(go);
    const ro = new ResizeObserver(go);
    ro.observe(document.body);
    const stop = () => {
      ro.disconnect();
      window.clearTimeout(timer);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
      window.removeEventListener("keydown", stop);
    };
    const timer = window.setTimeout(stop, 2000);
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchstart", stop, { passive: true });
    window.addEventListener("keydown", stop);
    return () => {
      cancelAnimationFrame(raf);
      stop();
    };
  }, [location.state]);

  // A pressed-in well with the chosen half raised in it. In the header on
  // wide screens; under the intro once the header folds into the menu.
  const viewSwitch = (
    <div role="group" aria-label="View" className="seg font-geist-mono text-[12px] tracking-wide uppercase">
      {([
        // Agent first, Human second; Human is still the default view.
        ["Agent", true],
        ["Human", false],
      ] as const).map(([label, on]) => (
        <button
          key={label}
          type="button"
          aria-pressed={agent === on}
          onClick={() => setAgent(on)}
          className="uppercase"
        >
          {label}
        </button>
      ))}
    </div>
  );

  return (
    <main className="pb-12">
      {/* The Human / Agent switch takes Email and LinkedIn's place in the
          header: a pressed-in well with the chosen half raised in it. */}
      <Nav aside={viewSwitch} />

      <section
        id="about"
        // Same top padding in both modes on phones, so the switch above the
        // intro never moves when you flip it. More room around the intro.
        className={`pt-8 ${agent ? "md:pt-0" : "pb-16 md:pt-16 md:pb-24"}`}
      >
        {/* Phones: the switch above the intro, once the header has folded
            into the menu. */}
        <div className="seg-under mb-8">{viewSwitch}</div>
        {agent ? (
          <span />
        ) : (
          <div className="flex flex-col gap-4 text-left">
            <p className="t-intro text-[16px]">
              I design products, build with AI, and think like a founder.
            </p>
            {/* One phrase looks like text you've selected, with the Ask Niia AI pill
                beside it (below it on phones), to show visitors they can select
                any text and ask about it. */}
            <div className="relative flex flex-col items-start gap-4">
              <p className="t-intro text-[16px]">
                <span className="md:whitespace-nowrap">
                  What I love: collaborating with great teams,{" "}
                  {/* The space sits inside the highlight so it stays one band on phones. */}
                  <span className={HIGHLIGHT}>
                    solving business problems{" "}
                  </span>
                </span>
                <br className="hidden md:block" />
                <span className={HIGHLIGHT}>through design</span>, and
                turning ideas into real products.
              </p>
              {SHOW_ASK_HINT && (
              <button
                type="button"
                onClick={() => {
                  openWelcome();
                  // The quote carries the topic, so the question doesn't repeat it.
                  sendMessage("Tell me more about", INTRO_LOVE);
                }}
                className="flex items-center gap-1.5 rounded-full bg-[var(--site-accent)]/90 px-3 py-1.5 text-xs whitespace-nowrap text-white shadow-lg backdrop-blur-sm transition-transform hover:scale-105 md:absolute md:-top-5 md:left-full md:ml-1"
              >
                <span aria-hidden>✦</span> Ask Niia AI
              </button>
              )}
            </div>
          </div>
        )}
      </section>

      {agent ? (
        <div className="pt-8 md:pt-10">
          <AgentProfile />
        </div>
      ) : (
      <>
      {/* On phones the columns dissolve into one list that reads across the rows
          (left, right, left, right), not down the first column and then the second. */}
      <section id="work" className="flex flex-col gap-8 sm:flex-row">
        {splitIntoColumns(homeProjects).map((column, i) => (
          <div
            key={i}
            className="max-sm:contents sm:flex sm:flex-1 sm:flex-col sm:gap-8"
          >
            {column.map((project, row) => (
              <div
                key={project.slug}
                // The last card in each column stretches (side by side only),
                // so both columns end on the same line.
                className={row === column.length - 1 ? "sm:flex-1" : undefined}
                // Phones read across the rows; the first row is flipped so Giant
                // Pumpkin (right column) comes before the app (left column).
                style={{ order: row === 0 ? 1 - i : row * 2 + i }}
              >
                <WorkGridCard project={project} fill={row === column.length - 1} />
              </div>
            ))}
          </div>
        ))}
      </section>
      </>
      )}
    </main>
  );
}

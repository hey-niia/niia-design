import { useEffect, useLayoutEffect, useRef, useState } from "react";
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

  // The switch starts where Email starts in the header above it.
  const toggleBox = useRef<HTMLDivElement>(null);
  const [toggleLeft, setToggleLeft] = useState<number | null>(null);
  useLayoutEffect(() => {
    const place = () => {
      const email = document.querySelector<HTMLElement>('header a[href^="mailto"]');
      const box = toggleBox.current;
      const wide = window.matchMedia("(min-width: 768px)").matches;
      if (!email || !box || !wide || !email.offsetParent) return setToggleLeft(null);
      const right = box.parentElement!.getBoundingClientRect().right;
      // Both are keycaps with the same padding: box under box puts the
      // word "Human" right under the word "Email".
      setToggleLeft(right - email.getBoundingClientRect().left);
    };
    place();
    window.addEventListener("resize", place);
    const ro = new ResizeObserver(place);
    ro.observe(document.body);
    return () => {
      window.removeEventListener("resize", place);
      ro.disconnect();
    };
  }, []);

  return (
    <main className="pb-12">
      <Nav />

      {/* The intro sits under the name, the Human/Agent switch under Email. */}
      <section
        id="about"
        className={`flex flex-col-reverse gap-6 md:flex-row md:items-start md:justify-between ${agent ? "pt-2 pb-2" : "pt-2 pb-12 md:pb-16"}`}
        // In the site's own accent, like the case studies' toggles take theirs.
        style={
          {
            "--toggle-from": "var(--site-accent)",
            "--toggle-to": "color-mix(in srgb, var(--site-accent) 85%, white)",
            "--toggle-shade": "120,40,80",
          } as React.CSSProperties
        }
      >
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
        <div
          ref={toggleBox}
          className="flex shrink-0 justify-start"
          style={toggleLeft ? { width: toggleLeft } : undefined}
        >
          {/* Two keys instead of a switch: the active one is pressed in (like the
              current page in the header), the other stands raised. */}
          <div role="group" aria-label="View" className="flex gap-2 font-geist-mono text-[12px] tracking-wide text-gray-500 uppercase">
            {([
              ["Human", false],
              ["Agent", true],
            ] as const).map(([label, on]) => (
              <button
                key={label}
                type="button"
                aria-pressed={agent === on}
                onClick={() => setAgent(on)}
                className={`soft-hover cursor-pointer uppercase ${agent === on ? "nav-active" : "soft-key"}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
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
                // Phones read across the rows; the first row is flipped so Giant
                // Pumpkin (right column) comes before the app (left column).
                style={{ order: row === 0 ? 1 - i : row * 2 + i }}
              >
                <WorkGridCard project={project} />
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

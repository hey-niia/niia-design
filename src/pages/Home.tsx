import { useEffect } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import Nav from "../components/Nav";
import WorkGridCard from "../components/WorkGridCard";
import { projects } from "../data/projects";
import { splitIntoColumns } from "../lib/columns";
import AgentProfile from "../components/AgentProfile";

// The order projects appear in on the home page. Separate from the data's order,
// which the case studies' previous/next links follow.
const HOME_ORDER = ["ios-app", "hirement", "connectiq", "other-projects"];
const rank = (slug: string) => {
  const i = HOME_ORDER.indexOf(slug);
  return i === -1 ? HOME_ORDER.length : i;
};
const homeProjects = [...projects].sort((a, b) => rank(a.slug) - rank(b.slug));

const INTRO_LINK =
  "underline decoration-neutral-300 underline-offset-4 transition-colors hover:decoration-current";

export default function Home() {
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
          <div className="flex max-w-[40rem] flex-col gap-4 text-left">
            <p className="t-intro text-[16px]">
              Senior Product Designer &amp; former founder.
            </p>
            <p className="t-intro text-[16px]">
              I work across{" "}
              <Link to="/work/ios-app" className={INTRO_LINK}>consumer AI</Link>,{" "}
              <Link to="/work/connectiq" className={INTRO_LINK}>complex B2B products</Link>,
              and early-stage product development, from product strategy to working
              prototypes.
            </p>
            <p className="t-intro text-[16px]">
              Most recently, I worked on transforming a neuroscience-based wellness
              app into an <span className="whitespace-nowrap">AI-first</span> coaching
              experience.
            </p>
            <p className="t-intro text-[16px]">
              Now I’m exploring{" "}
              <Link to="/ai-playground" className={INTRO_LINK}>human–AI interaction</Link>{" "}
              through independent experiments.
            </p>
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
                // Phones read across the rows (left, right), so the
                // Neuroscience App comes first.
                style={{ order: row * 2 + i }}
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

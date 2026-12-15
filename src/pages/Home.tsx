import { useEffect, type ReactNode } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import Nav from "../components/Nav";
import WorkGridCard from "../components/WorkGridCard";
import { projects } from "../data/projects";
import { splitIntoColumns } from "../lib/columns";
import AgentProfile from "../components/AgentProfile";
import NewYorkTime from "../components/NewYorkTime";

// The order projects appear in on the home page. Separate from the data's order,
// which the case studies' previous/next links follow.
const HOME_ORDER = ["ios-app", "hirement", "connectiq", "other-projects"];
const rank = (slug: string) => {
  const i = HOME_ORDER.indexOf(slug);
  return i === -1 ? HOME_ORDER.length : i;
};
const homeProjects = [...projects].sort((a, b) => rank(a.slug) - rank(b.slug));

// The links keep the page's dark ink; the text around them is the header
// buttons' grey.
const INTRO_LINK =
  "text-neutral-700 underline decoration-neutral-300 underline-offset-4 transition-colors hover:decoration-current";

// The facts under the intro. Labels match the header's "Product Designer +
// Engineer"; values match the intro's grey.
const FACTS: { label: string; lines: ReactNode[] }[] = [
  { label: "Based in", lines: ["New York City", <NewYorkTime />] },
  { label: "Open to", lines: ["Senior & Founding", "Designer roles"] },
  { label: "How", lines: ["Full-time or contract", "NYC / Remote"] },
  { label: "Work authorization", lines: ["US Green Card", "No sponsorship"] },
];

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
        className={`pt-8 ${agent ? "md:pt-0" : "pb-16 md:pt-16 md:pb-12"}`}
      >
        {/* Phones: the switch above the intro, once the header has folded
            into the menu. */}
        <div className="seg-under mb-8">{viewSwitch}</div>
        {agent ? (
          <span />
        ) : (
          <div className="flex max-w-[34rem] flex-col gap-3 text-left text-pretty md:mx-auto md:w-fit">
            <p className="t-intro text-[14px] text-gray-500">
              I work across{" "}
              <Link to="/work/ios-app" className={INTRO_LINK}>consumer AI</Link>,{" "}
              <Link to="/work/connectiq" className={INTRO_LINK}>complex B2B</Link>, and
              early-stage product development.
            </p>
            <p className="t-intro text-[14px] text-gray-500">
              Most recently, I worked on transforming a{" "}
              <span className="whitespace-nowrap">neuroscience-based</span> wellness
              app into an <span className="whitespace-nowrap">AI-first</span> coaching
              experience.
            </p>
            <p className="t-intro text-[14px] text-gray-500">
              Now I’m exploring{" "}
              <Link to="/ai-playground" className={INTRO_LINK}>human–AI interaction</Link>{" "}
              through independent experiments.
            </p>
            {/* Starts on the intro's left edge, 40px between columns; a little
                wider than the intro, so it runs past its right edge. */}
            <dl className="mt-13 grid grid-cols-2 gap-x-4 gap-y-5 md:mt-25 md:flex md:w-max md:gap-x-10">
              {FACTS.map(({ label, lines }) => (
                <div key={label}>
                  <dt className="mb-1 font-geist-mono text-[12px] tracking-wide whitespace-nowrap text-[#b4b9c2] uppercase">{label}</dt>
                  {lines.map((line, i) => (
                    <dd key={i} className="ds-card-text whitespace-nowrap text-gray-500">{line}</dd>
                  ))}
                </div>
              ))}
            </dl>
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

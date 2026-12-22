import { useEffect, type ReactNode } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import Nav from "../components/Nav";
import WorkGridCard, { CardCaption, type Caption } from "../components/WorkGridCard";
import BrickCover from "../components/BrickCover";
import { projects, type Project } from "../data/projects";
import { splitIntoColumns } from "../lib/columns";
import AgentProfile from "../components/AgentProfile";
import NewYorkTime from "../components/NewYorkTime";

// The work grid, in order: the first half is the left column, the rest the
// right. A card is a case study, or (no project) the AI Playground.
const bySlug = (slug: string) => projects.find((p) => p.slug === slug);
const CARDS: { slug: string; project?: Project; caption: Caption }[] = [
  {
    slug: "ios-app",
    project: bySlug("ios-app"),
    caption: {
      eyebrow: "Neuroscience app · Consumer AI",
      title: "From wellness app to AI coach",
      text: "Rethinking how users interact with a neuroscience-based product.",
    },
  },
  {
    slug: "hirement",
    project: bySlug("hirement"),
    caption: {
      eyebrow: "Hirement · HR Tech",
      title: "Rethinking digital hiring workflows",
      text: "Early-stage product design.",
    },
  },
  {
    slug: "connectiq",
    project: bySlug("connectiq"),
    caption: {
      eyebrow: "ConnectIQ · Enterprise SaaS",
      title: "Making complex field operations manageable",
      text: "Designing an enterprise experience for operational workflows.",
    },
  },
  {
    slug: "experiments",
    caption: {
      eyebrow: "Independent projects",
      title: "Experiments in human–AI interaction",
      text: "Working prototypes and personal explorations.",
    },
  },
];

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
    // Keeps the state, so Work stays pressed in when you flip the view, but
    // marked as settled, so the page doesn't jump to the projects again.
    setParams(on ? { mode: "agent" } : {}, {
      replace: true,
      state: location.state ? { ...location.state, settled: true } : null,
    });

  // "Work" in the header lands on the project grid, with the same 16px above
  // it as the page has on its sides, under the header. Coming from another page the images are
  // still loading, so the page grows after the first scroll: keep it on
  // target until the layout settles (or the visitor scrolls themselves).
  useEffect(() => {
    const state = location.state as { scrollTo?: string; settled?: boolean } | null;
    if (!state?.scrollTo || state.settled) return;
    const id = state.scrollTo;
    const go = () => {
      const el = document.getElementById(id);
      if (el) {
        window.scrollTo({
          top:
            el.getBoundingClientRect().top +
            window.scrollY -
            (document.querySelector("header")?.offsetHeight ?? 0) -
            16,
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
              {/* A comma never starts a line: it stays with its link. */}
              <span className="whitespace-nowrap">
                <Link to="/work/ios-app" className={INTRO_LINK}>consumer AI</Link>,
              </span>{" "}
              <span className="whitespace-nowrap">
                <Link to="/work/connectiq" className={INTRO_LINK}>complex B2B</Link>,
              </span>{" "}
              and <span className="whitespace-nowrap">early-stage</span> product
              development.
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
        // Right under the switch; the gap is only there when the switch is in
        // the header (see .agent-view in index.css).
        <div className="agent-view">
          <AgentProfile />
        </div>
      ) : (
      <>
      {/* On phones the columns dissolve into one list that reads across the rows
          (left, right, left, right), not down the first column and then the second. */}
      <section id="work" className="flex flex-col gap-8 sm:flex-row">
        {splitIntoColumns(CARDS).map((column, i) => (
          <div
            key={i}
            className="max-sm:contents sm:flex sm:flex-1 sm:flex-col sm:gap-8"
          >
            {column.map(({ slug, project, caption }, row) => (
              <div
                key={slug}
                // The last card in each column stretches (side by side only),
                // so both columns end on the same line.
                className={row === column.length - 1 ? "sm:flex-1" : undefined}
                // Phones read across the rows (left, right), so the
                // Neuroscience App comes first.
                style={{ order: row * 2 + i }}
              >
                {project ? (
                  <WorkGridCard project={project} caption={caption} fill={row === column.length - 1} />
                ) : (
                  <Link to="/ai-playground" className="flex h-full flex-col">
                    {/* 4:3, or taller when its column has room: the cover fills
                        it and centres itself. */}
                    <div className="relative flex-1">
                      <div className="aspect-[4/3]" />
                      <div className="absolute inset-0">
                        <BrickCover label="Brick, a checklist app: a note is jotted down, dragged into the marathon goal, and shows up in the calendar" />
                      </div>
                    </div>
                    <CardCaption {...caption} />
                  </Link>
                )}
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

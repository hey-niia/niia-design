import MoreExperiments from "../components/MoreExperiments";
import GitHubIcon from "../components/GitHubIcon";
import Nav from "../components/Nav";
import Zoomable from "../components/Zoomable";

const REPO = "https://github.com/hey-niia/brick-2";

export default function Brick() {
  return (
    <main>
      <Nav />

      <div className="mx-auto max-w-4xl pt-6 md:pt-24">
        <header className="pb-8">
          {/* Same header as the Work case studies. */}
          <p className="mb-4 font-mono text-xs tracking-widest text-gray-400 uppercase">
            Web app <span className="normal-case">for your Mac</span>
          </p>
          <h1 className="mb-4 text-3xl font-medium lg:text-5xl">Brick</h1>
          <p className="mt-4 max-w-2xl">
            A calendar for a life with ADHD. Pick three goals, keep a short
            checklist of next steps, and every bit of effort becomes a brick on
            one continuous timeline — from today out to your whole life, so you
            can see where your time actually goes.
          </p>
        </header>

        <section className="py-8">
          {/* A short silent loop: every look, the calendar, today, a whole life, before you were born, then a new note. */}
          <video
            src="/experiments/brick-demo.mp4"
            poster="/experiments/brick-demo-poster.jpg"
            autoPlay
            muted
            loop
            playsInline
            aria-label="Brick in use: switching through the colour looks, then the calendar, today, a whole life in weeks, the time before you were born, and a new note jotted on the checklist"
            className="mb-12 block aspect-[1200/760] w-full rounded-xl border border-neutral-200 bg-neutral-100"
          />

          {/* Screenshots: checklist, calendar, life. */}
          <div className="mb-12 space-y-6">
            {[
              ["checklist", "Brick's checklist: a column of next steps per goal, with loose notes on the page"],
              ["calendar", "Brick's calendar: three goal lanes with done bricks behind today and planned steps ahead"],
              ["life", "Brick's life view: every week of a life as a square, with past chapters and goals"],
            ].map(([n, alt]) => (
              <div key={n} className="overflow-hidden rounded-xl">
                <Zoomable src={`/experiments/brick-${n}.${n === "calendar" ? "jpg" : "webp"}`} alt={alt} className="w-full" />
              </div>
            ))}
          </div>

          <div className="flex justify-center">
            <a
              href={REPO}
              target="_blank"
              rel="noopener noreferrer"
              className="soft-hover soft-key gap-2 font-mono text-xs tracking-widest text-neutral-700 uppercase"
            >
              Get it on GitHub <span aria-hidden>→</span>
            </a>
          </div>

          <h3 className="mt-12 mb-3 max-w-[46rem] text-[1.375rem] font-semibold">
            Why I made it
          </h3>
          <p className="my-4 max-w-[46rem] text-[1.125rem] leading-[1.8]">
            With ADHD, effort scatters. A week goes by, a lot happened, and it's
            hard to say whether any of it moved the things I actually care
            about. To-do apps show what's left; calendars show what's booked.
            Neither shows the shape of my effort over months and years — or how
            much of my life is already behind me and how much is left.
          </p>
          <p className="my-4 max-w-[46rem] text-[1.125rem] leading-[1.8]">
            Brick keeps it to three goals on purpose. Everything you do lands in
            one of them or in "everything else", so it's always visible which
            goal is getting your time and which one quietly stalled.
          </p>

          <h3 className="mt-12 mb-3 max-w-[46rem] text-[1.375rem] font-semibold">
            How it works
          </h3>
          <ul className="my-4 max-w-[46rem] list-outside list-disc space-y-2 pl-5 text-[1.125rem] leading-[1.8]">
            <li className="pl-1">
              <b className="font-medium">Say what you did.</b> Type or dictate a
              sentence — "this morning I applied for a job, and yesterday
              evening I did 40 minutes of Spanish" — and it becomes bricks at
              the right time, in the right goal.
            </li>
            <li className="pl-1">
              <b className="font-medium">Checklist first.</b> Next steps live
              in a column per goal, with loose thoughts anywhere on the page.
              Tick one off and it's laid on the calendar.
            </li>
            <li className="pl-1">
              <b className="font-medium">One timeline, every zoom.</b> Pinch
              from days to weeks, months and years. Planned steps show ahead of
              today; finished chapters of your life — a degree, a job, a city —
              show behind it.
            </li>
            <li className="pl-1">
              <b className="font-medium">Your life in weeks.</b> Zoom all the
              way out and every week of your life is a square: lived, ahead, and
              the ones you spent on each goal.
            </li>
          </ul>

          <h3 className="mt-12 mb-3 max-w-[46rem] text-[1.375rem] font-semibold">
            Worth knowing
          </h3>
          <p className="my-4 max-w-[46rem] text-[1.125rem] leading-[1.8]">
            Brick runs on your own Mac and keeps everything in a file there,
            with a daily backup — no account, no cloud. To have it understand
            free-form sentences, you add your own Claude API key; without one it
            still works, with a simpler built-in parser for times and goals.
            The README on GitHub walks through setup step by step.
          </p>
        </section>

        <footer className="py-16">
          <div className="flex items-center justify-center">
            <a
              href={REPO}
              target="_blank"
              rel="noopener noreferrer"
              className="soft-hover soft-key gap-2 font-mono text-xs tracking-widest text-neutral-700 uppercase"
            >
              <GitHubIcon className="h-4 w-4" />
              View on GitHub
            </a>
          </div>
        </footer>
      </div>

      <MoreExperiments current="/brick" />
    </main>
  );
}

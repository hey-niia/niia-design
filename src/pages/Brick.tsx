import MoreExperiments from "../components/MoreExperiments";
import GitHubIcon from "../components/GitHubIcon";
import Nav from "../components/Nav";
import Zoomable from "../components/Zoomable";

const REPO = "https://github.com/hey-niia/brick-2";
const LIVE = "/brick-live/index.html";

export default function Brick() {
  return (
    <main>
      <Nav />

      <div className="mx-auto max-w-4xl pt-6 md:pt-24">
        <header className="pb-8">
                    <p className="mb-2 text-sm text-neutral-400">Web app for your Mac</p>
          <h1 className="mb-6 text-[18px] leading-snug font-medium text-neutral-900">Brick</h1>
          <p className="max-w-[40rem] text-base leading-[1.7] text-neutral-600">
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
            className="mb-6 block aspect-[1200/760] w-full rounded-xl border border-neutral-200 bg-neutral-100"
          />

          <div className="flex flex-wrap justify-center gap-3">
            {/* The real app, built browser-only: no server, no AI, everything stays in the visitor's browser. */}
            <a
              href={LIVE}
              target="_blank"
              rel="noopener"
              className="soft-hover soft-key gap-2 text-sm text-neutral-900"
            >
              See live <span aria-hidden>↗</span>
            </a>
            <a
              href={REPO}
              target="_blank"
              rel="noopener noreferrer"
              className="soft-hover soft-key gap-2 text-sm text-neutral-900"
            >
              Get it on GitHub <span aria-hidden>→</span>
            </a>
          </div>

          {/* Screenshots: checklist, calendar, life. */}
          <div className="mt-12 mb-12 space-y-6">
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


          <h3 className="mt-14 mb-3 max-w-[40rem] text-base font-medium text-neutral-900">
            Why I made it
          </h3>
          <p className="my-4 max-w-[40rem] text-base leading-[1.7] text-neutral-600">
            To-do lists track tasks. Calendars track time. I wanted something
            that tracks progress and puts it in the context of a lifetime.
            Brick gives you just three goals. Because when everything is a
            priority, nothing is.
          </p>

          <h3 className="mt-14 mb-3 max-w-[40rem] text-base font-medium text-neutral-900">
            How it works
          </h3>
          <ul className="my-4 max-w-[40rem] space-y-2 text-base leading-[1.7] text-neutral-600">
            <li className="flex gap-3">
              <span aria-hidden className="text-neutral-300">+</span>
              <span>Tell Brick what you did. AI turns your messy thoughts into neatly placed bricks.</span>
            </li>
            <li className="flex gap-3">
              <span aria-hidden className="text-neutral-300">+</span>
              <span>Check off a task and watch it become part of your timeline.</span>
            </li>
            <li className="flex gap-3">
              <span aria-hidden className="text-neutral-300">+</span>
              <span>Get perspective: from today's little wins to entire chapters of your life.</span>
            </li>
            <li className="flex gap-3">
              <span aria-hidden className="text-neutral-300">+</span>
              <span>See the bigger picture: where you've been, what's ahead, and what you're building along the way.</span>
            </li>
          </ul>

          <h3 className="mt-14 mb-3 max-w-[40rem] text-base font-medium text-neutral-900">
            Worth knowing
          </h3>
          <p className="my-4 max-w-[40rem] text-base leading-[1.7] text-neutral-600">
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
              className="soft-hover soft-key gap-2 text-sm text-neutral-900"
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

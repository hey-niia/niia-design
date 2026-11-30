import MoreExperiments from "../components/MoreExperiments";
import Nav from "../components/Nav";
import Zoomable from "../components/Zoomable";

const skins = [
  {
    src: "/experiments/skin-settings.webp",
    name: "Settings",
    caption:
      "Pick a skin, set the paper grain, tilt the sheets, choose how chats get sent.",
    alt: "Skin settings panel with the neon, kraft, fold and vellum skins, a grain slider and paper toggles",
  },
  {
    src: "/experiments/skin-neon.webp",
    name: "Neon",
    caption: "Flat and bright on black.",
    alt: "Skin board in the neon skin: bright pink, yellow, blue and green paper folders on black",
  },
  {
    src: "/experiments/skin-vellum.webp",
    name: "Vellum",
    caption: "Quiet, almost white — a single yellow sheet stands out.",
    alt: "Skin board in the vellum skin: off-white and grey folders with two yellow ones",
  },
];

const paragraph = "my-2 max-w-[40rem] text-[14px] leading-[1.5] font-normal text-[#77766f]";
const heading = "mt-8 mb-1 first:mt-0 max-w-[40rem] text-[13px] font-semibold text-neutral-900";

export default function Skin() {
  return (
    <main>
      <Nav />

      <div className="mx-auto max-w-4xl pt-6 md:pt-24">
        {/* Like a docs page: title and one line, the first picture straight
            after, the download button under it, then the rest. */}
        <header className="pb-10">
          <div>
            <p className="mb-2 text-[12px] text-neutral-400">
              Chrome extension
            </p>
            <h1 className="mb-2 text-[16px] leading-snug font-medium text-neutral-900">
              AI Skins
            </h1>
            <p className="max-w-[40rem] text-[14px] leading-[1.5] font-normal text-[#77766f]">
              A Chrome extension for customizing the look and feel of Claude
              and ChatGPT.
            </p>
          </div>
        </header>

        {/* Every picture first, then the words. */}
        <section className="space-y-6">
          {[
            {
              src: "/experiments/skin-cover.webp",
              alt: "Skin board in the kraft skin: conversations sorted into risograph-colored paper folders, private ones in vellum envelopes",
            },
            ...skins,
            {
              src: "/experiments/skin-chat.webp",
              alt: "An open Skin conversation on a blue sheet of paper, filed under board / design / reading, with Claude's answer and image results",
            },
          ].map((s, i) => (
            <div key={s.src}>
              <div className="bg-black">
                <Zoomable src={s.src} alt={s.alt} className="w-full" />
              </div>
              {i === 0 && (
                // 56px above and below: clears the
                // button's soft white glow off the pictures, same gap both sides.
                <div className="my-14">
                  <div className="flex w-full flex-wrap justify-center gap-3">
                    <a
                      href="https://github.com/hey-niia/skin-extension/releases/latest"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="soft-hover soft-key gap-2 font-mono text-xs tracking-widest text-neutral-700 uppercase"
                    >
                      Download extension <span aria-hidden>→</span>
                    </a>
                  </div>
                </div>
              )}
            </div>
          ))}
        </section>

        <section className="pt-6 pb-16">
          <h3 className={heading}>The idea</h3>
          <p className={paragraph}>
            Instead of the default chat UI, you see your own board. Every
            conversation is sorted into a folder, and every folder is a sheet of
            paper you style yourself: color, image, label, or no label at all.
          </p>
          <p className={paragraph}>
            Browser-only: no servers, no accounts, no API calls.
          </p>

          <h3 className={heading}>What it does</h3>
          <ul className="my-2 max-w-[40rem] text-[14px] leading-[1.5] font-normal text-[#77766f]">
            <li>Folders — your chats, sorted onto sheets of paper</li>
            <li>Auto-sort — by words, learns from your moves</li>
            <li>Private — hide names, blur titles, seal in envelopes</li>
            <li>Chat — write, attach photos, read and reply on paper</li>
            <li>Switch — chat ⇄ Claude Code, one small skin tab</li>
          </ul>

          <h3 className={heading}>Privacy</h3>
          <ul className="my-2 max-w-[40rem] text-[14px] leading-[1.5] font-normal text-[#77766f]">
            <li>
              Reads only chat links already visible on the page (the sidebar,
              the Recents page). It does not call Claude's or ChatGPT's API, and
              it makes no network requests of its own.
            </li>
            <li>
              Stores chat titles, links and settings only in this browser.
            </li>
            <li>Runs only on claude.ai and chatgpt.com.</li>
          </ul>

          <h3 className={heading}>Skins</h3>
          <p className={paragraph}>
            The design direction is analog paper — grain, soft shadows, folded
            corners, vellum envelopes for private folders. Pick a skin in
            settings and the same board changes paper.
          </p>

          <h3 className={heading}>Status</h3>
          <p className={paragraph}>
            Out now as a browser extension for Chrome, Arc, Edge and Brave.
            Download the zip, unzip it, and load it on{" "}
            <code>chrome://extensions</code> with Developer mode on.
          </p>
        </section>

        <footer className="pb-16">
          <div className="flex items-center justify-center">
              <a
                href="https://github.com/hey-niia/skin-extension/releases/latest"
                target="_blank"
                rel="noopener noreferrer"
                className="soft-hover soft-key gap-2 font-mono text-xs tracking-widest text-neutral-700 uppercase"
              >
                Download extension <span aria-hidden>→</span>
              </a>
          </div>
        </footer>
      </div>

      <MoreExperiments current="/skin" />
    </main>
  );
}

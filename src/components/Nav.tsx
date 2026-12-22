import { Link, useLocation } from "react-router-dom";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import AIPlaygroundNavLink from "./AIPlaygroundNavLink";
import { useNiiaChat } from "../context/useNiiaChat";

const LINKEDIN_URL = "https://www.linkedin.com/in/niia-bieliavtseva/";

/** `aside` takes the place of Email / LinkedIn on the right (the home page
 * puts its Human / Agent switch there). The menu keeps both links. When the
 * header collapses into the menu, `aside` is not shown here.
 *
 * It stays at the top of the window as the page scrolls. Its height is in
 * --header-h, for whatever has to sit under it. */
export default function Nav({ aside }: { aside?: ReactNode } = {}) {
  const { pathname, state } = useLocation();
  // Home on its own isn't "Work": the key goes in once Work has been clicked,
  // and stays in until you leave the page or click the name.
  const workActive =
    pathname === "/" && (state as { scrollTo?: string } | null)?.scrollTo === "work";
  const { openWelcome, close, isOpen: isChatOpen } = useNiiaChat();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [fitsInline, setFitsInline] = useState(true);
  /** The page has moved under it: a hairline sets it off. */
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);

  // Rather than guessing a fixed breakpoint (which leaves a dead zone where
  // the nav no longer fits but the mobile menu hasn't kicked in yet, causing
  // it to wrap onto its own line), measure the full single-line layout's
  // natural width off-screen and compare it to the header's actual width.
  useLayoutEffect(() => {
    const header = headerRef.current;
    const measure = measureRef.current;
    if (!header || !measure) return;

    const checkFit = () => {
      const style = getComputedStyle(header);
      const availableWidth =
        header.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      const fits = measure.scrollWidth <= availableWidth;
      setFitsInline(fits);
      if (fits) setIsMenuOpen(false);
      document.documentElement.style.setProperty("--header-h", `${header.offsetHeight}px`);
    };
    checkFit();

    const observer = new ResizeObserver(checkFit);
    observer.observe(header);
    // Also re-check when spacing changes without the header resizing
    // (the dev tweak panel fires a resize event after each change).
    window.addEventListener("resize", checkFit);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", checkFit);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
    <header
      ref={headerRef}
      // Lets a page show its own copy of `aside` elsewhere when the header
      // has collapsed into the menu (see Home).
      data-inline={fitsInline ? "true" : "false"}
      className={`fixed inset-x-0 top-0 z-30 border-b bg-[var(--site-bg)] px-4 pt-3 pb-4 font-geist-mono text-[12px] tracking-wide uppercase transition-colors ${
        scrolled || isMenuOpen ? "border-black/10" : "border-transparent"
      }`}
    >
      <div
        ref={measureRef}
        aria-hidden
        className="pointer-events-none invisible fixed top-[-9999px] left-[-9999px] flex items-baseline gap-x-8 whitespace-nowrap"
      >
        <span className="flex items-baseline gap-x-2">
          <span className="font-medium">Niia Bieliavtseva</span>
          <span>Product Designer + Engineer</span>
        </span>
        <span className="flex items-center gap-x-[var(--nav-gap)]">
          <span className="soft-hover">Work</span>
          <span className="soft-hover">AI Playground</span>
          <span className="soft-hover">About</span>
          <span className="soft-hover">✦ Niia AI</span>
        </span>
        <span className="flex items-center gap-x-[var(--nav-gap)]">
          <span className="soft-hover">Email</span>
          <span className="soft-hover">LinkedIn</span>
        </span>
      </div>

      <div className={`flex justify-between gap-x-8 ${fitsInline ? "items-center" : "items-start"}`}>
        <p className={`flex gap-x-2 ${fitsInline ? "items-baseline" : "flex-col"}`}>
          <Link to="/" className="t-name text-gray-500">
            Niia Bieliavtseva
          </Link>
          <Link to="/" className="t-role text-[#b4b9c2] transition-colors hover:text-[var(--site-accent)]">
            Product Designer + Engineer
          </Link>
        </p>

        {fitsInline ? (
          <>
            <nav className="flex items-center gap-x-[var(--nav-gap)] text-gray-500">
              <Link to="/" state={{ scrollTo: "work" }} className={`soft-hover ${workActive ? "nav-active" : ""}`}>
                Work
              </Link>
              <AIPlaygroundNavLink className="soft-hover" />
              <Link to="/about" className={`soft-hover ${pathname === "/about" ? "nav-active" : ""}`}>
                About
              </Link>
              {/* Stays pressed while the chat is open; clicking again closes it. */}
              <button
                type="button"
                onClick={isChatOpen ? close : openWelcome}
                aria-pressed={isChatOpen}
                className={`soft-hover flex cursor-pointer items-center gap-1 hover:text-[var(--site-accent)] ${isChatOpen ? "nav-active" : ""}`}
              >
                <span aria-hidden className="text-[15px] leading-none">✦</span> Niia AI
              </button>
            </nav>

            {aside ?? (
              <div className="flex items-center gap-x-[var(--nav-gap)] text-gray-500">
                <a className="soft-hover" href="mailto:niia.bieliavtseva@gmail.com" target="_blank" rel="noopener noreferrer">
                  Email
                </a>
                <a className="soft-hover" href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">
                  LinkedIn
                </a>
              </div>
            )}
          </>
        ) : (
          <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setIsMenuOpen((open) => !open)}
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMenuOpen}
            className="flex h-6 w-6 flex-col items-center justify-center gap-1.5"
          >
            <span
              className={`block h-px w-5 bg-current transition-transform ${isMenuOpen ? "translate-y-[3px] rotate-45" : ""}`}
            />
            <span
              className={`block h-px w-5 bg-current transition-transform ${isMenuOpen ? "-translate-y-[3px] -rotate-45" : ""}`}
            />
          </button>
          </div>
        )}
      </div>

      {/* Hangs over the page, so opening it halfway down moves nothing. */}
      {!fitsInline && isMenuOpen && (
        <nav className="absolute inset-x-0 top-full flex max-h-[calc(100svh-var(--header-h))] flex-col gap-4 overflow-y-auto border-b border-black/10 bg-[var(--site-bg)] px-4 pt-2 pb-6 text-gray-400">
          <Link
            to="/"
            state={{ scrollTo: "work" }}
            onClick={() => setIsMenuOpen(false)}
            className={workActive ? "nav-active" : undefined}
          >
            Work
          </Link>
          <AIPlaygroundNavLink />
          <Link
            to="/about"
            onClick={() => setIsMenuOpen(false)}
            className={pathname === "/about" ? "nav-active" : undefined}
          >
            About
          </Link>
          <button
            type="button"
            onClick={() => {
              setIsMenuOpen(false);
              openWelcome();
            }}
            className="flex cursor-pointer items-center gap-1 text-left hover:text-[var(--site-accent)]"
          >
            <span aria-hidden className="text-[15px]">✦</span> Niia AI
          </button>
          <div className="border-t border-gray-200" />
          <a href="mailto:niia.bieliavtseva@gmail.com" target="_blank" rel="noopener noreferrer">
            Email
          </a>
          <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
        </nav>
      )}
    </header>
    {/* The room it takes at the top of the page. */}
    <div aria-hidden className="h-[var(--header-h)]" />
    </>
  );
}

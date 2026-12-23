import { Link } from "react-router-dom";

/**
 * The way back to the work, at a case study's left edge whatever the column's
 * width: right under the name in the header from the start, and there it stays
 * on scroll, on the white bar (ViewSwitch). Put it first in the page's column:
 * its top margin takes back all but 8px of the page's top padding, and on a
 * wide window, where it's beside the column, it takes no room there.
 */
export default function BackArrow() {
  return (
    <div className="sticky top-[calc(var(--header-h)+8px)] z-[25] -mt-2 mb-7 ml-[calc(50%-50vw+16px)] size-9 md:-mt-10 min-[1200px]:mb-1">
      <Link
        to="/"
        aria-label="Back to all work"
        className="flex size-9 items-center justify-center rounded-full bg-white text-gray-500 shadow-[0_4px_16px_rgba(0,0,0,0.08)] transition-[background-color,color,box-shadow] duration-300 hover:text-[var(--site-accent)]"
      >
        <svg viewBox="0 0 16 16" className="block size-4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M13 8H3.2M7.2 3.8 3 8l4.2 4.2" />
        </svg>
      </Link>
    </div>
  );
}

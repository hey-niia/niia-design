/**
 * What the things that stay put on scroll (SideRail, ViewSwitch) have behind
 * them: anything marked `data-ground="dark"`, or the light page. Sets
 * `data-on` on each of `els`, for the styles to follow.
 */
export function markGround(els: Iterable<HTMLElement>) {
  const grounds = [...document.querySelectorAll('[data-ground="dark"]')].map((el) => el.getBoundingClientRect());
  const marks = [...els].map((el) => {
    const box = el.getBoundingClientRect();
    const middle = box.top + box.height / 2;
    return { el, dark: grounds.some((g) => g.top <= middle && g.bottom >= middle) };
  });
  for (const { el, dark } of marks) el.dataset.on = dark ? "dark" : "light";
}

/** Runs `check` now and then once per frame while the page scrolls or resizes. */
export function onScrollFrame(check: () => void) {
  let frame = 0;
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(() => {
      frame = 0;
      check();
    });
  };
  schedule();
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
  };
}

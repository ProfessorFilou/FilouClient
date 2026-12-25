/** Eine gemeinsame Mausposition fuer alle Effekte, damit nicht jeder selbst lauscht. */
export const pointer = { x: -9999, y: -9999, seen: false };

window.addEventListener(
  "pointermove",
  (event) => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.seen = true;
  },
  { passive: true },
);

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

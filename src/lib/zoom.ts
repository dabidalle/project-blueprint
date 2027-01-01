/** Plain depth transition, for the routes that have no word to carry across. */

const OUT = { duration: 280, easing: "cubic-bezier(0.6, 0, 0.9, 0.4)", fill: "forwards" } as const;
const IN = { duration: 560, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "backwards" } as const;

/** Scaling a tall page must pivot on what is on screen, not on the middle of the document. */
function viewportCenter(el: HTMLElement) {
  return `50% ${window.innerHeight / 2 - el.getBoundingClientRect().top}px`;
}

/** Push the current page toward or away from the viewer. */
export function zoomOut(main: HTMLElement, goingHome: boolean) {
  const transformOrigin = viewportCenter(main);
  return main.animate(
    [
      { transformOrigin, transform: "scale(1)", opacity: 1 },
      { transformOrigin, transform: `scale(${goingHome ? 0.82 : 1.22})`, opacity: 0 },
    ],
    OUT
  );
}

/** Home arrives from the depth the previous page left behind. */
export function zoomIn(main: HTMLElement, goingHome: boolean) {
  const transformOrigin = viewportCenter(main);
  return main.animate(
    [
      { transformOrigin, transform: `scale(${goingHome ? 1.12 : 0.88})`, opacity: 0 },
      { transformOrigin, transform: "scale(1)", opacity: 1 },
    ],
    IN
  );
}

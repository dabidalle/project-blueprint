/** "Fly into it" page transition, animated on the live DOM so large text stays sharp. */

const OUT = { duration: 460, easing: "cubic-bezier(0.6, 0, 0.9, 0.4)", fill: "forwards" } as const;
const IN = { duration: 560, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "backwards" } as const;

/** Scaling a tall page must pivot on what is on screen, not on the middle of the document. */
function viewportCenter(el: HTMLElement) {
  return `50% ${window.innerHeight / 2 - el.getBoundingClientRect().top}px`;
}

/** Push the current page toward or away from the viewer. */
export function zoomOut(main: HTMLElement, goingHome: boolean, title: HTMLElement | null) {
  const transformOrigin = viewportCenter(main);

  if (!title) {
    return [
      main.animate(
        [
          { transformOrigin, transform: "scale(1)", opacity: 1 },
          { transformOrigin, transform: `scale(${goingHome ? 0.82 : 1.22})`, opacity: 0 },
        ],
        { ...OUT, duration: 280 }
      ),
    ];
  }

  // Fly the chosen title to the middle of the screen and straight through the viewer.
  const box = title.getBoundingClientRect();
  const dx = window.innerWidth / 2 - (box.left + box.width / 2);
  const dy = window.innerHeight / 2 - (box.top + box.height / 2);
  const scale = Math.max(6, (window.innerWidth / box.width) * 3.5);

  const others = [...main.querySelectorAll<HTMLElement>("[data-zoom-title]")].filter(
    (el) => el !== title
  );
  const hero = main.querySelector<HTMLElement>(".hero");

  return [
    title.animate(
      [
        { transform: "translate(0px, 0px) scale(1)", opacity: 1 },
        { opacity: 1, offset: 0.55 },
        { transform: `translate(${dx}px, ${dy}px) scale(${scale})`, opacity: 0 },
      ],
      OUT
    ),
    ...[...others, ...main.querySelectorAll("[data-zoom-fade]"), ...(hero ? [hero] : [])].map((el) =>
      el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: "forwards" })
    ),
  ];
}

/** The next page arrives from the depth the previous one left behind. */
export function zoomIn(main: HTMLElement, goingHome: boolean) {
  const transformOrigin = viewportCenter(main);
  return main.animate(
    [
      {
        transformOrigin,
        transform: `scale(${goingHome ? 1.3 : 0.72})`,
        opacity: 0,
        filter: "blur(8px)",
      },
      { transformOrigin, transform: "scale(1)", opacity: 1, filter: "blur(0px)" },
    ],
    IN
  );
}

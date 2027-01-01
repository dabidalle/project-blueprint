/**
 * The chapter's name lifts off one page and lands on the next, letter by letter,
 * snapping onto drafting guides. The letters are copies in a fixed layer above both pages.
 */

const LIFT = 14;
const EXPO = "cubic-bezier(0.16, 1, 0.3, 1)";
const GLIDE = "cubic-bezier(0.7, 0, 0.2, 1)";

export interface Flight {
  href: string;
  /** Resolves once the old page is gone and it is safe to change route. */
  departed: Animation;
  /** Fly to `target` on the new page. */
  land: (target: HTMLElement | null) => void;
  cancel: () => void;
}

const lettersOf = (word: HTMLElement) => [...word.querySelectorAll<HTMLElement>("[data-letter]")];

/** Make `copy` look exactly like `letter` does on screen, CSS scaling included. */
function place(copy: HTMLElement, letter: HTMLElement, box: DOMRect) {
  const style = getComputedStyle(letter);
  const zoom = box.height / letter.offsetHeight || 1;
  Object.assign(copy.style, {
    left: `${box.left}px`,
    top: `${box.top}px`,
    height: `${box.height}px`,
    lineHeight: `${box.height}px`,
    fontFamily: style.fontFamily,
    fontWeight: style.fontWeight,
    fontSize: `${parseFloat(style.fontSize) * zoom}px`,
    color: style.color,
  });
}

/** Construction lines around the landing spot, labelled with its real size. */
function draftGuides(layer: HTMLElement, box: DOMRect) {
  const draw = (className: string, style: Partial<CSSStyleDeclaration>, axis: "X" | "Y", delay: number) => {
    const line = document.createElement("span");
    line.className = className;
    Object.assign(line.style, style);
    layer.append(line);
    line.animate(
      [
        { transform: `scale${axis}(0)`, opacity: 1, easing: EXPO },
        { transform: `scale${axis}(1)`, opacity: 1, offset: 0.45 },
        { transform: `scale${axis}(1)`, opacity: 1, offset: 0.72 },
        { transform: `scale${axis}(1)`, opacity: 0 },
      ],
      { duration: 1500, delay, fill: "both" }
    );
  };

  draw("flight-guide is-h", { top: `${box.top + box.height * 0.17}px` }, "X", 0);
  draw("flight-guide is-h", { top: `${box.top + box.height * 0.8}px` }, "X", 90);
  draw("flight-guide is-v", { left: `${box.left - 2}px` }, "Y", 60);
  draw("flight-guide is-v", { left: `${box.right + 2}px` }, "Y", 150);

  const size = document.createElement("span");
  size.className = "flight-size";
  size.textContent = `${Math.round(box.width)} × ${Math.round(box.height)}`;
  Object.assign(size.style, { left: `${box.left}px`, top: `${box.bottom + 4}px` });
  layer.append(size);
  size.animate([{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], {
    duration: 1300,
    delay: 250,
    fill: "both",
  });
}

export function takeOff(main: HTMLElement, word: HTMLElement, href: string): Flight | null {
  const letters = lettersOf(word);
  const bounds = word.getBoundingClientRect();
  if (!letters.length || bounds.bottom <= 0 || bounds.top >= window.innerHeight) return null;

  const layer = document.createElement("div");
  layer.className = "flight-layer";
  layer.setAttribute("aria-hidden", "true");

  const flyers = letters.map((letter, i) => {
    const from = letter.getBoundingClientRect();
    const copy = document.createElement("span");
    copy.className = "flight-letter";
    copy.textContent = letter.dataset.letter ?? "";
    place(copy, letter, from);
    layer.append(copy);
    const lift = copy.animate([{ transform: "translateY(0)" }, { transform: `translateY(-${LIFT}px)` }], {
      duration: 180,
      delay: Math.min(i * 6, 60),
      easing: EXPO,
      fill: "forwards",
    });
    return { copy, from, lift };
  });
  document.body.append(layer);
  word.style.visibility = "hidden";

  // Leftover trackpad momentum would move the landing spot while letters are in the air.
  const hold = (e: Event) => e.preventDefault();
  window.addEventListener("wheel", hold, { passive: false });
  window.addEventListener("touchmove", hold, { passive: false });
  const release = () => {
    window.removeEventListener("wheel", hold);
    window.removeEventListener("touchmove", hold);
  };

  let landing: HTMLElement | null = null;
  let frame = 0;
  const cancel = () => {
    cancelAnimationFrame(frame);
    window.clearTimeout(safety);
    release();
    layer.remove();
    word.style.visibility = "";
    if (landing) landing.style.visibility = "";
  };
  const safety = window.setTimeout(cancel, 4000);

  const departed = main.animate([{ opacity: 0 }], { duration: 240, fill: "forwards" });

  const land = (target: HTMLElement | null) => {
    // Gone already if the route took longer than the safety timer.
    if (!target || !layer.isConnected) return cancel();
    landing = target;
    target.style.visibility = "hidden";

    // One frame later, so the new page has settled its scroll position.
    frame = requestAnimationFrame(() => {
      const spots = lettersOf(target);
      if (spots.length !== flyers.length) return cancel();

      draftGuides(layer, target.getBoundingClientRect());

      const stagger = Math.min(30, 240 / spots.length);
      const flights = flyers.map(({ copy, from, lift }, i) => {
        const to = spots[i].getBoundingClientRect();
        const dx = from.left - to.left;
        const dy = from.top - LIFT - to.top;
        const k = from.height / to.height;
        const arc = 40 + (i % 3) * 24;
        const tilt = (i % 2 ? 1 : -1) * 7;
        lift.cancel();
        place(copy, spots[i], to);
        return copy.animate(
          [
            { transform: `translate(${dx}px, ${dy}px) scale(${k}) rotate(0deg)` },
            {
              transform: `translate(${dx / 2}px, ${dy / 2 - arc}px) scale(${(k + 1) / 2}) rotate(${tilt}deg)`,
            },
            { transform: "translate(0px, 0px) scale(1) rotate(0deg)" },
          ],
          { duration: 820, delay: i * stagger, easing: GLIDE, fill: "both" }
        );
      });

      // Swap the copies for the real heading, then let the guides finish fading.
      Promise.all(flights.map((flight) => flight.finished)).then(() => {
        release();
        target.style.visibility = "";
        flyers.forEach(({ copy }) => copy.remove());
        window.clearTimeout(safety);
        window.setTimeout(cancel, 700);
      }, cancel);
    });
  };

  return { href, departed, land, cancel };
}

/**
 * Every chapter assembles in its own way, matched to what it is about, while the shared
 * flying title (lib/flight) ties them together. Only what is on screen is animated.
 */

const EXPO = "cubic-bezier(0.16, 1, 0.3, 1)";
const SPRING = "cubic-bezier(0.34, 1.56, 0.64, 1)";

/** Real tokens from the design system. */
const PAINT = ["#dc2626", "#e6b84c", "#10b981", "#2563eb", "#9333ea"];

interface Stage {
  main: HTMLElement;
  /** Blocks on screen, in reading order. None of them contains the chapter title. */
  pieces: HTMLElement[];
  /** When the content should begin to appear, in ms. */
  start: number;
  /** Animate, and have it cancelled if the reader leaves early. */
  play: (el: Element, frames: Keyframe[], options: KeyframeAnimationOptions) => Animation;
  /** Add a temporary decoration above the page. */
  draw: (className: string, style?: Partial<CSSStyleDeclaration>) => HTMLElement;
  /** Run `step` every frame until `until` has finished. */
  follow: (until: Animation, step: () => void) => void;
}

type Entrance = (stage: Stage) => void;

const ENTRANCES: Record<string, Entrance> = {
  // Scattered thoughts settle into one system.
  "/mindset": ({ pieces, start, play }) => {
    const from = [
      [-90, 40, -5],
      [0, 90, 3],
      [90, 40, 5],
      [-70, -30, 4],
      [70, -30, -4],
    ];
    pieces.forEach((el, i) => {
      const [x, y, turn] = from[i % from.length];
      play(
        el,
        [
          { opacity: 0, transform: `translate(${x}px, ${y}px) rotate(${turn}deg) scale(0.92)` },
          { opacity: 1, transform: "none" },
        ],
        { duration: 850, delay: start + i * 65, easing: EXPO }
      );
    });
  },

  // Layers drop onto the stack one by one.
  "/stack": ({ pieces, start, play }) => {
    pieces.forEach((el, i) =>
      play(
        el,
        [
          { opacity: 0, transform: "translateY(-70px)" },
          { opacity: 1, offset: 0.4 },
          { opacity: 1, transform: "translateY(0)" },
        ],
        { duration: 620, delay: start + i * 75, easing: SPRING }
      )
    );
  },

  // A folder tree unfolds: a trunk runs down and each block branches off it.
  "/architecture": ({ pieces, start, play, draw }) => {
    if (!pieces.length) return;
    const boxes = pieces.map((el) => el.getBoundingClientRect());
    const x = Math.max(4, Math.min(...boxes.map((box) => box.left)) - 14);
    const top = boxes[0].top;
    const bottom = Math.min(window.innerHeight, boxes[boxes.length - 1].bottom);
    const fade = [{ opacity: 1 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }];

    const trunk = draw("entrance-line", {
      left: `${x}px`,
      top: `${top}px`,
      width: "1.5px",
      height: `${bottom - top}px`,
      transformOrigin: "top",
    });
    play(trunk, [{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }], {
      duration: 900,
      delay: start,
      easing: EXPO,
      fill: "both",
    });
    play(trunk, fade, { duration: 1700, delay: start, fill: "forwards" });

    pieces.forEach((el, i) => {
      const delay = start + 80 + i * 75;
      const box = boxes[i];
      const branch = draw("entrance-line", {
        left: `${x}px`,
        top: `${box.top + Math.min(box.height / 2, 28)}px`,
        width: `${Math.max(8, box.left - x - 3)}px`,
        height: "1.5px",
        transformOrigin: "left",
      });
      play(branch, [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], {
        duration: 320,
        delay,
        easing: EXPO,
        fill: "both",
      });
      play(branch, fade, { duration: 1300, delay, fill: "forwards" });
      play(
        el,
        [
          { opacity: 0, transform: "translateX(-52px)" },
          { opacity: 1, transform: "translateX(0)" },
        ],
        { duration: 600, delay: delay + 90, easing: EXPO }
      );
    });
  },

  // The palette sweeps across and paints the page in.
  "/design": ({ pieces, play, draw, start }) => {
    const band = 100 / PAINT.length;
    PAINT.forEach((color, i) => {
      const stripe = draw("entrance-paint", {
        top: `${i * band}%`,
        height: `calc(${band}% + 1px)`,
        backgroundColor: color,
      });
      play(
        stripe,
        [
          { transform: "translateX(-101%)", easing: EXPO },
          { transform: "translateX(0)", offset: 0.48, easing: "cubic-bezier(0.7, 0, 0.84, 0)" },
          { transform: "translateX(101%)" },
        ],
        { duration: 1000, delay: Math.max(0, start - 300) + i * 55, fill: "both" }
      );
    });
    pieces.forEach((el, i) =>
      play(
        el,
        [
          { opacity: 0, transform: "scale(0.95)" },
          { opacity: 1, transform: "scale(1)" },
        ],
        { duration: 600, delay: start + 300 + i * 30, easing: EXPO }
      )
    );
  },

  // The page starts as a phone and stretches to your screen, reading out its real width.
  "/responsive": ({ main, start, play, draw, follow }) => {
    const { left, width } = main.getBoundingClientRect();
    const side = (width - Math.min(390, width * 0.6)) / 2;
    const timing = { duration: 1400, delay: Math.max(0, start - 200), fill: "both" } as const;
    const glide = "cubic-bezier(0.76, 0, 0.24, 1)";
    const steps = <T extends Keyframe>(narrow: T, wide: T) => [
      narrow,
      { ...narrow, offset: 0.35, easing: glide },
      wide,
    ];

    const reveal = play(
      main,
      steps(
        { clipPath: `inset(0px ${side}px 0px ${side}px round 32px)` },
        { clipPath: "inset(0px 0px 0px 0px round 0px)" }
      ),
      { ...timing, fill: "backwards" }
    );
    const edges = [
      { at: left, shift: side },
      { at: left + width - 2, shift: -side },
    ].map(({ at, shift }) => {
      const edge = draw("entrance-line", { left: `${at}px`, top: "0", bottom: "0", width: "2px" });
      play(edge, steps({ transform: `translateX(${shift}px)` }, { transform: "translateX(0px)" }), timing);
      play(edge, [{ opacity: 1 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], timing);
      return edge;
    });

    const readout = draw("entrance-readout");
    play(readout, [{ opacity: 1 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], timing);
    follow(reveal, () => {
      const span = edges[1].getBoundingClientRect().right - edges[0].getBoundingClientRect().left;
      readout.textContent = `${Math.round(span)} px`;
    });
  },

  // Each block is typed out behind a caret.
  "/code": ({ pieces, start, play, draw }) => {
    pieces.forEach((el, i) => {
      const box = el.getBoundingClientRect();
      const timing = { duration: 520, delay: start + i * 110, easing: "steps(22, end)" };
      play(el, [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)" }], timing);
      const caret = draw("entrance-caret", {
        left: `${box.left}px`,
        top: `${box.top}px`,
        height: `${Math.min(box.height, 24)}px`,
      });
      play(
        caret,
        [
          { opacity: 1, transform: "translateX(0px)" },
          { opacity: 1, transform: `translateX(${Math.max(0, box.width - 10)}px)` },
        ],
        { ...timing, fill: "none" }
      );
    });
  },

  // Take-off: speed lines fall away as the blocks launch into place.
  "/preflight": ({ pieces, start, play, draw }) => {
    for (let i = 0; i < 16; i++) {
      const line = draw("entrance-speed", { left: `${(i * 61 + 7) % 100}%` });
      play(
        line,
        [
          { transform: "translateY(-140px)", opacity: 0.9 },
          { transform: `translateY(${window.innerHeight + 140}px)`, opacity: 0.2 },
        ],
        { duration: 520, delay: Math.max(0, start - 200) + ((i * 7) % 16) * 38, easing: "ease-in" }
      );
    }
    pieces.forEach((el, i) =>
      play(
        el,
        [
          { opacity: 0, transform: "translateY(160px)" },
          { opacity: 1, offset: 0.35 },
          { opacity: 1, transform: "translateY(0)" },
        ],
        { duration: 720, delay: start + i * 55, easing: "cubic-bezier(0.22, 1.3, 0.36, 1)" }
      )
    );
  },

  // A crawler's scan line passes down the page and brings each block into focus.
  "/seo": ({ pieces, start, play, draw }) => {
    const sweep = 1200;
    const begin = Math.max(0, start - 100);
    const beam = draw("entrance-scan");
    play(
      beam,
      [{ transform: "translateY(0px)" }, { transform: `translateY(${window.innerHeight + 140}px)` }],
      { duration: sweep, delay: begin, easing: "linear" }
    );
    pieces.forEach((el) => {
      const at = Math.max(0, el.getBoundingClientRect().top) / window.innerHeight;
      play(
        el,
        [
          { opacity: 0, transform: "scale(1.05)" },
          { opacity: 1, transform: "scale(1)" },
        ],
        { duration: 450, delay: begin + at * sweep, easing: EXPO }
      );
    });
  },
};

/** Going home, the rows ripple out from the one the title is landing on. */
const home = (from: string): Entrance => {
  return ({ main, start, play }) => {
    const rows = [...main.querySelectorAll<HTMLElement>(".section-index-link")];
    const landing = rows.findIndex((row) => row.getAttribute("href") === from);
    rows.forEach((row, i) => {
      if (i === landing) return;
      play(
        row,
        [
          { opacity: 0, transform: "translateY(36px)" },
          { opacity: 1, transform: "translateY(0)" },
        ],
        { duration: 700, delay: start - 160 + Math.abs(i - landing) * 55, easing: EXPO }
      );
    });
  };
};

const GRIDS = ".bento-grid, .preflight, .preflight-steps, .seo-grid";

/** Grids, lists and tables animate card by card and row by row. */
function split(el: Element): Element[] {
  if (el.matches(GRIDS)) return [...el.children].flatMap(split);
  const rows = el.matches(".table-wrap") ? [...el.querySelectorAll("tbody tr")] : [];
  return rows.length ? rows : [el];
}

function piecesOf(main: HTMLElement) {
  const head = main.querySelector(".section-head");
  const section = head?.parentElement;
  if (!head || !section) return [];

  const blocks = [
    ...[...head.children].filter((el) => !el.classList.contains("chapter-mark")),
    ...[...section.children].filter(
      (el) => el !== head && !el.classList.contains("glyph-watermark")
    ),
  ];
  return blocks
    .flatMap(split)
    .filter((el) => {
      const box = el.getBoundingClientRect();
      return box.height > 0 && box.bottom > 0 && box.top < window.innerHeight;
    })
    .slice(0, 24) as HTMLElement[];
}

/** Play the entrance of the page now in `main`. Returns a function that stops it. */
export function enterPage(main: HTMLElement, path: string, from: string, start: number) {
  const entrance = path === "/" ? home(from) : ENTRANCES[path];
  if (!entrance) return () => {};

  const animations: Animation[] = [];
  let layer: HTMLDivElement | null = null;
  let frame = 0;
  let followFrame = 0;

  const play: Stage["play"] = (el, frames, options) => {
    const animation = el.animate(frames, { fill: "backwards", ...options });
    animations.push(animation);
    return animation;
  };
  const draw: Stage["draw"] = (className, style) => {
    if (!layer) {
      layer = document.createElement("div");
      layer.className = "entrance-layer";
      layer.setAttribute("aria-hidden", "true");
      document.body.append(layer);
    }
    const el = document.createElement("span");
    el.className = className;
    Object.assign(el.style, style);
    layer.append(el);
    return el;
  };
  const follow: Stage["follow"] = (until, step) => {
    const tick = () => {
      step();
      if (until.playState !== "finished") followFrame = requestAnimationFrame(tick);
    };
    tick();
  };

  play(main, [{ opacity: 0 }, { opacity: 1 }], { duration: 360, delay: Math.max(0, start - 220) });

  // One frame later, so the scroll position is settled before anything is measured.
  frame = requestAnimationFrame(() => {
    entrance({ main, pieces: piecesOf(main), start, play, draw, follow });
    Promise.all(animations.map((animation) => animation.finished)).then(
      () => layer?.remove(),
      () => {}
    );
  });

  return () => {
    cancelAnimationFrame(frame);
    cancelAnimationFrame(followFrame);
    animations.forEach((animation) => animation.cancel());
    layer?.remove();
  };
}

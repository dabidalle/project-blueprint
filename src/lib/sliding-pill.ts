/**
 * Sub-pixel accurate positioning for `.sliding-pill` and `.card-radio-pill` indicators.
 * Avoids ±1px integer rounding drift from `offsetLeft` / `offsetTop` / `offsetWidth`
 * inside fractional-width CSS grids, bordered tracks, and horizontally scrollable tab bars.
 */
export function positionSlidingPill(
  pill: HTMLElement | null,
  target: HTMLElement | null,
  instant: boolean
): void {
  if (!pill || !target) return;
  const parent = pill.offsetParent as HTMLElement | null;
  if (!parent) return;

  const pRect = parent.getBoundingClientRect();
  const tRect = target.getBoundingClientRect();
  if (tRect.width <= 0 || tRect.height <= 0) return;

  // Rects include ancestor transforms (the page zoom transition), so divide that scale back out.
  const ratio = parent.offsetWidth ? pRect.width / parent.offsetWidth : 1;
  const scale = Math.abs(ratio - 1) < 0.01 ? 1 : ratio;

  const x = (tRect.left - pRect.left) / scale - parent.clientLeft + parent.scrollLeft;
  const y = (tRect.top - pRect.top) / scale - parent.clientTop + parent.scrollTop;

  if (instant) pill.classList.add("is-instant");
  pill.style.width = `${(tRect.width / scale).toFixed(2)}px`;
  pill.style.height = `${(tRect.height / scale).toFixed(2)}px`;
  pill.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
  pill.style.opacity = "1";
  if (instant) {
    void pill.offsetWidth;
    pill.classList.remove("is-instant");
  }
}

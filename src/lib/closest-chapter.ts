import { NAV_SECTIONS } from "@/lib/blueprint-data";

/** How many letters must be added, removed or swapped to turn `a` into `b`. */
function distance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return row[b.length];
}

/** The chapter a mistyped address most likely meant, if one is close enough. */
export function closestChapter(path: string) {
  const words = path.toLowerCase().split("/").map((word) => word.replace(/[^a-z]/g, ""));
  let best: (typeof NAV_SECTIONS)[number] | null = null;
  let fewest = Infinity;
  for (const section of NAV_SECTIONS) {
    const name = section.href.slice(1);
    for (const word of words) {
      if (word.length < 3) continue;
      const edits = word.startsWith(name) ? 0 : distance(word, name);
      if (edits <= Math.floor(name.length / 3) && edits < fewest) {
        best = section;
        fewest = edits;
      }
    }
  }
  return best;
}

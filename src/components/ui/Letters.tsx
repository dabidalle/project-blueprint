/** One span per letter, so a word can be flown between pages (see lib/flight). */
export function Letters({ text }: { text: string }) {
  return Array.from(text).map((char, i) => {
    const glyph = char === " " ? "\u00A0" : char;
    return (
      <span key={i} className="letter" data-letter={glyph}>
        {glyph}
      </span>
    );
  });
}

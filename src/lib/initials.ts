/** "Noura Alqahtani" → "NA", "نورة القحطاني" → "نق". A contact saved with only a number gets "#". */
export function initialsOf(name: string): string {
  const words = name
    .split(/\s+/)
    .map((w) => w.replace(/^ال(?=.)/, "").match(/\p{L}/u)?.[0] ?? "")
    .filter(Boolean);
  if (words.length === 0) return "#";
  const picked = words.length === 1 ? words : [words[0], words[words.length - 1]];
  // Two Arabic letters would join into one shape; a zero-width non-joiner keeps them apart.
  return picked.join(/\p{Script=Arabic}/u.test(picked[0]) ? "\u200c" : "").toUpperCase();
}

import type { Channel } from "@/features/chat-center";
import type { ContactRecord } from "./types";

export const channels: Channel[] = ["call", "whatsapp", "instagram", "messenger"];

/** The contact's address on each channel. The phone line is the contact's own number. */
export function handlesOf(c: ContactRecord): Partial<Record<Channel, string>> {
  return { ...(c.phone && { call: c.phone }), ...c.accounts };
}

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

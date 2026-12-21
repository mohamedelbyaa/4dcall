import type { Teammate } from "./types";

/** A piece of a note or chat message: plain text or an @mention of a teammate. */
export type MentionSegment =
  { type: "text"; value: string } | { type: "mention"; value: string; teammateId: string };

/**
 * The "@query" the caret is in, if any: "@" at the start or after a space,
 * followed by letters only (a space closes it).
 */
export function activeMentionQuery(
  text: string,
  caret: number,
): { start: number; query: string } | null {
  const before = text.slice(0, caret);
  const match = /(^|\s)@([^\s@]*)$/.exec(before);
  if (!match) return null;
  return { start: caret - match[2].length - 1, query: match[2] };
}

/** Teammates whose name has a word starting with the query (case-insensitive). */
export function matchTeammates(team: Teammate[], query: string, excludeId?: string): Teammate[] {
  const q = query.trim().toLowerCase();
  return team.filter(
    (m) =>
      m.id !== excludeId &&
      (!q ||
        m.name
          .toLowerCase()
          .split(/\s+/)
          .some((word) => word.startsWith(q))),
  );
}

/** Replace "@query" (from start to caret) with "@Full Name " and return the new caret. */
export function insertMention(
  text: string,
  start: number,
  caret: number,
  name: string,
): { text: string; caret: number } {
  const token = `@${name} `;
  return { text: text.slice(0, start) + token + text.slice(caret), caret: start + token.length };
}

/** Labels a teammate can be mentioned by: full name first, then first name. */
function labels(team: Teammate[]) {
  return team
    .flatMap((m) => [
      { label: m.name, id: m.id },
      { label: m.name.split(" ")[0], id: m.id },
    ])
    .sort((a, b) => b.label.length - a.label.length);
}

/** Split text into plain text and @mentions of known teammates ("@Omar Khalid", "@Sara"). */
export function splitMentions(text: string, team: Teammate[]): MentionSegment[] {
  const all = labels(team);
  const out: MentionSegment[] = [];
  let buffer = "";
  let i = 0;
  while (i < text.length) {
    const atWordStart = text[i] === "@" && (i === 0 || /\s/.test(text[i - 1]));
    const hit = atWordStart
      ? all.find(
          (l) =>
            text.startsWith(l.label, i + 1) &&
            !/[\p{L}\p{N}]/u.test(text[i + 1 + l.label.length] ?? ""),
        )
      : undefined;
    if (hit) {
      if (buffer) out.push({ type: "text", value: buffer });
      buffer = "";
      out.push({ type: "mention", value: `@${hit.label}`, teammateId: hit.id });
      i += hit.label.length + 1;
    } else {
      buffer += text[i];
      i += 1;
    }
  }
  if (buffer) out.push({ type: "text", value: buffer });
  return out;
}

/** Teammates mentioned in the text, in order, without repeats. */
export function mentionedTeammates(text: string, team: Teammate[]): Teammate[] {
  const ids: string[] = [];
  for (const s of splitMentions(text, team)) {
    if (s.type === "mention" && !ids.includes(s.teammateId)) ids.push(s.teammateId);
  }
  return ids.map((id) => team.find((m) => m.id === id)!);
}

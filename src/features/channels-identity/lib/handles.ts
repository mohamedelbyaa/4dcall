const normalize = (handle: string) => handle.trim().replace(/^@/, "").toLowerCase();

/** "@NouraSaad" and "nourasaad" are the same account. */
export function sameHandle(a: string, b: string): boolean {
  return normalize(a) !== "" && normalize(a) === normalize(b);
}

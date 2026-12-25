/** Wrong passwords before the account locks, and for how long (Figma S3, S4). */
export const MAX_ATTEMPTS = 3;
export const LOCK_MINUTES = 15;

export type SignInResult =
  | { state: "signedIn" }
  | { state: "wrong"; left: number }
  /** `until` = when it opens again, in ms. */
  | { state: "locked"; until: number };

/** What the server remembers about an email's wrong passwords. */
export interface Attempts {
  failed: number;
  lockedUntil: number | null;
}

export const noAttempts: Attempts = { failed: 0, lockedUntil: null };

/** One try to sign in: the answer, and what to remember for the next one. */
export function attempt(
  before: Attempts,
  correct: boolean,
  now: number,
): { result: SignInResult; after: Attempts } {
  if (before.lockedUntil !== null && now < before.lockedUntil) {
    // Even the right password waits for the lock.
    return { result: { state: "locked", until: before.lockedUntil }, after: before };
  }
  if (correct) return { result: { state: "signedIn" }, after: noAttempts };
  // A lock that has passed starts the count again.
  const failed = (before.lockedUntil === null ? before.failed : 0) + 1;
  if (failed >= MAX_ATTEMPTS) {
    const until = now + LOCK_MINUTES * 60_000;
    return { result: { state: "locked", until }, after: { failed, lockedUntil: until } };
  }
  return {
    result: { state: "wrong", left: MAX_ATTEMPTS - failed },
    after: { failed, lockedUntil: null },
  };
}

/** What the invite email's link opens. */
export interface Invite {
  /** Who sent it. */
  from: string;
  org: string;
  role: "admin" | "supervisor" | "agent";
  email: string;
  fullName: string;
}

/** Digits of a code, also from Arabic numerals and pasted text such as "482 013". */
export function codeDigits(text: string): string {
  return text
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/\D/g, "")
    .slice(0, CODE_LENGTH);
}
export const CODE_LENGTH = 6;

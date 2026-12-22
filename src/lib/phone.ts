import { parsePhoneNumberFromString } from "libphonenumber-js";

/** "+966559876543" → "+966 55 987 6543". Falls back to the input. */
export function formatPhone(e164: string): string {
  return parsePhoneNumberFromString(e164)?.formatInternational() ?? e164;
}

/**
 * Does what the agent typed match this E.164 number? Local KSA numbers work too:
 * "055…" matches "+96655…" (MOD-02). Needs 3 digits, so "order 4" doesn't match every phone.
 */
export function phoneMatches(e164: string, query: string): boolean {
  const digits = query.replace(/\D/g, "").replace(/^00/, "");
  const local = digits.startsWith("0") ? digits.slice(1) : digits;
  return local.length >= 3 && e164.replace(/\D/g, "").includes(local);
}

import { parsePhoneNumberFromString } from "libphonenumber-js";

/** "+966559876543" → "+966 55 987 6543". Falls back to the input. */
export function formatPhone(e164: string): string {
  return parsePhoneNumberFromString(e164)?.formatInternational() ?? e164;
}

import { parsePhoneNumberFromString } from "libphonenumber-js";
import { formatPhone } from "@/lib/phone";
import type { Party } from "./types";

/** Name, or the formatted number for unknown callers. */
export function partyLabel(party: Party): string {
  return party.name ?? formatPhone(party.phone);
}

/** What the agent typed → E.164, KSA by default (05x → +9665x, MOD-02). Null when it isn't a number. */
export function toE164(input: string): string | null {
  const cleaned = input.replace(/[^\d+]/g, "");
  if (cleaned.replace(/\D/g, "").length < 3) return null;
  const parsed = parsePhoneNumberFromString(cleaned, "SA");
  return parsed?.isPossible() ? parsed.number : null;
}

const digitsOf = (s: string) => s.replace(/\D/g, "");

/** Contacts whose name or number matches the search box. */
export function searchContacts(contacts: Party[], query: string): Party[] {
  const q = query.trim().toLowerCase();
  if (!q) return contacts;
  const qDigits = digitsOf(q);
  // "055…" should match "+96655…".
  const local = qDigits.startsWith("0") ? qDigits.slice(1) : qDigits;
  return contacts.filter(
    (c) =>
      (c.name ?? "").toLowerCase().includes(q) ||
      (local.length >= 3 && digitsOf(c.phone).includes(local)),
  );
}

/** Contact whose number starts with what was typed on the keypad (Figma: "contact found"). */
export function contactForNumber(contacts: Party[], typed: string): Party | null {
  const d = digitsOf(typed);
  if (d.length < 5) return null;
  const local = d.startsWith("966") ? d.slice(3) : d.startsWith("0") ? d.slice(1) : d;
  return contacts.find((c) => digitsOf(c.phone).slice(3).startsWith(local)) ?? null;
}

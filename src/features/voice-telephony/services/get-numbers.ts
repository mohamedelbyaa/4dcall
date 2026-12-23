import { flows, numbers, numbersAccess, timeZone } from "../data/numbers";
import type { NumbersData } from "../lib/numbers";

// Stand-in for the numbers API (read). The real call runs on the server, checks the role, and
// returns only the organization's own numbers.

/** Async so the route shows its loading state like it will with real data. */
export async function getNumbers(): Promise<NumbersData> {
  if (numbersAccess === "none") return { access: "none" };
  return { access: numbersAccess, numbers, flows, timeZone };
}

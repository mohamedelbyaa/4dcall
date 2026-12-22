import { teammates } from "../data/mock-data";
import type { Teammate } from "../lib/types";

/** Stand-in for the team API: who can be mentioned, or given work. */
export async function getTeammates(): Promise<Teammate[]> {
  return teammates;
}

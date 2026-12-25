import { getNumbers } from "@/features/voice-telephony";
import { supportRequestsAt, timeZone } from "../data/support";
import type { SupportRequest } from "../lib/help";

export interface SupportData {
  requests: SupportRequest[];
  now: number;
  timeZone: string;
}

/** Stand-in for the support API (read): the organization's own requests, newest first. */
export async function getSupportRequests(): Promise<SupportData> {
  const now = Date.now();
  return { requests: supportRequestsAt(now), now, timeZone };
}

/** Numbers a request can be about. */
export async function getSupportNumbers(): Promise<string[]> {
  const data = await getNumbers();
  return data.access === "none" ? [] : data.numbers.map((n) => n.phone);
}

import { formatDuration } from "@/lib/format";

/** Same as formatDuration but always two-digit minutes: 192 → "03:12" (active call timer). */
export function formatClock(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec));
  if (s >= 3600) return formatDuration(s);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

export function secondsSince(since: number, now: number): number {
  return Math.max(0, Math.floor((now - since) / 1000));
}

/** Event time for actions dispatched from handlers. */
export function timestamp(): number {
  return Date.now();
}

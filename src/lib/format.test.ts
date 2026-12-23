import { describe, expect, it } from "vitest";
import {
  daysAgo,
  formatDate,
  formatDuration,
  formatNumber,
  formatPercent,
  formatTime,
} from "./format";

const TZ = "Asia/Riyadh";

describe("format", () => {
  it("uses Western digits", () => {
    expect(formatNumber(2340)).toBe("2,340");
    expect(formatDate("2026-12-01", "ar", TZ)).toMatch(/^1 /);
  });

  it("formats durations as m:ss, with hours when needed", () => {
    expect(formatDuration(38)).toBe("0:38");
    expect(formatDuration(75)).toBe("1:15");
    expect(formatDuration(3725)).toBe("1:02:05");
    expect(formatDuration(-3)).toBe("0:00");
  });

  it("formats time in the organization's time zone", () => {
    expect(formatTime("2026-12-22T06:42:00Z", TZ)).toBe("09:42");
  });

  it("counts calendar days in the time zone, not 24-hour blocks", () => {
    const now = new Date("2026-12-22T06:00:00Z"); // 09:00 in Riyadh
    expect(daysAgo("2026-12-22T00:30:00Z", now, TZ)).toBe(0);
    // 23:30 Riyadh the evening before: yesterday, though under 24 hours ago.
    expect(daysAgo("2026-12-21T20:30:00Z", now, TZ)).toBe(1);
    expect(daysAgo("2026-12-19T10:00:00Z", now, TZ)).toBe(3);
  });
});

describe("formatPercent", () => {
  it("keeps the sign after the number inside Arabic text", () => {
    expect(formatPercent(87)).toBe("\u206687%\u2069");
  });
});

// Western digits (0–9) in both languages (docs/13_ux_writing_rtl_guide.md §7),
// so numbers are formatted with "en" even on the Arabic screen.
const numberFormat = new Intl.NumberFormat("en-US");

/** 2340 → "2,340". */
export function formatNumber(n: number): string {
  return numberFormat.format(n);
}

/** m:ss, with hours when needed: 38 → "0:38", 3725 → "1:02:05" (docs/09_metric_definitions.md). */
export function formatDuration(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
}

/**
 * Intl locale for dates: Arabic month names with Western digits, and
 * day-month-year order in English ("1 Dec 2026").
 */
export function intlLocale(locale: string): string {
  return locale === "ar" ? "ar-u-nu-latn" : "en-GB";
}

/** "1 Dec 2026" / "1 ديسمبر 2026". */
export function formatDate(iso: string, locale: string, timeZone: string): string {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone,
  }).format(new Date(iso));
}

/** "09:42" in the organization's time zone. */
export function formatTime(iso: string, timeZone: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone,
  }).format(new Date(iso));
}

/** Calendar days between two instants in a time zone: 0 = same day, 1 = yesterday. */
export function daysAgo(iso: string, now: Date, timeZone: string): number {
  const day = (d: Date) => Date.parse(new Intl.DateTimeFormat("en-CA", { timeZone }).format(d)); // YYYY-MM-DD
  return Math.round((day(now) - day(new Date(iso))) / 86_400_000);
}

/**
 * 87 → "87%", wrapped in a left-to-right isolate. Inside Arabic text the
 * bidi algorithm would otherwise move the sign to the left ("%87").
 */
export function formatPercent(n: number): string {
  return `\u2066${numberFormat.format(n)}%\u2069`;
}

/** "now", "12 min. ago", "2 hr. ago", "yesterday". */
export function formatAgo(iso: string, now: number, locale: string): string {
  const seconds = Math.min(0, Math.round((Date.parse(iso) - now) / 1000));
  const relative = new Intl.RelativeTimeFormat(intlLocale(locale), {
    numeric: "auto",
    style: "short",
  });
  if (seconds > -60) return relative.format(0, "second");
  if (seconds > -3600) return relative.format(Math.ceil(seconds / 60), "minute");
  if (seconds > -86_400) return relative.format(Math.ceil(seconds / 3600), "hour");
  return relative.format(Math.ceil(seconds / 86_400), "day");
}

/** "14 – 20 Nov" for two ISO days. Browsers and the server disagree on the thin spaces, so they become normal ones. */
export function formatDayRange(from: string, to: string, locale: string): string {
  const format = new Intl.DateTimeFormat(intlLocale(locale), {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
  return format.formatRange(new Date(from), new Date(to)).replace(/[\u2009\u202f]/g, " ");
}

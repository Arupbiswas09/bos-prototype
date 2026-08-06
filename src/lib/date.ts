/* Deterministic date helpers.
 *
 * The prototype pins "now" so every screen tells the same story and so server
 * and client render identical strings. Formatting is done by hand rather than
 * with Intl: Node and the browser can disagree on locale data, and a hydration
 * mismatch on a date label is a real bug that only shows up in production. */

export const TODAY = "2026-08-06";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const DAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DAY_INITIAL = ["S", "M", "T", "W", "T", "F", "S"];

/** Parse a `YYYY-MM-DD` string into a UTC date, avoiding local-timezone drift. */
export function parse(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function iso(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function addDays(isoDate: string, days: number): string {
  const d = parse(isoDate);
  d.setUTCDate(d.getUTCDate() + days);
  return iso(d);
}

export function diffDays(a: string, b: string): number {
  return Math.round((parse(a).getTime() - parse(b).getTime()) / 86_400_000);
}

export function dayOfWeek(isoDate: string): number {
  return parse(isoDate).getUTCDay();
}

export function isWeekend(isoDate: string): boolean {
  const d = dayOfWeek(isoDate);
  return d === 0 || d === 6;
}

export function startOfWeek(isoDate: string, weekStartsOn = 1): string {
  const d = dayOfWeek(isoDate);
  const delta = (d - weekStartsOn + 7) % 7;
  return addDays(isoDate, -delta);
}

export function startOfMonth(isoDate: string): string {
  return isoDate.slice(0, 8) + "01";
}

export function endOfMonth(isoDate: string): string {
  const d = parse(isoDate);
  return iso(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)));
}

export function daysInMonth(isoDate: string): number {
  return Number(endOfMonth(isoDate).slice(8, 10));
}

/** `July 29, '26` — the reference product's due-date format. */
export function formatDue(isoDate: string): string {
  const d = parse(isoDate);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, '${String(d.getUTCFullYear()).slice(2)}`;
}

/** `May 30, 2026` */
export function formatLong(isoDate: string): string {
  const d = parse(isoDate);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

/** `30 May` */
export function formatShort(isoDate: string): string {
  const d = parse(isoDate);
  return `${d.getUTCDate()} ${MONTHS_SHORT[d.getUTCMonth()]}`;
}

/** `Thu 6 Aug` */
export function formatDayShort(isoDate: string): string {
  const d = parse(isoDate);
  return `${DAYS_SHORT[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS_SHORT[d.getUTCMonth()]}`;
}

/** `Thursday 6 August` — the dashboard's date line. */
export function formatDayLong(isoDate: string): string {
  const d = parse(isoDate);
  return `${DAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
}

export function monthLabel(isoDate: string, short = false): string {
  const d = parse(isoDate);
  const m = short ? MONTHS_SHORT[d.getUTCMonth()] : MONTHS[d.getUTCMonth()];
  return short ? `${m} '${String(d.getUTCFullYear()).slice(2)}` : `${m} ${d.getUTCFullYear()}`;
}

export function dayInitial(isoDate: string): string {
  return DAY_INITIAL[dayOfWeek(isoDate)];
}

export function dayNumber(isoDate: string): number {
  return parse(isoDate).getUTCDate();
}

/**
 * Relative language, but only where it genuinely helps. Past due reads as
 * "3d overdue" because the number is the point; anything beyond a fortnight
 * falls back to an absolute date, because "23 days ago" is not a date anyone
 * can act on.
 */
export function relative(isoDate: string, from: string = TODAY): string {
  const d = diffDays(isoDate, from);
  if (d === 0) return "Today";
  if (d === 1) return "Tomorrow";
  if (d === -1) return "Yesterday";
  if (d > 1 && d <= 6) return DAYS_SHORT[dayOfWeek(isoDate)];
  if (d < -1 && d >= -14) return `${Math.abs(d)}d ago`;
  return formatShort(isoDate);
}

export function overdueBy(isoDate: string, from: string = TODAY): number {
  const d = diffDays(from, isoDate);
  return d > 0 ? d : 0;
}

export function rangeLabel(startIso: string, endIso: string): string {
  const a = parse(startIso);
  const b = parse(endIso);
  if (a.getUTCMonth() === b.getUTCMonth()) {
    return `${a.getUTCDate()} - ${b.getUTCDate()} ${MONTHS_SHORT[b.getUTCMonth()]}`;
  }
  return `${a.getUTCDate()} ${MONTHS_SHORT[a.getUTCMonth()]} - ${b.getUTCDate()} ${MONTHS_SHORT[b.getUTCMonth()]}`;
}

export function eachDay(startIso: string, count: number): string[] {
  return Array.from({ length: count }, (_, i) => addDays(startIso, i));
}

export { MONTHS, MONTHS_SHORT, DAYS, DAYS_SHORT, DAY_INITIAL };

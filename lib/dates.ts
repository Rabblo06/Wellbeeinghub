/**
 * Date helpers. Dates are stored as "YYYY-MM-DD" text.
 * We format them in UTC so the day never shifts with the visitor's time zone.
 */
function toDate(iso: string): Date {
  return new Date(`${iso}T00:00:00Z`);
}

function format(iso: string, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "UTC" }).format(toDate(iso));
}

/** "Monday 14 December 2026" */
export const longDate = (iso: string) =>
  format(iso, { weekday: "long", day: "numeric", month: "long", year: "numeric" }).replace(",", "");
/** "14 December 2026" */
export const mediumDate = (iso: string) => format(iso, { day: "numeric", month: "long", year: "numeric" });
/** "14" */
export const dayNumber = (iso: string) => format(iso, { day: "numeric" });
/** "Dec" */
export const monthShort = (iso: string) => format(iso, { month: "short" });
/** "Mon" */
export const weekdayShort = (iso: string) => format(iso, { weekday: "short" });
/** "December 2026" from "2026-12" */
export const monthTitle = (yearMonth: string) => format(`${yearMonth}-01`, { month: "long", year: "numeric" });

/** "10:00" -> "10am", "13:30" -> "1.30pm" */
export function clock(time: string): string {
  const [h, m] = time.split(":").map(Number);
  const suffix = h >= 12 ? "pm" : "am";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return m === 0 ? `${hour}${suffix}` : `${hour}.${String(m).padStart(2, "0")}${suffix}`;
}

export const timeRange = (start: string, end: string) => `${clock(start)} to ${clock(end)}`;

/** Today's date in the UK as "YYYY-MM-DD". */
export function todayInUk(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" }).format(now);
}

/** Moves a "YYYY-MM" month forwards or backwards. */
export function shiftMonth(yearMonth: string, by: number): string {
  const [y, m] = yearMonth.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + by, 1)).toISOString().slice(0, 7);
}

/**
 * The cells of a Monday-first month grid.
 * Empty strings are the blank cells before the 1st and after the last day.
 */
export function monthGrid(yearMonth: string): string[] {
  const [y, m] = yearMonth.split("-").map(Number);
  const firstWeekday = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7; // Monday = 0
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const cells: string[] = Array(firstWeekday).fill("");
  for (let d = 1; d <= daysInMonth; d++) cells.push(`${yearMonth}-${String(d).padStart(2, "0")}`);
  while (cells.length % 7 !== 0) cells.push("");
  return cells;
}

/**
 * Every moment is stored in UTC. Pomerelle is on Mountain Time, so everything a
 * person reads, and every date a person types into the admin, goes through here.
 */
export const TIME_ZONE = "America/Boise";

const fmt = (opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-US", { timeZone: TIME_ZONE, ...opts });

const dateLong = fmt({ weekday: "long", month: "long", day: "numeric" });
const dateMedium = fmt({ weekday: "short", month: "short", day: "numeric" });
const dateYear = fmt({ month: "long", day: "numeric", year: "numeric" });
const timeShort = fmt({ hour: "numeric", minute: "2-digit" });
const monthShort = fmt({ month: "short" });
const dayNum = fmt({ day: "numeric" });
const weekdayShort = fmt({ weekday: "short" });

/** "Friday, December 18" */
export const formatDateLong = (d: Date) => dateLong.format(d);
/** "Fri, Dec 18" */
export const formatDateMedium = (d: Date) => dateMedium.format(d);
/** "December 18, 2026" */
export const formatDateWithYear = (d: Date) => dateYear.format(d);
/** "6:15 AM" → "6:15 am" */
export const formatTime = (d: Date) => timeShort.format(d).replace(" AM", " am").replace(" PM", " pm").replace(":00", "");
export const formatMonthShort = (d: Date) => monthShort.format(d);
export const formatDayNumber = (d: Date) => dayNum.format(d);
export const formatWeekdayShort = (d: Date) => weekdayShort.format(d);

/** "Fri, Dec 18 at 6:15 am" */
export const formatDateTime = (d: Date) => `${formatDateMedium(d)} at ${formatTime(d)}`;

/** YYYY-MM-DD of the given moment in Pomerelle's time zone. */
export function localDateKey(d: Date): string {
  const parts = fmt({ year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

/** Minutes the zone is ahead of UTC at a given moment (negative for Mountain Time). */
function zoneOffsetMinutes(at: Date): number {
  const parts = fmt({
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(at);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  return Math.round((asUtc - at.getTime()) / 60000);
}

/**
 * Converts a wall-clock time typed in the admin ("2027-02-27T10:00", meaning
 * Mountain Time) into the UTC moment it names. Handles daylight saving.
 */
export function zonedLocalToUtc(local: string): Date {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?$/.exec(local);
  if (!m) throw new Error(`Invalid local date-time: ${local}`);
  const [, y, mo, d, h = "00", mi = "00"] = m;
  const guess = Date.UTC(+y, +mo - 1, +d, +h, +mi);
  let offset = zoneOffsetMinutes(new Date(guess));
  let utc = guess - offset * 60000;
  // Re-check once in case the guess fell on the other side of a DST change.
  offset = zoneOffsetMinutes(new Date(utc));
  utc = guess - offset * 60000;
  return new Date(utc);
}

/** The inverse, for filling a datetime-local input: UTC moment → "YYYY-MM-DDTHH:mm" in Mountain Time. */
export function utcToZonedLocal(d: Date): string {
  const parts = fmt({
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}

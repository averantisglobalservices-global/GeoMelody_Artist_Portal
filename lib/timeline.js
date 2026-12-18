// lib/timeline.js

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const pad = (n) => String(n).padStart(2, "0");

// Accepts a Date, an ISO timestamp, or a date-only string like "2026-08-01".
//
// The date-only case needs special handling: `new Date("2026-08-01")` is
// parsed as UTC midnight, so anywhere west of UTC (the US, for example) it
// becomes July 31 on the local calendar and the timeline would show the
// wrong day. Building it from its parts keeps it on the local calendar.
export function toLocalDate(value) {
  if (value instanceof Date) return value;
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split("-").map(Number);
    return new Date(year, month - 1, day);
  }
  return new Date(value);
}

// The left-hand date block: "01", "Aug", "Saturday".
// Weekday is computed from the date, never passed in, so it can't disagree.
export function getDateParts(value) {
  const date = toLocalDate(value);
  if (Number.isNaN(date.getTime())) {
    return { day: "--", month: "", weekday: "" };
  }
  return {
    day: pad(date.getDate()),
    month: MONTHS[date.getMonth()],
    weekday: WEEKDAYS[date.getDay()],
  };
}

// "12 Sep 2026 | 12:30 am". Built by hand rather than with toLocaleString,
// because the output of Intl varies between Node/ICU versions (for example,
// some en-GB builds abbreviate September as "Sept", and newer en-US builds
// put a narrow no-break space before AM/PM).
export function formatCreated(value) {
  const date = toLocalDate(value);
  if (Number.isNaN(date.getTime())) return "";

  const hours24 = date.getHours();
  const hours12 = hours24 % 12 || 12;
  const suffix = hours24 < 12 ? "am" : "pm";

  return `${pad(date.getDate())} ${MONTHS[date.getMonth()]} ${date.getFullYear()} | ${pad(hours12)}:${pad(date.getMinutes())} ${suffix}`;
}

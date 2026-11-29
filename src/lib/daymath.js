// Tempo (29.11.2026): calendar-day arithmetic that remembers its answers.
// The start of Heute adds and subtracts days many thousands of times (the weeks, the goals, the rings, the milestones),
// and each time the old code built a Date and an ISO text. A day text («2026-11-29») is turned into a day number once,
// and a day number into its text once; both are kept. Same results as before; only valid days (like the old code, an
// invalid one throws at the same place).

const MS = 864e5;
const NUM = new Map(); // 'YYYY-MM-DD' → whole days since 1970-01-01 (NaN for a text that is no day)
const TXT = new Map(); // whole days since 1970-01-01 → 'YYYY-MM-DD'

/** Whole days since 1970-01-01 of a calendar day (YYYY-MM-DD). */
export function dayNum(day) {
  let n = NUM.get(day);
  if (n === undefined) {
    n = Date.parse(`${day}T00:00:00Z`) / MS;
    if (NUM.size > 20000) NUM.clear();
    NUM.set(day, n);
  }
  return n;
}

/** The calendar day (YYYY-MM-DD) of a number of whole days since 1970-01-01. Throws like Date for NaN. */
export function dayText(n) {
  let s = TXT.get(n);
  if (s === undefined) {
    s = new Date(n * MS).toISOString().slice(0, 10);
    if (Number.isInteger(n)) {
      if (TXT.size > 20000) TXT.clear();
      TXT.set(n, s);
    }
  }
  return s;
}

/** The day n days after (or before, n < 0) the given calendar day. */
export const shiftDays = (day, n) => dayText(dayNum(day) + n);

/** Weekday of a calendar day: 0 Sunday … 6 Saturday. */
export const weekdayOf = (day) => (((dayNum(day) + 4) % 7) + 7) % 7;

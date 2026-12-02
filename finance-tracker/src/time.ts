const VANCOUVER_DATE_FORMATTER = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Vancouver',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export function vancouverToday(): string {
  return VANCOUVER_DATE_FORMATTER.format(new Date());
}

export function vancouverYearMonth(): string {
  return vancouverToday().slice(0, 7);
}

/** Shifts a "YYYY-MM" string by `delta` months (negative to go back). */
export function shiftYearMonth(yearMonth: string, delta: number): string {
  const [year, month] = yearMonth.split('-').map(Number);
  const shifted = new Date(Date.UTC(year, month - 1 + delta, 1));
  return `${shifted.getUTCFullYear()}-${String(shifted.getUTCMonth() + 1).padStart(2, '0')}`;
}

const MONTH_YEAR_FORMATTER = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

/** Formats a "YYYY-MM" string as e.g. "August 2026". */
export function formatYearMonth(yearMonth: string): string {
  const [year, month] = yearMonth.split('-').map(Number);
  return MONTH_YEAR_FORMATTER.format(new Date(Date.UTC(year, month - 1, 1)));
}

/** True when `date` ("YYYY-MM-DD") is the last calendar day of its month. */
export function isLastDayOfMonth(date: string): boolean {
  const [year, month, day] = date.split('-').map(Number);
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return day === daysInMonth;
}

/** Earliest month with data (or the current month if there's none) through the current month. */
export function monthRange(dates: string[]): { min: string; max: string } {
  const max = vancouverYearMonth();
  const months = dates.map((d) => d.slice(0, 7));
  const min = months.length > 0 ? months.reduce((a, b) => (a < b ? a : b)) : max;
  return { min, max };
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function dateToUTC(date: string): Date {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

function utcToDate(d: Date): string {
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
}

/** Monday ("YYYY-MM-DD") of the week containing `date`. */
export function startOfWeek(date: string): string {
  const d = dateToUTC(date);
  const dayOfWeek = d.getUTCDay(); // 0 = Sunday ... 6 = Saturday
  const diffToMonday = (dayOfWeek + 6) % 7;
  d.setUTCDate(d.getUTCDate() - diffToMonday);
  return utcToDate(d);
}

/** True when `date` ("YYYY-MM-DD") is a Sunday (the last day of its week). */
export function isLastDayOfWeek(date: string): boolean {
  return dateToUTC(date).getUTCDay() === 0;
}

/** Shifts a week-start ("YYYY-MM-DD", a Monday) by `delta` weeks. */
export function shiftWeek(weekStart: string, delta: number): string {
  const d = dateToUTC(weekStart);
  d.setUTCDate(d.getUTCDate() + delta * 7);
  return utcToDate(d);
}

export function currentWeekStart(): string {
  return startOfWeek(vancouverToday());
}

/** Earliest week with data (or the current week if there's none) through the current week. */
export function weekRange(dates: string[]): { min: string; max: string } {
  const max = currentWeekStart();
  const weeks = dates.map((d) => startOfWeek(d));
  const min = weeks.length > 0 ? weeks.reduce((a, b) => (a < b ? a : b)) : max;
  return { min, max };
}

const WEEK_LABEL_FORMATTER = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});

/** Formats a week-start "YYYY-MM-DD" as e.g. "Oct 5". */
export function formatWeekShort(weekStart: string): string {
  return WEEK_LABEL_FORMATTER.format(dateToUTC(weekStart));
}

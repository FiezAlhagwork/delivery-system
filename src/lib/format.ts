/**
 * All display formatting lives here. Components never format by hand.
 * Western digits (0-9) everywhere.
 */

const TIME_ZONE = 'Asia/Damascus';

/** 1 new Syrian pound = 100 old pounds. Display help only, never sent to the server. */
const OLD_CURRENCY_FACTOR = 100;

const integerFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

/** Integer amount in new Syrian pounds, with thousands separators. */
export function formatMoney(amount: number): string {
  return integerFormat.format(Math.trunc(amount));
}

/** Old-currency equivalent of an amount in new pounds, formatted. */
export function formatOldCurrency(amount: number): string {
  return integerFormat.format(Math.trunc(amount) * OLD_CURRENCY_FACTOR);
}

/**
 * Normalizes user input to the server form 09XXXXXXXX.
 * Accepts +963..., 00963..., 963..., spaces and dashes. Validation lives in the zod schemas.
 */
export function normalizePhone(input: string): string {
  let digits = input.replace(/[^\d+]/g, '');
  if (digits.startsWith('+')) digits = digits.slice(1);
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (digits.startsWith('963')) digits = `0${digits.slice(3)}`;
  return digits;
}

const timeParts = new Intl.DateTimeFormat('en-US', {
  timeZone: TIME_ZONE,
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
});

const dateParts = new Intl.DateTimeFormat('en-GB', {
  timeZone: TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** "3:05 مساءً" in Asia/Damascus, from a server ISO string. */
export function formatTime(iso: string): string {
  const parts = timeParts.formatToParts(new Date(iso));
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? '';
  const period = get('dayPeriod').toUpperCase() === 'AM' ? 'صباحاً' : 'مساءً';
  return `${get('hour')}:${get('minute')} ${period}`;
}

/** "02/12/2026" in Asia/Damascus. */
export function formatDate(iso: string): string {
  return dateParts.format(new Date(iso));
}

/**
 * A server `work_day` ("2026-12-02") as "02/12/2026". Display only: the work day always comes from
 * the server and is never derived from a timestamp.
 */
export function formatWorkDay(workDay: string): string {
  const [year, month, day] = workDay.split('-');
  return year && month && day ? `${day}/${month}/${year}` : workDay;
}

/** "02/12/2026 3:05 مساءً" in Asia/Damascus. */
export function formatDateTime(iso: string): string {
  return `${formatDate(iso)} ${formatTime(iso)}`;
}

const MONTHS = ['كانون الثاني', 'شباط', 'آذار', 'نيسان', 'أيار', 'حزيران', 'تموز', 'آب', 'أيلول', 'تشرين الأول', 'تشرين الثاني', 'كانون الأول'];

/** "كانون الأول 2026" for a calendar header (month is 0-11). */
export function formatMonthYear(year: number, month: number): string {
  return `${MONTHS[month]} ${year}`;
}

/** Short weekday names for a calendar grid, week starting on Saturday. */
export const WEEKDAYS_FROM_SATURDAY = ['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج'];

/** A clock time "HH:mm" (24h, e.g. work_day_start "18:30") as "6:30 مساءً". */
export function formatClock(value: string): string {
  const [h, m] = value.split(':').map(Number);
  if (h === undefined || m === undefined || !Number.isFinite(h) || !Number.isFinite(m)) return value;
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${h < 12 ? 'صباحاً' : 'مساءً'}`;
}

/** Whole percent, e.g. 12 → "12%". */
export function formatPercent(value: number): string {
  return `${integerFormat.format(Math.round(value))}%`;
}

/** Minutes as "45 د", or from an hour up as hours:minutes, e.g. 200 → "3:20 س". */
export function formatMinutes(minutes: number): string {
  const total = Math.max(0, Math.round(minutes));
  if (total < 60) return `${total} د`;
  const h = Math.floor(total / 60);
  const m = String(total % 60).padStart(2, '0');
  return `${h}:${m} س`;
}

/** A work day as a short chart label: "05/12". */
export function formatShortWorkDay(workDay: string): string {
  const [, month, day] = workDay.split('-');
  return month && day ? `${day}/${month}` : workDay;
}

/** An hour 0-23 (Asia/Damascus, from the server) as "3 م" / "9 ص". */
export function formatHour(hour: number): string {
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12} ${hour < 12 ? 'ص' : 'م'}`;
}

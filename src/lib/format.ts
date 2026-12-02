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

/** "02/12/2026 3:05 مساءً" in Asia/Damascus. */
export function formatDateTime(iso: string): string {
  return `${formatDate(iso)} ${formatTime(iso)}`;
}

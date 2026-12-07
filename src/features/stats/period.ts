/**
 * Change against the previous period, in whole percent. The contract leaves this to the UI.
 * null when the previous value is 0 (no base to compare with).
 */
export function percentChange(current: number, previous: number): number | null {
  if (previous === 0) return null;
  return Math.round(((current - previous) / previous) * 100);
}

/**
 * Moves a server work day ("2026-12-05") by `days`. Plain calendar math on a date the server gave us,
 * for the period presets; the work day itself is never derived from a timestamp.
 */
export function shiftWorkDay(workDay: string, days: number): string {
  const date = new Date(`${workDay}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

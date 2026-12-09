import { describe, expect, it } from 'vitest';
import {
  formatClock,
  formatDate,
  formatDateTime,
  formatHour,
  formatMinutes,
  formatMoney,
  formatOldCurrency,
  formatPercent,
  formatShortWorkDay,
  formatTime,
  formatWorkDay,
  normalizePhone,
} from '@/lib/format';

describe('formatMoney', () => {
  it('adds thousands separators with western digits', () => {
    expect(formatMoney(1250000)).toBe('1,250,000');
    expect(formatMoney(0)).toBe('0');
  });

  it('never shows decimals', () => {
    expect(formatMoney(1500.9)).toBe('1,500');
  });

  it('shows the old-currency equivalent (x100)', () => {
    expect(formatOldCurrency(15000)).toBe('1,500,000');
  });
});

describe('normalizePhone', () => {
  it.each([
    ['0944123456', '0944123456'],
    ['+963944123456', '0944123456'],
    ['00963944123456', '0944123456'],
    ['963944123456', '0944123456'],
    ['+963 944 123 456', '0944123456'],
    ['0944-123-456', '0944123456'],
  ])('%s → %s', (input, expected) => {
    expect(normalizePhone(input)).toBe(expected);
  });
});

describe('time in Asia/Damascus (UTC+3), 12-hour', () => {
  it('formats afternoon and morning', () => {
    expect(formatTime('2026-12-02T12:05:00Z')).toBe('3:05 مساءً');
    expect(formatTime('2026-12-02T06:30:00Z')).toBe('9:30 صباحاً');
  });

  it('uses the Damascus date, not UTC', () => {
    expect(formatDate('2026-12-02T22:30:00Z')).toBe('03/12/2026');
    expect(formatDateTime('2026-12-02T22:30:00Z')).toBe('03/12/2026 1:30 صباحاً');
  });
});

describe('work day and small formats', () => {
  it('shows a server work_day as is, reordered', () => {
    expect(formatWorkDay('2026-12-02')).toBe('02/12/2026');
    expect(formatShortWorkDay('2026-12-05')).toBe('05/12');
    expect(formatWorkDay('bad')).toBe('bad');
  });

  it('formats a 24h clock as 12h', () => {
    expect(formatClock('18:30')).toBe('6:30 مساءً');
    expect(formatClock('06:00')).toBe('6:00 صباحاً');
    expect(formatClock('00:15')).toBe('12:15 صباحاً');
    expect(formatClock('x')).toBe('x');
  });

  it('formats minutes, hours and percent', () => {
    expect(formatMinutes(45)).toBe('45 د');
    expect(formatMinutes(200)).toBe('3:20 س');
    expect(formatMinutes(-5)).toBe('0 د');
    expect(formatHour(15)).toBe('3 م');
    expect(formatHour(0)).toBe('12 ص');
    expect(formatPercent(12.4)).toBe('12%');
  });
});

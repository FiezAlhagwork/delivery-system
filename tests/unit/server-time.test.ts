import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { minutesSince, serverNow, syncServerTime } from '@/lib/server-time';

describe('server time', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-02T10:00:00Z'));
  });
  afterEach(() => {
    syncServerTime(new Date().toISOString());
    vi.useRealTimers();
  });

  it('counts from the server clock, not the PC clock', () => {
    // The PC clock is 5 minutes behind the server.
    syncServerTime('2026-12-02T10:05:00Z');
    expect(serverNow()).toBe(Date.parse('2026-12-02T10:05:00Z'));
    vi.advanceTimersByTime(60_000);
    expect(serverNow()).toBe(Date.parse('2026-12-02T10:06:00Z'));
  });

  it('ignores a missing or invalid server time', () => {
    syncServerTime('2026-12-02T10:05:00Z');
    syncServerTime(null);
    syncServerTime('not a date');
    expect(serverNow()).toBe(Date.parse('2026-12-02T10:05:00Z'));
  });
});

describe('minutesSince', () => {
  const now = Date.parse('2026-12-02T10:00:00Z');

  it('rounds down to whole minutes', () => {
    expect(minutesSince('2026-12-02T09:49:30Z', now)).toBe(10);
  });

  it('is never negative', () => {
    expect(minutesSince('2026-12-02T10:03:00Z', now)).toBe(0);
  });
});

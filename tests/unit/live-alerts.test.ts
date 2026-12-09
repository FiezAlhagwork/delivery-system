import { describe, expect, it, vi } from 'vitest';
import type { OrderAlerts } from '@/lib/api/types';
import { liveAlerts, liveCaptainOrder } from '@/features/orders/live-alerts';

// The module also exports hooks that read settings; they are not used here.
vi.mock('@/features/settings/hooks', () => ({ usePublicSettings: vi.fn() }));

const now = Date.parse('2026-12-02T10:00:00Z');
const limits = { waiting: 10, late: 60 };
const serverAlerts: OrderAlerts = { waiting_minutes: 3, is_waiting_alert: false, late_minutes: null, is_late: false };

const order = (overrides: Partial<Parameters<typeof liveAlerts>[0]>) => ({
  status: 'NEW' as const,
  created_at: '2026-12-02T09:00:00Z',
  queued_at: null,
  assigned_at: null,
  alerts: serverAlerts,
  ...overrides,
});

describe('liveAlerts', () => {
  it('keeps the server values without settings', () => {
    expect(liveAlerts(order({}), now, null)).toBe(serverAlerts);
  });

  it('counts a NEW order from queued_at, orange from 10 minutes', () => {
    expect(liveAlerts(order({ queued_at: '2026-12-02T09:51:00Z' }), now, limits)).toEqual({
      waiting_minutes: 9,
      is_waiting_alert: false,
      late_minutes: null,
      is_late: false,
    });
    expect(liveAlerts(order({ queued_at: '2026-12-02T09:50:00Z' }), now, limits).is_waiting_alert).toBe(true);
  });

  it('falls back to created_at when the order was never queued', () => {
    expect(liveAlerts(order({}), now, limits).waiting_minutes).toBe(60);
  });

  it('marks an order with a captain late (red) from 60 minutes', () => {
    const early = order({ status: 'CAPTAIN_WITH', assigned_at: '2026-12-02T09:01:00Z' });
    expect(liveAlerts(early, now, limits)).toEqual({
      waiting_minutes: null,
      is_waiting_alert: false,
      late_minutes: null,
      is_late: false,
    });
    const late = order({ status: 'CAPTAIN_WITH', assigned_at: '2026-12-02T09:00:00Z' });
    expect(liveAlerts(late, now, limits)).toMatchObject({ late_minutes: 60, is_late: true });
  });

  it('leaves final orders as the server sent them', () => {
    expect(liveAlerts(order({ status: 'DELIVERED' }), now, limits)).toBe(serverAlerts);
    expect(liveAlerts(order({ status: 'CANCELLED' }), now, limits)).toBe(serverAlerts);
  });
});

describe('liveCaptainOrder', () => {
  const current = { assigned_at: '2026-12-02T08:30:00Z', late_minutes: 5, is_late: false };

  it('keeps the server values without settings', () => {
    expect(liveCaptainOrder(current, now, null)).toEqual({ minutes: 5, isLate: false });
  });

  it('counts forward with the settings', () => {
    expect(liveCaptainOrder(current, now, limits)).toEqual({ minutes: 90, isLate: true });
  });
});

'use client';

import { usePublicSettings } from '@/features/settings/hooks';
import type { OrderAlerts, OrderListItem } from '@/lib/api/types';
import { minutesSince, useServerNow } from '@/lib/server-time';

type AlertSource = Pick<OrderListItem, 'status' | 'created_at' | 'queued_at' | 'assigned_at' | 'alerts'>;
type Thresholds = { waiting: number; late: number };

/**
 * The server sends `alerts` computed at response time, but no event arrives when a threshold is
 * crossed. So between refetches the same alerts are counted forward, exactly as the contract
 * describes (OrderAlerts): from `queued_at` (or `created_at`) / `assigned_at`, the server clock and
 * the alert minutes from GET /settings/public. Without settings, the server's values are kept.
 */
export function liveAlerts(order: AlertSource, now: number, limits: Thresholds | null): OrderAlerts {
  if (!limits) return order.alerts;

  if (order.status === 'NEW') {
    const minutes = minutesSince(order.queued_at ?? order.created_at, now);
    return { waiting_minutes: minutes, is_waiting_alert: minutes >= limits.waiting, late_minutes: null, is_late: false };
  }

  if (order.status === 'CAPTAIN_WITH' && order.assigned_at) {
    const minutes = minutesSince(order.assigned_at, now);
    const isLate = minutes >= limits.late;
    return { waiting_minutes: null, is_waiting_alert: false, late_minutes: isLate ? minutes : null, is_late: isLate };
  }

  return order.alerts;
}

/** A captain's open order (`current_orders`): minutes since assignment, counted forward the same way. */
export function liveCaptainOrder(
  order: { assigned_at: string; late_minutes: number; is_late: boolean },
  now: number,
  limits: Thresholds | null,
) {
  if (!limits) return { minutes: order.late_minutes, isLate: order.is_late };
  const minutes = minutesSince(order.assigned_at, now);
  return { minutes, isLate: minutes >= limits.late };
}

export type AlertClock = ReturnType<typeof useAlertClock>;

/**
 * Server-clock "now" (ticks every 30 s) and the alert thresholds from the settings.
 * Call once per screen and pass it down, so one timer drives every live minute on it.
 */
export function useAlertClock() {
  const now = useServerNow();
  const settings = usePublicSettings();
  const limits = settings.data
    ? { waiting: settings.data.waiting_alert_minutes, late: settings.data.late_alert_minutes }
    : null;
  return { now, limits };
}

import type { QueryClient, QueryKey } from '@tanstack/react-query';
import { authKeys } from '@/lib/auth/keys';
import { dashboardKey } from '@/lib/shared-keys';

/**
 * The one place that maps a real-time event to the query keys it invalidates.
 * Event names come from openapi.yaml › x-realtime only. Do not invent names.
 * Events never carry data to render: they only trigger refetches.
 * Keys are the features' root keys (`['orders']`, `['captains']`...), so lists and details both refetch.
 */
const ORDERS: QueryKey = ['orders'];
const CAPTAINS: QueryKey = ['captains'];
const CUSTOMERS: QueryKey = ['customers'];
const SETTINGS: QueryKey = ['settings'];

const ORDER_CHANGE: QueryKey[] = [ORDERS, CAPTAINS, CUSTOMERS, dashboardKey];

/** Channel `private-office` (Echo: `private('office')`). */
export const OFFICE_EVENTS: Record<string, QueryKey[]> = {
  'order.created': ORDER_CHANGE,
  'order.queued': ORDER_CHANGE,
  'order.updated': ORDER_CHANGE,
  'captain.status_changed': [CAPTAINS, dashboardKey],
  'settings.updated': [SETTINGS, dashboardKey],
};

/** The event that plays the alert sound (payload `RealtimeOrderQueued.play_sound`). */
export const SOUND_EVENT = 'order.queued';

/** Channel `private-user.{id}` (Echo: `private('user.' + id)`). Deactivation refetches /me → no-access page. */
export const USER_EVENTS: Record<string, QueryKey[]> = {
  'user.deactivated': [authKeys.me],
};

/** Keys refetched after a reconnect, because events may have been missed. */
export const RECONNECT_KEYS: QueryKey[] = [dashboardKey, ORDERS, CAPTAINS];

export function invalidateKeys(queryClient: QueryClient, keys: QueryKey[]) {
  for (const queryKey of keys) void queryClient.invalidateQueries({ queryKey });
}

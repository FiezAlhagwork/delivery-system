import type { QueryClient, QueryKey } from '@tanstack/react-query';

/**
 * The one place that maps a real-time event to the query keys it invalidates.
 * Event names and payloads come from TDD §6 / openapi.yaml only. Do not invent names.
 * Events never carry data to render: they only trigger refetches.
 */
export const OFFICE_EVENTS: Record<string, QueryKey[]> = {
  // Filled in once TDD §6 event names are confirmed, e.g.:
  // '<EventName>': [['orders'], ['dashboard'], ['captains', 'board']],
};

export const USER_EVENTS: Record<string, QueryKey[]> = {};

/** Keys refetched after a reconnect, because events may have been missed. */
export const RECONNECT_KEYS: QueryKey[] = [['dashboard'], ['orders']];

export function invalidateKeys(queryClient: QueryClient, keys: QueryKey[]) {
  for (const queryKey of keys) void queryClient.invalidateQueries({ queryKey });
}

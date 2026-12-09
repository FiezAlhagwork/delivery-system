import { QueryClient } from '@tanstack/react-query';
import { expect, it, vi } from 'vitest';
import { invalidateKeys, OFFICE_EVENTS, RECONNECT_KEYS, SOUND_EVENT, USER_EVENTS } from '@/lib/realtime/events';

it('refreshes the dashboard on every office event', () => {
  for (const keys of Object.values(OFFICE_EVENTS)) {
    expect(keys).toContainEqual(['dashboard']);
  }
});

it('plays the sound only for a queued order', () => {
  expect(SOUND_EVENT).toBe('order.queued');
  expect(OFFICE_EVENTS[SOUND_EVENT]).toBeDefined();
});

it('refetches /me when the user is deactivated', () => {
  expect(USER_EVENTS['user.deactivated']).toEqual([['me']]);
});

it('refetches the dashboard and open lists after a reconnect', () => {
  expect(RECONNECT_KEYS).toEqual(expect.arrayContaining([['dashboard'], ['orders'], ['captains']]));
});

it('invalidates every key it is given', () => {
  const client = new QueryClient();
  const spy = vi.spyOn(client, 'invalidateQueries');
  invalidateKeys(client, [['orders'], ['dashboard']]);
  expect(spy).toHaveBeenCalledTimes(2);
  expect(spy).toHaveBeenCalledWith({ queryKey: ['orders'] });
});

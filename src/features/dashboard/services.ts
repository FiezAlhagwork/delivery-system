import { api } from '@/lib/api/client';
import type { Dashboard } from '@/lib/api/types';
import { syncServerTime } from '@/lib/server-time';

/** Queue, captain board and today's counters in one call (GET /dashboard). */
export async function getDashboard() {
  const { data } = await api.get<{ data: Dashboard }>('/dashboard');
  syncServerTime(data.data.server_time);
  return data.data;
}

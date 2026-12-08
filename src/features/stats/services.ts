import { api } from '@/lib/api/client';
import type { Stats } from '@/lib/api/types';
import type { StatsParams } from './keys';

/** The whole stats page in one request, compared with the previous period of the same length. */
export async function getStats(params: StatsParams) {
  const { data } = await api.get<{ data: Stats }>('/stats', {
    params: { from: params.from ?? undefined, to: params.to ?? undefined },
  });
  return data.data;
}

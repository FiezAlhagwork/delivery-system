'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { statsKeys, type StatsParams } from './keys';
import { getStats } from './services';

/** Computed on every request (no server cache), so never treated as fresh. */
export function useStats(params: StatsParams) {
  return useQuery({
    queryKey: statsKeys.period(params),
    queryFn: () => getStats(params),
    placeholderData: keepPreviousData,
    staleTime: 0,
  });
}

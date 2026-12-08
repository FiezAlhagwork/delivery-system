'use client';

import { useQueryClient, type QueryKey } from '@tanstack/react-query';

/** Returns a function that marks every given key stale (lists, details, dashboard...). */
export function useInvalidate(...keys: QueryKey[]) {
  const queryClient = useQueryClient();
  return () => {
    for (const queryKey of keys) void queryClient.invalidateQueries({ queryKey });
  };
}

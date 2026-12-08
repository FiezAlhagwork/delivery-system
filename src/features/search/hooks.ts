'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { searchKeys } from './keys';
import { quickSearch } from './services';

/** Fires as the user types (the caller debounces). A 429 is shown quietly, never retried or toasted. */
export function useQuickSearch(q: string) {
  return useQuery({
    queryKey: searchKeys.query(q),
    queryFn: () => quickSearch(q),
    enabled: q.length > 0,
    placeholderData: keepPreviousData,
    staleTime: 0,
    retry: false,
    meta: { silent: true },
  });
}

'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { activityLogKeys, type ActivityLogParams } from './keys';
import { listActivityLogs } from './services';

export function useActivityLogs(params: ActivityLogParams) {
  return useQuery({
    queryKey: activityLogKeys.list(params),
    queryFn: () => listActivityLogs(params),
    placeholderData: keepPreviousData,
  });
}

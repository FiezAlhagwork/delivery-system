import type { ActivityEvent, EntityType } from '@/lib/api/types';

export type ActivityLogParams = {
  page: number;
  orderNumber: number | null;
  userId: number | null;
  entityType: EntityType | null;
  event: ActivityEvent | null;
  /** Work days, "YYYY-MM-DD". */
  from: string | null;
  to: string | null;
};

export const activityLogKeys = {
  all: ['activity-logs'] as const,
  list: (params: ActivityLogParams) => ['activity-logs', params] as const,
};

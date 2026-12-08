import { api } from '@/lib/api/client';
import type { ActivityLog, Paginated } from '@/lib/api/types';
import { PAGE_SIZE } from '@/lib/page-size';
import type { ActivityLogParams } from './keys';

export async function listActivityLogs(params: ActivityLogParams) {
  const { data } = await api.get<Paginated<ActivityLog>>('/activity-logs', {
    params: {
      page: params.page,
      per_page: PAGE_SIZE,
      order_number: params.orderNumber ?? undefined,
      user_id: params.userId ?? undefined,
      entity_type: params.entityType ?? undefined,
      event: params.event ?? undefined,
      from: params.from ?? undefined,
      to: params.to ?? undefined,
    },
  });
  return data;
}

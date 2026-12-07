import type { OrderStatus } from '@/lib/api/types';

export type OrderModified = 'fee' | 'share' | 'any';

export type OrderListParams = {
  page: number;
  statuses: OrderStatus[];
  number: number | null;
  captainId: number | null;
  customerId: number | null;
  /** Work days "YYYY-MM-DD" (the server applies the 06:00 start). */
  from: string | null;
  to: string | null;
  modified: OrderModified | null;
  perPage?: number;
};

export const orderKeys = {
  all: ['orders'] as const,
  list: (params: OrderListParams) => ['orders', 'list', params] as const,
  detail: (id: number) => ['orders', 'detail', id] as const,
  invoice: (id: number) => ['orders', 'invoice', id] as const,
};

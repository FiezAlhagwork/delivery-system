import { api } from '@/lib/api/client';
import type {
  AssignInput,
  Invoice,
  InvoicePrint,
  OrderCreateInput,
  OrderDetail,
  OrderListItem,
  OrderUpdateInput,
  Paginated,
  PrintType,
} from '@/lib/api/types';
import { PAGE_SIZE } from '@/lib/page-size';
import type { OrderListParams } from './keys';

type Item<T> = { data: T };

export async function listOrders(params: OrderListParams) {
  const { data } = await api.get<Paginated<OrderListItem>>('/orders', {
    params: {
      // axios sends arrays as status[]=NEW&status[]=CAPTAIN_WITH, which the API accepts.
      status: params.statuses.length > 0 ? params.statuses : undefined,
      number: params.number ?? undefined,
      captain_id: params.captainId ?? undefined,
      customer_id: params.customerId ?? undefined,
      from: params.from ?? undefined,
      to: params.to ?? undefined,
      modified: params.modified ?? undefined,
      page: params.page,
      per_page: params.perPage ?? PAGE_SIZE,
    },
  });
  return data;
}

export async function getOrder(id: number) {
  const { data } = await api.get<Item<OrderDetail>>(`/orders/${id}`);
  return data.data;
}

export async function createOrder(input: OrderCreateInput) {
  const { data } = await api.post<Item<OrderDetail>>('/orders', input);
  return data.data;
}

/** Only the changed fields, plus the `updated_at` the screen loaded (409 STALE_ORDER otherwise). */
export async function updateOrder(id: number, input: OrderUpdateInput) {
  const { data } = await api.patch<Item<OrderDetail> & { meta?: { needs_reprint?: boolean } }>(
    `/orders/${id}`,
    input,
  );
  return { order: data.data, needsReprint: data.meta?.needs_reprint === true };
}

export async function updateOfficeShare(id: number, input: { office_share: number; updated_at: string }) {
  const { data } = await api.patch<Item<OrderDetail>>(`/orders/${id}/office-share`, input);
  return data.data;
}

export async function assignOrder(id: number, input: AssignInput) {
  const { data } = await api.post<Item<OrderDetail>>(`/orders/${id}/assign`, input);
  return data.data;
}

export async function reassignOrder(id: number, input: AssignInput) {
  const { data } = await api.post<Item<OrderDetail>>(`/orders/${id}/reassign`, input);
  return data.data;
}

export async function unassignOrder(id: number) {
  const { data } = await api.post<Item<OrderDetail>>(`/orders/${id}/unassign`);
  return data.data;
}

export async function deliverOrder(id: number) {
  const { data } = await api.post<Item<OrderDetail>>(`/orders/${id}/deliver`);
  return data.data;
}

export async function cancelOrder(id: number, input: { cancel_reason_id: number; cancel_note: string | null }) {
  const { data } = await api.post<Item<OrderDetail>>(`/orders/${id}/cancel`, input);
  return data.data;
}

export async function reopenOrder(id: number) {
  const { data } = await api.post<Item<OrderDetail>>(`/orders/${id}/reopen`);
  return data.data;
}

/** Everything printed on the 80mm invoice. `is_duplicate` reflects prints recorded before this call. */
export async function getInvoice(id: number) {
  const { data } = await api.get<Item<Invoice>>(`/orders/${id}/invoice`);
  return data.data;
}

/** Records a print or a PDF download (both count for "duplicate"). */
export async function recordPrint(id: number, type: PrintType) {
  const { data } = await api.post<Item<InvoicePrint>>(`/orders/${id}/prints`, { type });
  return data.data;
}

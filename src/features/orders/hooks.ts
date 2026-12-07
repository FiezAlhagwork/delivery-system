'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { captainKeys } from '@/features/captains/keys';
import { customerKeys } from '@/features/customers/keys';
import type { AssignInput, OrderCreateInput, OrderDetail, OrderUpdateInput, PrintType } from '@/lib/api/types';
import { dashboardKey } from '@/lib/shared-keys';
import { orderKeys, type OrderListParams } from './keys';
import {
  assignOrder,
  cancelOrder,
  createOrder,
  deliverOrder,
  getInvoice,
  getOrder,
  listOrders,
  recordPrint,
  reassignOrder,
  reopenOrder,
  unassignOrder,
  updateOfficeShare,
  updateOrder,
} from './services';

export function useOrders(params: OrderListParams) {
  return useQuery({
    queryKey: orderKeys.list(params),
    queryFn: () => listOrders(params),
    placeholderData: keepPreviousData,
    // Orders change on other devices all the time (no server cache either).
    staleTime: 0,
  });
}

export function useOrder(id: number) {
  return useQuery({ queryKey: orderKeys.detail(id), queryFn: () => getOrder(id), staleTime: 0 });
}

/**
 * Any order change moves the lists, the captain queue (status, open orders), the customer's
 * order count and the dashboard. The fresh detail from the response is stored right away.
 */
function useOrderChanged() {
  const queryClient = useQueryClient();
  return {
    stored: (order: OrderDetail) => queryClient.setQueryData(orderKeys.detail(order.id), order),
    invalidate: () => {
      void queryClient.invalidateQueries({ queryKey: orderKeys.all });
      void queryClient.invalidateQueries({ queryKey: captainKeys.all });
      void queryClient.invalidateQueries({ queryKey: customerKeys.all });
      void queryClient.invalidateQueries({ queryKey: dashboardKey });
    },
  };
}

/** Wraps an order mutation: stores the returned order, then invalidates (also after a 409). */
function useOrderMutation<V>(mutationFn: (vars: V) => Promise<OrderDetail>) {
  const changed = useOrderChanged();
  return useMutation({
    mutationFn,
    onSuccess: changed.stored,
    onSettled: changed.invalidate,
  });
}

export function useCreateOrder() {
  return useOrderMutation((input: OrderCreateInput) => createOrder(input));
}

export function useUpdateOrder(id: number) {
  const changed = useOrderChanged();
  return useMutation({
    mutationFn: (input: OrderUpdateInput) => updateOrder(id, input),
    onSuccess: ({ order }) => changed.stored(order),
    onSettled: changed.invalidate,
  });
}

export function useUpdateOfficeShare(id: number) {
  return useOrderMutation((input: { office_share: number; updated_at: string }) => updateOfficeShare(id, input));
}

export function useAssignOrder(id: number, mode: 'assign' | 'reassign') {
  return useOrderMutation((input: AssignInput) => (mode === 'assign' ? assignOrder(id, input) : reassignOrder(id, input)));
}

export function useUnassignOrder(id: number) {
  return useOrderMutation(() => unassignOrder(id));
}

export function useDeliverOrder(id: number) {
  return useOrderMutation(() => deliverOrder(id));
}

export function useCancelOrder(id: number) {
  return useOrderMutation((input: { cancel_reason_id: number; cancel_note: string | null }) => cancelOrder(id, input));
}

export function useReopenOrder(id: number) {
  return useOrderMutation(() => reopenOrder(id));
}

/** The invoice, loaded only when the order offers print, PDF or WhatsApp (`actions`). */
export function useInvoice(id: number, enabled: boolean) {
  return useQuery({ queryKey: orderKeys.invoice(id), queryFn: () => getInvoice(id), enabled, staleTime: 0 });
}

/**
 * Print / PDF: loads the invoice fresh first (so `is_duplicate` reflects only earlier prints: the
 * first one is the original), then records the print, and returns the invoice to print.
 * Afterwards the order (print log) and the invoice refetch; on a refusal (ORDER_HAS_NO_CAPTAIN,
 * ORDER_FINAL) too, since someone else changed the order. The caller shows the error.
 */
export function usePrintInvoice(id: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (type: PrintType) => {
      const invoice = await queryClient.fetchQuery({
        queryKey: orderKeys.invoice(id),
        queryFn: () => getInvoice(id),
        staleTime: 0,
      });
      await recordPrint(id, type);
      return invoice;
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: orderKeys.detail(id) });
      void queryClient.invalidateQueries({ queryKey: orderKeys.invoice(id) });
    },
  });
}

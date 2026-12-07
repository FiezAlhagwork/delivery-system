'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { captainKeys } from '@/features/captains/keys';
import { orderKeys } from '@/features/orders/keys';
import type { CaptainAccountDetail } from '@/lib/api/types';
import { dashboardKey } from '@/lib/shared-keys';
import { accountingKeys } from './keys';
import {
  cancelLastPayment,
  createPayment,
  getAccount,
  listAccounts,
  type CancelPaymentInput,
  type PaymentInput,
} from './services';

/** Balances are computed on every read (no server cache), so they are never treated as fresh. */
export function useAccounts() {
  return useQuery({ queryKey: accountingKeys.list(), queryFn: listAccounts, staleTime: 0 });
}

export function useAccount(captainId: number) {
  return useQuery({ queryKey: accountingKeys.detail(captainId), queryFn: () => getAccount(captainId), staleTime: 0 });
}

/**
 * A payment moves the balances, the captain's profile balance and locks / unlocks delivered orders.
 * The returned account is stored right away; the rest refetches (also after a 409).
 */
function usePaymentMutation<V>(captainId: number, mutationFn: (vars: V) => Promise<CaptainAccountDetail>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (account) => queryClient.setQueryData(accountingKeys.detail(captainId), account),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: accountingKeys.all });
      void queryClient.invalidateQueries({ queryKey: captainKeys.all });
      void queryClient.invalidateQueries({ queryKey: orderKeys.all });
      void queryClient.invalidateQueries({ queryKey: dashboardKey });
    },
  });
}

export function useCreatePayment(captainId: number) {
  return usePaymentMutation(captainId, (input: PaymentInput) => createPayment(captainId, input));
}

export function useCancelLastPayment(captainId: number) {
  return usePaymentMutation(captainId, (input: CancelPaymentInput) => cancelLastPayment(captainId, input));
}

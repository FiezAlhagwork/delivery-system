import { api } from '@/lib/api/client';
import type { CaptainAccountDetail, CaptainAccountSummary } from '@/lib/api/types';

type Item<T> = { data: T };

export type PaymentInput = { client_uuid: string; amount: number; note: string | null };
export type CancelPaymentInput = { payment_id: number; reason: string };

/** Every active captain, plus inactive ones with a non-zero balance. Not paginated. */
export async function listAccounts() {
  const { data } = await api.get<Item<CaptainAccountSummary[]>>('/accounting/captains');
  return data.data;
}

export async function getAccount(captainId: number) {
  const { data } = await api.get<Item<CaptainAccountDetail>>(`/accounting/captains/${captainId}`);
  return data.data;
}

/** Same `client_uuid` on a retry returns the first result (200) and records nothing twice. */
export async function createPayment(captainId: number, input: PaymentInput) {
  const { data } = await api.post<Item<CaptainAccountDetail>>(`/accounting/captains/${captainId}/payments`, input);
  return data.data;
}

export async function cancelLastPayment(captainId: number, input: CancelPaymentInput) {
  const { data } = await api.post<Item<CaptainAccountDetail>>(
    `/accounting/captains/${captainId}/payments/cancel-last`,
    input,
  );
  return data.data;
}

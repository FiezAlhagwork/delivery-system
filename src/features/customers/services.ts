import { api } from '@/lib/api/client';
import type {
  Address,
  AddressInput,
  Customer,
  CustomerDetail,
  CustomerInput,
  Paginated,
} from '@/lib/api/types';
import { PAGE_SIZE } from '@/lib/page-size';
import type { CustomerListParams } from './keys';

type Item<T> = { data: T };

export async function listCustomers({ q, page }: CustomerListParams) {
  const { data } = await api.get<Paginated<Customer>>('/customers', {
    params: { q: q || undefined, page, per_page: PAGE_SIZE },
  });
  return data;
}

export async function getCustomer(id: number, includeHidden: boolean) {
  const { data } = await api.get<Item<CustomerDetail>>(`/customers/${id}`, {
    params: { include_hidden_addresses: includeHidden ? 1 : undefined },
  });
  return data.data;
}

export async function createCustomer(input: CustomerInput) {
  const { data } = await api.post<Item<CustomerDetail>>('/customers', input);
  return data.data;
}

export async function updateCustomer(id: number, input: CustomerInput) {
  const { data } = await api.put<Item<CustomerDetail>>(`/customers/${id}`, input);
  return data.data;
}

export async function createAddress(customerId: number, input: AddressInput) {
  const { data } = await api.post<Item<Address>>(`/customers/${customerId}/addresses`, input);
  return data.data;
}

export async function updateAddress(id: number, input: AddressInput) {
  const { data } = await api.put<Item<Address>>(`/addresses/${id}`, input);
  return data.data;
}

export async function hideAddress(id: number) {
  const { data } = await api.post<Item<Address>>(`/addresses/${id}/hide`);
  return data.data;
}

/** The customer with visible addresses (last used first), or 404 CUSTOMER_NOT_FOUND. */
export async function lookupCustomer(mobile: string) {
  const { data } = await api.get<Item<CustomerDetail>>('/customers/lookup', { params: { mobile } });
  return data.data;
}

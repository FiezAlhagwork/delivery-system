'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toApiError } from '@/lib/api/errors';
import type { AddressInput, CustomerInput } from '@/lib/api/types';
import { customerKeys, type CustomerListParams } from './keys';
import {
  createAddress,
  createCustomer,
  getCustomer,
  hideAddress,
  listCustomers,
  lookupCustomer,
  updateAddress,
  updateCustomer,
} from './services';

export function useCustomers(params: CustomerListParams) {
  return useQuery({
    queryKey: customerKeys.list(params),
    queryFn: () => listCustomers(params),
    placeholderData: keepPreviousData,
  });
}

export function useCustomer(id: number, includeHidden: boolean) {
  return useQuery({
    queryKey: customerKeys.detail(id, includeHidden),
    queryFn: () => getCustomer(id, includeHidden),
    placeholderData: keepPreviousData,
  });
}

/**
 * New order, step 1. `data` is the customer; a 404 (CUSTOMER_NOT_FOUND) is an answer, not a failure:
 * `isNotFound` tells the screen to show the new-customer fields.
 */
export function useCustomerLookup(mobile: string | null) {
  const query = useQuery({
    queryKey: customerKeys.lookup(mobile ?? ''),
    queryFn: () => lookupCustomer(mobile ?? ''),
    enabled: mobile !== null,
    staleTime: 0,
  });
  const isNotFound = query.isError && toApiError(query.error).code === 'CUSTOMER_NOT_FOUND';
  return { ...query, isNotFound };
}

function useInvalidateCustomers() {
  const queryClient = useQueryClient();
  return () => void queryClient.invalidateQueries({ queryKey: customerKeys.all });
}

export function useSaveCustomer() {
  const invalidate = useInvalidateCustomers();
  return useMutation({
    mutationFn: ({ id, input }: { id?: number; input: CustomerInput }) =>
      id ? updateCustomer(id, input) : createCustomer(input),
    onSuccess: invalidate,
  });
}

export function useSaveAddress(customerId: number) {
  const invalidate = useInvalidateCustomers();
  return useMutation({
    mutationFn: ({ id, input }: { id?: number; input: AddressInput }) =>
      id ? updateAddress(id, input) : createAddress(customerId, input),
    onSuccess: invalidate,
  });
}

export function useHideAddress() {
  const invalidate = useInvalidateCustomers();
  return useMutation({ mutationFn: hideAddress, onSettled: invalidate });
}

/** New customer from the new-order screen: the customer, then the first address. */
export function useCreateCustomerWithAddress() {
  const invalidate = useInvalidateCustomers();
  return useMutation({
    mutationFn: async ({ customer, address }: { customer: CustomerInput; address: AddressInput }) => {
      const created = await createCustomer(customer);
      const createdAddress = await createAddress(created.id, address);
      return { customer: created, address: createdAddress };
    },
    onSettled: invalidate,
  });
}
